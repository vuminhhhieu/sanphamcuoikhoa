const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ========== Thư mục lưu dữ liệu ==========
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ========== Helper đọc/ghi file JSON ==========
function readJSON(filename) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    if (!fs.existsSync(filePath)) return filename === 'bookings.json' ? {} : [];
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return filename === 'bookings.json' ? {} : [];
  }
}

function writeJSON(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ============================================================
//  AUTH API — Đăng ký & Đăng nhập
// ============================================================

// POST /api/auth/register
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng điền đủ thông tin.' });
  }

  const users = readJSON('users.json');
  if (users.find(u => u.username === username)) {
    return res.status(409).json({ error: 'Tài khoản đã tồn tại.' });
  }

  const newUser = {
    id: Date.now(),
    username,
    password,
    registeredAt: new Date().toISOString(),
    lastLogin: null
  };

  users.push(newUser);
  writeJSON('users.json', users);

  console.log(`[REGISTER] Đăng ký thành công: ${username}`);
  res.status(201).json({ message: 'Đăng ký thành công.', username });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng điền đủ thông tin.' });
  }

  const users = readJSON('users.json');
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu.' });
  }

  // Cập nhật thời gian đăng nhập cuối
  user.lastLogin = new Date().toISOString();
  writeJSON('users.json', users);

  console.log(`[LOGIN] Đăng nhập: ${username}`);
  res.json({ message: 'Đăng nhập thành công.', username });
});

// ============================================================
//  SALES API — Lịch sử giao dịch
// ============================================================

// GET /api/sales?user=xxx
app.get('/api/sales', (req, res) => {
  const { user } = req.query;
  let sales = readJSON('sales.json');

  if (user) {
    sales = sales.filter(s => s.user === user);
  }

  res.json(sales);
});

// POST /api/sales — Tạo giao dịch mới
app.post('/api/sales', (req, res) => {
  const { user, movieId, movieName, showtime, seats, qty, unitPrice, total } = req.body;

  if (!user || !movieName) {
    return res.status(400).json({ error: 'Thiếu thông tin giao dịch.' });
  }

  const sales = readJSON('sales.json');
  const newSale = {
    id: Date.now(),
    user,
    movieId,
    movieName,
    showtime,
    seats,
    qty,
    unitPrice,
    total,
    date: new Date().toISOString()
  };

  sales.push(newSale);
  writeJSON('sales.json', sales);

  console.log(`[SALE] ${user} mua ${qty} vé ${movieName} — ${total} đ`);
  res.status(201).json(newSale);
});

// DELETE /api/sales/:id — Xóa 1 giao dịch
app.delete('/api/sales/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let sales = readJSON('sales.json');
  const before = sales.length;
  sales = sales.filter(s => s.id !== id);

  if (sales.length === before) {
    return res.status(404).json({ error: 'Không tìm thấy giao dịch.' });
  }

  writeJSON('sales.json', sales);
  console.log(`[DELETE] Xóa giao dịch id=${id}`);
  res.json({ message: 'Xóa thành công.', id });
});

// DELETE /api/sales/user/:user — Xóa tất cả giao dịch của user
app.delete('/api/sales/user/:user', (req, res) => {
  const { user } = req.params;
  let sales = readJSON('sales.json');
  const before = sales.length;
  sales = sales.filter(s => s.user !== user);
  writeJSON('sales.json', sales);

  console.log(`[DELETE ALL] Xóa ${before - sales.length} giao dịch của ${user}`);
  res.json({ message: `Đã xóa tất cả giao dịch của ${user}.`, deleted: before - sales.length });
});

// ============================================================
//  BOOKINGS API — Ghế đã đặt
// ============================================================

// GET /api/bookings?movieId=x&showtime=y
app.get('/api/bookings', (req, res) => {
  const { movieId, showtime } = req.query;

  if (!movieId || !showtime) {
    return res.status(400).json({ error: 'Cần movieId và showtime.' });
  }

  const bookings = readJSON('bookings.json');
  const key = `${movieId}_${showtime}`;
  res.json({ seats: bookings[key] || [] });
});

// POST /api/bookings — Lưu ghế đã đặt
app.post('/api/bookings', (req, res) => {
  const { movieId, showtime, seats } = req.body;

  if (!movieId || !showtime || !seats || !Array.isArray(seats)) {
    return res.status(400).json({ error: 'Cần movieId, showtime và seats.' });
  }

  const bookings = readJSON('bookings.json');
  const key = `${movieId}_${showtime}`;
  const existing = bookings[key] || [];
  bookings[key] = Array.from(new Set([...existing, ...seats]));
  writeJSON('bookings.json', bookings);

  console.log(`[BOOKING] Đặt ghế ${seats.join(', ')} cho movie=${movieId} suất ${showtime}`);
  res.status(201).json({ seats: bookings[key] });
});

// ============================================================
//  START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
  console.log(`Dữ liệu lưu tại: ${DATA_DIR}`);
});
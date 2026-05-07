import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

function formatDatetime(dtStr) {
  const d = new Date(dtStr);
  return d.toLocaleString();
}

export default function MovieDetail({ movie, onClose, currentUser }) {
  const [msg, setMsg] = useState("");
  const [selectedShowtime, setSelectedShowtime] = useState(movie?.showtimes?.[0] || "");
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    if (!movie) return;
    setSelectedShowtime(movie.showtimes?.[0] || "");
    setSelectedSeats([]);
    loadBookedSeats(movie.id, movie.showtimes?.[0] || "");
    // eslint-disable-next-line
  }, [movie]);

  useEffect(() => {
    if (!movie) return;
    loadBookedSeats(movie.id, selectedShowtime);
    setSelectedSeats([]);
    // eslint-disable-next-line
  }, [selectedShowtime]);

  // Lấy ghế đã đặt từ API
  async function loadBookedSeats(movieId, showtime) {
    if (!movieId || !showtime) return;
    try {
      const res = await fetch(`${API}/bookings?movieId=${movieId}&showtime=${encodeURIComponent(showtime)}`);
      const data = await res.json();
      setBookedSeats(data.seats || []);
    } catch {
      setBookedSeats([]);
    }
  }

  const ROWS = 5;
  const COLS = 6;

  function seatId(row, col) {
    return `R${row + 1}C${col + 1}`;
  }

  function toggleSeat(seat) {
    if (bookedSeats.includes(seat)) return;
    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
    setMsg("");
  }

  async function handleBuy() {
    if (!currentUser) {
      setMsg("Bạn cần đăng nhập để mua vé.");
      return;
    }
    if (!selectedShowtime) {
      setMsg("Vui lòng chọn suất chiếu.");
      return;
    }
    if (selectedSeats.length === 0) {
      setMsg("Vui lòng chọn ít nhất 1 ghế.");
      return;
    }

    setBuying(true);
    try {
      // 1. Tạo giao dịch
      const saleRes = await fetch(`${API}/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: currentUser,
          movieId: movie.id,
          movieName: movie.movieName,
          showtime: selectedShowtime,
          seats: selectedSeats.slice(),
          qty: selectedSeats.length,
          unitPrice: movie.price,
          total: movie.price * selectedSeats.length,
        }),
      });

      if (!saleRes.ok) {
        const err = await saleRes.json();
        setMsg(err.error || "Lỗi khi mua vé.");
        setBuying(false);
        return;
      }

      const sale = await saleRes.json();

      // 2. Lưu ghế đã đặt
      const bookRes = await fetch(`${API}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: movie.id,
          showtime: selectedShowtime,
          seats: selectedSeats.slice(),
        }),
      });

      const bookData = await bookRes.json();
      setBookedSeats(bookData.seats || []);

      setMsg(`Mua thành công ${sale.qty} vé — Tổng ${sale.total.toLocaleString()} đ`);
      setSelectedSeats([]);
    } catch (err) {
      setMsg("Không thể kết nối server.");
      console.error(err);
    }
    setBuying(false);
  }

  if (!movie) return null;

  const total = movie.price * selectedSeats.length;

  return (
    <div className="detail-overlay">
      <div className="detail-card" style={{ position: "relative" }}>
        <button className="close" onClick={onClose}>×</button>
        <div className="detail-left">
          <img src={movie.image} alt={movie.movieName} />
        </div>
        <div className="detail-right">
          <h2>{movie.movieName}</h2>
          <p className="episode">{movie.episode}</p>
          <p className="price-big">Giá vé: <strong>{movie.price.toLocaleString()} đ</strong></p>

          <div style={{ marginTop: 12 }}>
            <label>Chọn suất chiếu</label>
            <select value={selectedShowtime} onChange={e => setSelectedShowtime(e.target.value)} style={{ marginLeft: 8, padding: 8, borderRadius: 8 }}>
              {movie.showtimes.map(st => (
                <option key={st} value={st}>{formatDatetime(st)}</option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: 12 }}>
            <label>Chọn ghế</label>
            <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 8 }}>
              {Array.from({ length: ROWS }).map((_, r) =>
                Array.from({ length: COLS }).map((__, c) => {
                  const id = seatId(r, c);
                  const isBooked = bookedSeats.includes(id);
                  const isSelected = selectedSeats.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => toggleSeat(id)}
                      disabled={isBooked}
                      style={{
                        padding: 8,
                        borderRadius: 6,
                        border: "1px solid rgba(255,255,255,0.06)",
                        background: isBooked ? "rgba(255,255,255,0.03)" : (isSelected ? "linear-gradient(90deg,#ff8a66,#ff6b6b)" : "transparent"),
                        color: isBooked ? "#888" : "var(--white)",
                        cursor: isBooked ? "not-allowed" : "pointer",
                        minHeight: 36
                      }}
                    >
                      {id}
                    </button>
                  );
                })
              )}
            </div>
            <p style={{ marginTop: 8, color: "#cbd5e1" }}>
              <span style={{ color: "#ffd7c7", fontWeight: 700 }}>{selectedSeats.length}</span> ghế đã chọn — Tổng: <strong>{total.toLocaleString()} đ</strong>
            </p>
          </div>

          <div style={{ marginTop: 14, display: "flex", gap: 12, alignItems: "center" }}>
            <button className="btn" onClick={handleBuy} disabled={buying}>
              {buying ? "Đang xử lý..." : "Thanh toán"}
            </button>
            <button className="btn ghost" onClick={() => { setSelectedSeats([]); setMsg(""); }}>Xóa chọn</button>
          </div>

          {msg && <p className="msg">{msg}</p>}

          <div className="meta" style={{ marginTop: 10 }}>
            <p><strong>Người dùng:</strong> {currentUser || "Chưa đăng nhập"}</p>
            <p><strong>Suất:</strong> {selectedShowtime ? formatDatetime(selectedShowtime) : "Chưa chọn"}</p>
            <p><strong>Ghế:</strong> {selectedSeats.join(", ") || "Chưa chọn"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

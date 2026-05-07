import React, { useState, useEffect } from "react";
import "./index.css";
import movies from "./data";
import MovieCard from "./MovieCard";
import MovieDetail from "./MovieDetail";
import AuthModal from "./AuthModal";
import PurchaseHistory from "./PurchaseHistory";

export default function App() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [authVisible, setAuthVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState("");
  const [historyVisible, setHistoryVisible] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("currentUser");
    if (u) setCurrentUser(u);
  }, []);

  function handleLogin(username) {
    localStorage.setItem("currentUser", username);
    setCurrentUser(username);
    setToast(`Xin chào, ${username}`);
    setTimeout(() => setToast(""), 3000);
  }

  function handleLogout() {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  }

  const filtered = movies.filter(m =>
    m.movieName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="app">
      <header className="site-header">
        <div className="brand">My Anime Cinema</div>
        <div className="search">
          <input
            placeholder="Tìm phim..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="actions">
          <button
            className="btn ghost"
            onClick={() => setHistoryVisible(true)}
          >
            Xem lịch sử mua
          </button>
          {currentUser ? (
            <>
              <span className="welcome">
                Xin chào, <strong>{currentUser}</strong>
              </span>
              <button className="btn ghost" onClick={handleLogout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <button className="btn" onClick={() => setAuthVisible(true)}>
              Đăng nhập / Đăng ký
            </button>
          )}
        </div>
      </header>

      <main className="container">

        {/* ===== ABOUT SECTION ===== */}
        <section className="about">
          <h2>Về Chúng Tôi</h2>
          <p>
            My Anime Cinema là nền tảng đặt vé xem phim anime trực tuyến,
            mang đến trải nghiệm nhanh chóng, tiện lợi và hiện đại.
            Chúng tôi cung cấp những bộ phim anime mới nhất cùng hệ thống
            đặt vé đơn giản và dễ sử dụng.
          </p>
        </section>

        <section className="grid">
          {filtered.map(m => (
            <MovieCard key={m.id} movie={m} onSelect={setSelected} />
          ))}
        </section>

      </main>

      {/* ===== FOOTER ===== */}
      <footer className="site-footer">
        <div className="footer-container">
          <div className="footer-section">
            <h4>My Anime Cinema</h4>
            <p>Hệ thống đặt vé anime online.</p>
            <p>Hotline: 0123 456 789</p>
            <p>Email: support@animecinema.com</p>
          </div>

          <div className="footer-section">
            <h4>Liên kết</h4>
            <p>Trang chủ</p>
            <p>Lịch chiếu</p>
            <p>Khuyến mãi</p>
            <p>Liên hệ</p>
          </div>

          <div className="footer-section">
            <h4>Theo dõi chúng tôi</h4>
            <p>Facebook</p>
            <p>Instagram</p>
            <p>Twitter</p>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} My Anime Cinema — Demo bán vé
          <br />
          Giao dịch demo lưu trong localStorage (key: sales). Ghế đã đặt lưu ở key: bookings.
        </div>
      </footer>

      <AuthModal
        visible={authVisible}
        onClose={() => setAuthVisible(false)}
        onLogin={handleLogin}
      />
      <MovieDetail
        movie={selected}
        onClose={() => setSelected(null)}
        currentUser={currentUser}
      />
      <PurchaseHistory
        visible={historyVisible}
        onClose={() => setHistoryVisible(false)}
        currentUser={currentUser}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function PurchaseHistory({ visible, onClose, currentUser }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy lịch sử giao dịch từ API theo user
  async function loadSales() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/sales?user=${encodeURIComponent(currentUser)}`);
      const data = await res.json();
      setSales(data);
    } catch (err) {
      console.error("Lỗi kết nối server:", err);
      setSales([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!visible || !currentUser) return;
    loadSales();
    // eslint-disable-next-line
  }, [visible, currentUser]);

  // Xóa 1 giao dịch qua API
  async function handleDeleteOne(saleId) {
    if (!window.confirm("Bạn có chắc muốn xóa giao dịch này?")) return;
    try {
      const res = await fetch(`${API}/sales/${saleId}`, { method: "DELETE" });
      if (res.ok) {
        loadSales();
      } else {
        const err = await res.json();
        alert(err.error || "Lỗi khi xóa.");
      }
    } catch (err) {
      console.error("Lỗi khi xóa giao dịch:", err);
      alert("Không thể kết nối server.");
    }
  }

  // Xóa tất cả giao dịch của user qua API
  async function handleDeleteAll() {
    if (!window.confirm("Bạn có chắc muốn xóa toàn bộ lịch sử giao dịch?")) return;
    try {
      const res = await fetch(`${API}/sales/user/${encodeURIComponent(currentUser)}`, { method: "DELETE" });
      if (res.ok) {
        loadSales();
      } else {
        const err = await res.json();
        alert(err.error || "Lỗi khi xóa.");
      }
    } catch (err) {
      console.error("Lỗi khi xóa giao dịch:", err);
      alert("Không thể kết nối server.");
    }
  }

  if (!visible) return null;

  // Chưa đăng nhập → thông báo
  if (!currentUser) {
    return (
      <div className="detail-overlay">
        <div className="detail-card" style={{ maxWidth: 500 }}>
          <button className="close" onClick={onClose}>×</button>
          <div style={{ padding: 24, textAlign: "center" }}>
            <h3 style={{ marginBottom: 12 }}>Lịch sử giao dịch</h3>
            <p className="msg" style={{ fontSize: 16 }}>
              Vui lòng đăng nhập để xem lịch sử giao dịch.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-overlay">
      <div className="detail-card" style={{ maxWidth: 900 }}>
        <button className="close" onClick={onClose}>×</button>
        <div style={{ padding: 12, width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3>Lịch sử giao dịch — {currentUser}</h3>
            {sales.length > 0 && (
              <button
                className="btn ghost"
                onClick={handleDeleteAll}
                style={{ fontSize: 13, padding: "6px 12px", color: "#ff6b6b", borderColor: "#ff6b6b" }}
              >
                🗑 Xóa tất cả
              </button>
            )}
          </div>

          {loading ? (
            <p>Đang tải dữ liệu...</p>
          ) : sales.length === 0 ? (
            <p className="msg">Chưa có giao dịch nào.</p>
          ) : (
            <div style={{ marginTop: 8, maxHeight: 400, overflowY: "auto" }}>
              {sales.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: "12px 10px",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.movieName}</div>
                    <div style={{ color: "#9aa4b2", fontSize: 13 }}>
                      {item.total?.toLocaleString()} đ · {item.qty} vé
                      {item.seats && ` · Ghế: ${item.seats.join(", ")}`}
                    </div>
                    {item.showtime && (
                      <div style={{ color: "#9aa4b2", fontSize: 12, marginTop: 2 }}>
                        Suất: {new Date(item.showtime).toLocaleString()}
                      </div>
                    )}
                    {item.date && (
                      <div style={{ color: "#666", fontSize: 11, marginTop: 2 }}>
                        Mua lúc: {new Date(item.date).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteOne(item.id)}
                    title="Xóa giao dịch này"
                    style={{
                      background: "transparent",
                      border: "1px solid rgba(255,107,107,0.3)",
                      color: "#ff6b6b",
                      padding: "6px 10px",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 13,
                      whiteSpace: "nowrap",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { e.target.style.background = "rgba(255,107,107,0.15)"; }}
                    onMouseLeave={(e) => { e.target.style.background = "transparent"; }}
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

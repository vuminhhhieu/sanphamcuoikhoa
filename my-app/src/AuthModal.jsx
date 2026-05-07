import React, { useState } from "react";

const API = "http://localhost:5000/api";

export default function AuthModal({ visible, onClose, onLogin }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    if (!username || !password) { setMsg("Vui lòng điền đủ thông tin."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMsg(data.error || "Đăng ký thất bại.");
      } else {
        setMsg("Đăng ký thành công. Bạn có thể đăng nhập.");
        setMode("login");
      }
    } catch (err) {
      setMsg("Không thể kết nối server.");
      console.error(err);
    }
    setLoading(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!username || !password) { setMsg("Vui lòng điền đủ thông tin."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMsg(data.error || "Đăng nhập thất bại.");
      } else {
        setMsg("");
        onLogin(username);
        onClose();
      }
    } catch (err) {
      setMsg("Không thể kết nối server.");
      console.error(err);
    }
    setLoading(false);
  }

  if (!visible) return null;
  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        <button className="close" onClick={onClose}>×</button>
        <h3>{mode === "login" ? "Đăng nhập" : "Đăng ký"}</h3>
        <form onSubmit={mode === "login" ? handleLogin : handleRegister}>
          <label>Tên đăng nhập</label>
          <input value={username} onChange={e => setUsername(e.target.value)} />
          <label>Mật khẩu</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
          {msg && <p className="msg">{msg}</p>}
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Đang xử lý..." : (mode === "login" ? "Đăng nhập" : "Đăng ký")}
          </button>
        </form>
        <div className="switch">
          {mode === "login" ? (
            <p>Chưa có tài khoản? <button onClick={() => { setMode("register"); setMsg(""); }}>Tạo ngay</button></p>
          ) : (
            <p>Đã có tài khoản? <button onClick={() => { setMode("login"); setMsg(""); }}>Đăng nhập</button></p>
          )}
        </div>
      </div>
    </div>
  );
}

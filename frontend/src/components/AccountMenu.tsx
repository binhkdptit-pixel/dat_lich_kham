import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/role";
import "./account-menu.css";

// Menu tài khoản dạng thả xuống, dùng chung trong khu vực của từng vai trò
export default function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Esc hoặc bấm ra ngoài thì đóng menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  if (!user) return null;

  const initial = user.name.trim().charAt(0).toUpperCase();

  const onLogout = () => {
    setOpen(false);
    logout();
    navigate("/");
  };

  return (
    <div className="am" ref={ref}>
      <button
        type="button"
        className="am-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="am-avatar" aria-hidden="true">{initial}</span>
        <span className="am-name">{user.name}</span>
        <span className="am-caret" aria-hidden="true">▾</span>
      </button>

      {open && (
        <div className="am-menu" role="menu">
          <div className="am-head">
            <span className="am-avatar lg" aria-hidden="true">{initial}</span>
            <div>
              <b>{user.name}</b>
              <small>{user.email}</small>
            </div>
          </div>
          <Link
            role="menuitem"
            to={`${homeByRole(user.role)}/ho-so`}
            onClick={() => setOpen(false)}
          >
            Hồ sơ của tôi
          </Link>
          <Link role="menuitem" to="/" onClick={() => setOpen(false)}>
            Trang chủ
          </Link>
          <div className="am-sep" />
          <button type="button" role="menuitem" className="am-logout" onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
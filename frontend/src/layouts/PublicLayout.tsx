import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/role";
import "./public-layout.css";

// Đổi các thông tin dưới đây thành của phòng khám của bạn
const BRAND_NAME = "Phòng khám Đa khoa";
const BRAND_SUB = "Chăm sóc sức khoẻ tận tâm";
const HOTLINE = "0900 000 000";
const EMAIL = "lienhe@example.com";
const ADDRESS = "Địa chỉ phòng khám";

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="pl-root">
      <div className="pl-topbar">
        <div className="pl-container pl-topbar-inner">
          <span>Hotline: <strong>{HOTLINE}</strong></span>
          <span>{ADDRESS}</span>
        </div>
      </div>

      <header className="pl-header">
        <div className="pl-container pl-header-inner">
          <Link to="/" className="pl-brand">
            <span className="pl-logo" aria-hidden="true">+</span>
            <span>
              <strong>{BRAND_NAME}</strong>
              <small>{BRAND_SUB}</small>
            </span>
          </Link>

          <div className="pl-header-actions">
            {user ? (
              <>
                <Link to={`${homeByRole(user.role)}/ho-so`} className="pl-link">{user.name}</Link>
                <button type="button" className="pl-btn-ghost" onClick={onLogout}>Đăng xuất</button>
              </>
            ) : (
              <>
                <Link to="/dang-nhap" className="pl-link">Đăng nhập</Link>
                <Link to="/dang-ky" className="pl-btn-ghost">Đăng ký</Link>
              </>
            )}
            <Link to="/patient" className="pl-btn-primary">Đặt lịch khám</Link>
          </div>
        </div>

        <nav className="pl-nav">
          <div className="pl-container pl-nav-inner">
            <NavLink to="/" end>Trang chủ</NavLink>
            <NavLink to="/bac-si">Đội ngũ bác sĩ</NavLink>
            <NavLink to="/patient">Đặt lịch khám</NavLink>
            {user && <NavLink to={homeByRole(user.role)}>Khu vực của tôi</NavLink>}
          </div>
        </nav>
      </header>

      <main className="pl-main">
        <Outlet />
      </main>

      <footer className="pl-footer">
        <div className="pl-container pl-footer-grid">
          <div>
            <strong>{BRAND_NAME}</strong>
            <p>{BRAND_SUB}</p>
          </div>
          <div>
            <strong>Liên hệ</strong>
            <p>Hotline: {HOTLINE}</p>
            <p>Email: {EMAIL}</p>
            <p>{ADDRESS}</p>
          </div>
          <div>
            <strong>Dịch vụ</strong>
            <p><Link to="/bac-si">Đội ngũ bác sĩ</Link></p>
            <p><Link to="/patient">Đặt lịch khám</Link></p>
          </div>
          <div>
            <strong>Tài khoản</strong>
            <p><Link to="/dang-nhap">Đăng nhập</Link></p>
            <p><Link to="/dang-ky">Đăng ký</Link></p>
          </div>
        </div>
        <div className="pl-copy">© {new Date().getFullYear()} {BRAND_NAME}</div>
      </footer>
    </div>
  );
}
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { Specialty } from "../types";
import { homeByRole } from "../utils/role";
import ZaloChat from "./ZaloChat";
import "./public-layout.css";

// Đổi các thông tin dưới đây thành của phòng khám của bạn
const BRAND_NAME = "Phòng khám Đa khoa";
const BRAND_SUB = "Chăm sóc sức khoẻ tận tâm";
const HOTLINE = "0900 000 000";
const EMAIL = "lienhe@example.com";
const ADDRESS = "Địa chỉ phòng khám";

// Mục con của menu "Dịch vụ Y tế". Nội dung sẽ bổ sung sau.
const SERVICE_ITEMS = [
  { label: "Khám đa khoa", to: "/dich-vu" },
  { label: "Xét nghiệm", to: "/dich-vu" },
  { label: "Nội soi", to: "/dich-vu" },
  { label: "Khám sức khoẻ tổng quát", to: "/dich-vu" },
];

// Menu thả xuống đơn giản: danh sách liên kết hiện khi di chuột hoặc bấm
function SimpleDropdown({ label, items }: { label: string; items: { label: string; to: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="pl-dd-simple" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={`pl-dropbtn${open ? " open" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="pl-simple-menu">
          {items.map((i) => (
            <li key={i.label}>
              <Link to={i.to} onClick={() => setOpen(false)}>
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [active, setActive] = useState<Specialty | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Lấy chuyên khoa thật từ API cho menu
  useEffect(() => {
    api
      .get<Specialty[]>("/specialties")
      .then((r) => {
        setSpecialties(r.data);
        setActive(r.data[0] ?? null);
      })
      .catch(() => {});
  }, []);

  // Khách bấm đặt lịch sẽ được chuyển về đây kèm yêu cầu đăng nhập: mở hộp thoại,
  // rồi xoá yêu cầu khỏi lịch sử để tải lại trang không mở lại hộp thoại
  useEffect(() => {
    const state = location.state as { authPrompt?: string } | null;
    if (state?.authPrompt === "book") {
      setPromptOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  // Esc đóng menu và hộp thoại; bấm ra ngoài menu chuyên khoa thì đóng menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setPromptOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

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
      </header>

      <nav className="pl-nav">
        <div className="pl-container pl-nav-inner">
          <NavLink to="/gioi-thieu">Giới thiệu</NavLink>

          <div
            className="pl-dropdown"
            ref={menuRef}
            onMouseEnter={() => setMenuOpen(true)}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <button
              type="button"
              className={`pl-dropbtn${menuOpen ? " open" : ""}`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              Chuyên khoa <span aria-hidden="true">▾</span>
            </button>

            {menuOpen && (
              <div className="pl-mega">
                <ul className="pl-mega-list">
                  {specialties.map((s) => (
                    <li key={s._id}>
                      <button
                        type="button"
                        className={s._id === active?._id ? "on" : ""}
                        onMouseEnter={() => setActive(s)}
                        onFocus={() => setActive(s)}
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/bac-si");
                        }}
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
                {active && (
                  <div className="pl-mega-detail">
                    <h4>{active.name}</h4>
                    <p>{active.description || "Thông tin chuyên khoa đang được cập nhật."}</p>
                    <Link to="/bac-si" className="pl-btn-primary" onClick={() => setMenuOpen(false)}>
                      Xem bác sĩ
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <NavLink to="/bac-si">Đội ngũ bác sĩ</NavLink>
          <SimpleDropdown label="Dịch vụ Y tế" items={SERVICE_ITEMS} />
          <NavLink to="/song-khoe">Sống khoẻ</NavLink>
          <NavLink to="/hoi-dap">Hỏi đáp chuyên gia</NavLink>
          <NavLink to="/ho-tro">Hỗ trợ khách hàng</NavLink>
          <NavLink to="/tin-tuc">Tin tức</NavLink>
          <NavLink to="/lien-he">Liên hệ</NavLink>
          {user && <NavLink to={homeByRole(user.role)}>Khu vực của tôi</NavLink>}
        </div>
      </nav>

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
            {user ? (
              <>
                <p><Link to={`${homeByRole(user.role)}/ho-so`}>Hồ sơ của tôi</Link></p>
                <p><button type="button" className="pl-footer-link" onClick={onLogout}>Đăng xuất</button></p>
              </>
            ) : (
              <>
                <p><Link to="/dang-nhap">Đăng nhập</Link></p>
                <p><Link to="/dang-ky">Đăng ký</Link></p>
              </>
            )}
          </div>
        </div>
        <div className="pl-copy">© {new Date().getFullYear()} {BRAND_NAME}</div>
      </footer>

      <ZaloChat />

      {promptOpen && (
        <div className="pl-modal-backdrop" onMouseDown={() => setPromptOpen(false)}>
          <div
            className="pl-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pl-modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button type="button" className="pl-modal-close" aria-label="Đóng" onClick={() => setPromptOpen(false)}>
              ×
            </button>
            <h3 id="pl-modal-title">Đăng nhập để đặt lịch khám</h3>
            <p>Chọn bác sĩ, ngày và khung giờ còn trống. Nếu chưa có tài khoản, đăng ký chỉ mất khoảng một phút.</p>
            <div className="pl-modal-actions">
              <Link
                to="/dang-nhap"
                state={{ from: "/patient" }}
                className="pl-btn-primary"
                onClick={() => setPromptOpen(false)}
              >
                Đăng nhập
              </Link>
              <Link to="/dang-ky" className="pl-btn-ghost" onClick={() => setPromptOpen(false)}>
                Đăng ký tài khoản
              </Link>
            </div>
            <button type="button" className="pl-modal-later" onClick={() => setPromptOpen(false)}>
              Để sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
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

// Cẩm nang: gom các trang nội dung cho người bệnh vào một mục
const GUIDE_ITEMS = [
  { label: "Sống khoẻ", to: "/song-khoe" },
  { label: "Hỏi đáp chuyên gia", to: "/hoi-dap" },
  { label: "Tin tức", to: "/tin-tuc" },
];

// Hỗ trợ: các trang giúp người dùng liên hệ và được hướng dẫn
const SUPPORT_ITEMS = [
  { label: "Hỗ trợ khách hàng", to: "/ho-tro" },
  { label: "Liên hệ", to: "/lien-he" },
];

// Menu thả xuống đơn giản: danh sách liên kết hiện khi di chuột hoặc bấm
function SimpleDropdown({
  label,
  items,
}: {
  label: string;
  items: { label: string; to: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="pl-dd-simple"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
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
  const [navOpen, setNavOpen] = useState(false); // menu trên điện thoại
  const [scrolled, setScrolled] = useState(false);
  const [userOpen, setUserOpen] = useState(false); // menu tài khoản
  const menuRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const initial = user ? user.name.trim().charAt(0).toUpperCase() : "";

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

  // Đổ bóng cho thanh đầu trang khi cuộn; đổi trang thì đóng menu điện thoại
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setNavOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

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
    // Esc đóng menu và hộp thoại; bấm ra ngoài thì đóng menu tương ứng
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNavOpen(false);
        setPromptOpen(false);
        setUserOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setMenuOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node))
        setUserOpen(false);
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
          <span>
            Hotline: <strong>{HOTLINE}</strong>
          </span>
          <span className="pl-topbar-right">
            {EMAIL} · {ADDRESS}
          </span>
        </div>
      </div>

      <div className={`pl-sticky${scrolled ? " scrolled" : ""}`}>
        <header className="pl-header">
          <div className="pl-container pl-header-inner">
            <Link to="/" className="pl-brand">
              <span className="pl-logo" aria-hidden="true">
                +
              </span>
              <span>
                <strong>{BRAND_NAME}</strong>
                <small>{BRAND_SUB}</small>
              </span>
            </Link>

            <button
              type="button"
              className="pl-burger"
              aria-label={navOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={navOpen}
              onClick={() => setNavOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>

            <div className="pl-header-actions">
                            {user ? (
                <div className="pl-usermenu" ref={userRef}>
                  <button
                    type="button"
                    className="pl-user-btn"
                    aria-haspopup="menu"
                    aria-expanded={userOpen}
                    onClick={() => setUserOpen((v) => !v)}
                  >
                    <span className="pl-avatar" aria-hidden="true">
                      {initial}
                    </span>
                    <span className="pl-user-name">{user.name}</span>
                    <span className="pl-user-caret" aria-hidden="true">▾</span>
                  </button>
                  {userOpen && (
                    <div className="pl-user-menu" role="menu">
                      <div className="pl-user-head">
                        <span className="pl-avatar lg" aria-hidden="true">
                          {initial}
                        </span>
                        <div>
                          <b>{user.name}</b>
                          <small>{user.email}</small>
                        </div>
                      </div>
                      <Link
                        role="menuitem"
                        to={`${homeByRole(user.role)}/ho-so`}
                        onClick={() => setUserOpen(false)}
                      >
                        Hồ sơ của tôi
                      </Link>
                      <Link
                        role="menuitem"
                        to={homeByRole(user.role)}
                        onClick={() => setUserOpen(false)}
                      >
                        Khu vực của tôi
                      </Link>
                      <div className="pl-user-sep" />
                      <button
                        type="button"
                        role="menuitem"
                        className="pl-user-logout"
                        onClick={() => {
                          setUserOpen(false);
                          onLogout();
                        }}
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
                ) : (
                <>
                  <Link to="/dang-nhap" className="pl-btn-ghost">
                    Đăng nhập
                  </Link>
                  <Link to="/dang-ky" className="pl-btn-ghost">
                    Đăng ký
                  </Link>
                </>
              )}
              <Link to="/patient" className="pl-btn-primary">
                Đặt lịch khám
              </Link>
            </div>
          </div>
        </header>

        <nav
          className={`pl-nav${navOpen ? " open" : ""}`}
          aria-label="Menu chính"
        >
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
                      <p>
                        {active.description ||
                          "Thông tin chuyên khoa đang được cập nhật."}
                      </p>
                      <Link
                        to="/bac-si"
                        className="pl-btn-primary"
                        onClick={() => setMenuOpen(false)}
                      >
                        Xem bác sĩ
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <NavLink to="/bac-si">Đội ngũ bác sĩ</NavLink>
            <SimpleDropdown label="Dịch vụ Y tế" items={SERVICE_ITEMS} />
            <SimpleDropdown label="Cẩm nang sức khoẻ" items={GUIDE_ITEMS} />
            <SimpleDropdown label="Hỗ trợ" items={SUPPORT_ITEMS} />
            {user && (
              <NavLink to={homeByRole(user.role)} className="pl-nav-me">
                Khu vực của tôi
              </NavLink>
            )}
          </div>
        </nav>
      </div>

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
            <p>
              <Link to="/bac-si">Đội ngũ bác sĩ</Link>
            </p>
            <p>
              <Link to="/patient">Đặt lịch khám</Link>
            </p>
          </div>
          <div>
            <strong>Tài khoản</strong>
            {user ? (
              <>
                <p>
                  <Link to={`${homeByRole(user.role)}/ho-so`}>
                    Hồ sơ của tôi
                  </Link>
                </p>
                <p>
                  <button
                    type="button"
                    className="pl-footer-link"
                    onClick={onLogout}
                  >
                    Đăng xuất
                  </button>
                </p>
              </>
            ) : (
              <>
                <p>
                  <Link to="/dang-nhap">Đăng nhập</Link>
                </p>
                <p>
                  <Link to="/dang-ky">Đăng ký</Link>
                </p>
              </>
            )}
          </div>
        </div>
        <div className="pl-copy">
          © {new Date().getFullYear()} {BRAND_NAME}
        </div>
      </footer>

      <ZaloChat />

      {promptOpen && (
        <div
          className="pl-modal-backdrop"
          onMouseDown={() => setPromptOpen(false)}
        >
          <div
            className="pl-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pl-modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pl-modal-close"
              aria-label="Đóng"
              onClick={() => setPromptOpen(false)}
            >
              ×
            </button>
            <h3 id="pl-modal-title">Đăng nhập để đặt lịch khám</h3>
            <p>
              Chọn bác sĩ, ngày và khung giờ còn trống. Nếu chưa có tài khoản,
              đăng ký chỉ mất khoảng một phút.
            </p>
            <div className="pl-modal-actions">
              <Link
                to="/dang-nhap"
                state={{ from: "/patient" }}
                className="pl-btn-primary"
                onClick={() => setPromptOpen(false)}
              >
                Đăng nhập
              </Link>
              <Link
                to="/dang-ky"
                className="pl-btn-ghost"
                onClick={() => setPromptOpen(false)}
              >
                Đăng ký tài khoản
              </Link>
            </div>
            <button
              type="button"
              className="pl-modal-later"
              onClick={() => setPromptOpen(false)}
            >
              Để sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

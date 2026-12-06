import { NavLink, Outlet, Link } from "react-router-dom";
import AccountMenu from "./AccountMenu";
import "./area.css";

export interface MenuItem {
  to: string;
  label: string;
  end?: boolean;
}

interface Props {
  title: string;
  menu: MenuItem[];
}

export default function SidebarLayout({ title, menu }: Props) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <h3>{title}</h3>
        {menu.map((m) => (
          <NavLink key={m.to} to={m.to} end={m.end}>
            {m.label}
          </NavLink>
        ))}
      </aside>
      <div className="area-main">
        <header className="area-topbar">
          <div className="area-crumb">{title}</div>
          <div className="area-actions">
            <Link to="/" className="area-home">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />
              </svg>
              Trang chủ
            </Link>
            <AccountMenu />
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
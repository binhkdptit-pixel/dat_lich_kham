import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import type { Doctor, Specialty } from "../types";
import "./specialty-mega.css";

// Nhóm chuyên khoa suy ra từ tên. Khi database có trường nhóm riêng, thay groupOf bằng trường đó.
const GROUPS = [
  { key: "noi", label: "Khám nội & tim mạch", re: /nội|tim|tiết|tiêu hoá|hô hấp|thận|thần kinh/i, icon: "❤️" },
  { key: "ngoai", label: "Ngoại & phẫu thuật", re: /ngoại|phẫu|gây mê|chấn thương/i, icon: "✚" },
  { key: "san-nhi", label: "Sản – Nhi", re: /(^|\s)(nhi|sản|phụ)/i, icon: "☆" },
  { key: "mat-tmh", label: "Mắt – Tai mũi họng – Răng", re: /mắt|tai|mũi|họng|răng|hàm/i, icon: "◉" },
  { key: "khac", label: "Cận lâm sàng & khác", re: /nội soi|xét nghiệm|chẩn|chuẩn|hình ảnh|da liễu/i, icon: "✦" },
];
// Thứ tự kiểm tra khi suy nhóm: nhóm cụ thể trước, nhóm nội là mặc định
const MATCH_ORDER = ["san-nhi", "mat-tmh", "ngoai", "khac", "noi"];

const groupOf = (name: string) => {
  for (const key of MATCH_ORDER) {
    const g = GROUPS.find((x) => x.key === key)!;
    if (g.re.test(name)) return g;
  }
  return GROUPS.find((x) => x.key === "noi")!;
};

// Bỏ tiền tố "Chuyên khoa"/"Khoa", đổi dấu gạch thành khoảng trắng, viết hoa chữ đầu
const displayName = (raw: string) => {
  const t = raw
    .replace(/^(chuyên khoa|khoa)\s+/i, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
};

const initialsOf = (name: string) =>
  name
    .replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|GS\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

interface Props {
  specialties: Specialty[];
  onNavigate: () => void;
}

// Menu Chuyên khoa: máy tính hiện dạng bảng ba cột, điện thoại hiện dạng danh sách trong menu
export default function SpecialtyMega({ specialties, onNavigate }: Props) {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [groupKey, setGroupKey] = useState("all");
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    api.get<Doctor[]>("/doctors").then((r) => setDoctors(r.data)).catch(() => {});
  }, []);

  const items = useMemo(
    () =>
      specialties.map((s) => ({
        s,
        name: displayName(s.name),
        group: groupOf(s.name),
        count: doctors.filter((d) => d.specialty?._id === s._id).length,
      })),
    [specialties, doctors]
  );

  const keyword = q.trim().toLowerCase();
  const visible = items.filter(
    (i) =>
      (groupKey === "all" || i.group.key === groupKey) &&
      (!keyword || i.name.toLowerCase().includes(keyword))
  );
  const active = visible.find((i) => i.s._id === activeId) ?? visible[0] ?? null;
  const groupsWithItems = GROUPS.filter((g) => items.some((i) => i.group.key === g.key));

  const go = (id?: string) => {
    onNavigate();
    navigate(id ? `/bac-si?specialty=${id}` : "/bac-si");
  };

  return (
    <div className="sm-mega" role="menu">
      <aside className="sm-side">
        <h4>Nhóm chuyên khoa</h4>
        <div className="sm-groups">
          <button type="button" className={groupKey === "all" ? "on" : ""} onClick={() => setGroupKey("all")}>
            Tất cả <span>{items.length}</span>
          </button>
          {groupsWithItems.map((g) => (
            <button
              key={g.key}
              type="button"
              className={groupKey === g.key ? "on" : ""}
              onClick={() => setGroupKey(g.key)}
            >
              {g.label} <span>{items.filter((i) => i.group.key === g.key).length}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="sm-main">
        <label className="sm-search">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span className="sm-sr">Tìm chuyên khoa</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm chuyên khoa, ví dụ: tim mạch" />
        </label>

        {items.length === 0 ? (
          <p className="sm-empty">Chưa có chuyên khoa. Vui lòng quay lại sau.</p>
        ) : visible.length === 0 ? (
          <p className="sm-empty">Không tìm thấy chuyên khoa phù hợp.</p>
        ) : (
          <div className="sm-grid">
            {visible.map((i) => (
              <button
                key={i.s._id}
                type="button"
                className={`sm-card${active?.s._id === i.s._id ? " on" : ""}`}
                onMouseEnter={() => setActiveId(i.s._id)}
                onFocus={() => setActiveId(i.s._id)}
                onClick={() => go(i.s._id)}
              >
                <span className="sm-ic" aria-hidden="true">{i.group.icon}</span>
                <span className="sm-txt">
                  <b>{i.name}</b>
                  <small>{i.count} bác sĩ</small>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div className="sm-detail">
          <span className="sm-tag">Chuyên khoa</span>
          <h3>{active.name}</h3>
          <p>{active.s.description || "Thông tin chuyên khoa đang được cập nhật."}</p>
          <div className="sm-docs">
            {doctors
              .filter((d) => d.specialty?._id === active.s._id)
              .slice(0, 3)
              .map((d) => (
                <span className="sm-av" key={d._id} title={d.user?.name}>
                  {initialsOf(d.user?.name ?? "") || "BS"}
                </span>
              ))}
            <small>{active.count > 0 ? `${active.count} bác sĩ` : "Chưa có bác sĩ"}</small>
          </div>
          <div className="sm-acts">
            <button type="button" className="sm-btn" onClick={() => go(active.s._id)}>
              Xem bác sĩ
            </button>
            <Link to="/patient" className="sm-btn-line" onClick={onNavigate}>
              Đặt lịch
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
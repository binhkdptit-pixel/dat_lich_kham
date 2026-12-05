import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import type { Doctor, Specialty } from "../types";
import "./HeroSearch.css";

// Lấy 2 chữ cuối của tên làm chữ cái đại diện (bỏ danh xưng BS., ThS., TS.)
const initialsOf = (name: string) =>
  name
    .replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|GS\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

// Thanh tìm kiếm trang chủ: tìm theo tên bác sĩ, chọn chuyên khoa, rồi chuyển đến danh sách bác sĩ
export default function HeroSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [specialtyId, setSpecialtyId] = useState("");
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.get<Specialty[]>("/specialties").then((r) => setSpecialties(r.data)).catch(() => {});
    api.get<Doctor[]>("/doctors").then((r) => setDoctors(r.data)).catch(() => {});
  }, []);

  // Gợi ý bác sĩ khi nhập từ 2 ký tự trở lên
  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return [];
    return doctors.filter((d) => (d.user?.name ?? "").toLowerCase().includes(term)).slice(0, 4);
  }, [q, doctors]);

  const goSearch = (e?: FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (specialtyId) params.set("specialty", specialtyId);
    setOpen(false);
    navigate(`/bac-si${params.toString() ? `?${params}` : ""}`);
  };

  const quick = specialties.slice(0, 5);

  return (
    <div className="hs-root">
      <form className="hs-box" role="search" onSubmit={goSearch}>
        <label className="hs-field">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span className="hs-sr">Tìm bác sĩ</span>
          <input
            value={q}
            placeholder="Tên bác sĩ hoặc triệu chứng"
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
        </label>
        <select
          className="hs-select"
          value={specialtyId}
          onChange={(e) => setSpecialtyId(e.target.value)}
          aria-label="Chuyên khoa"
        >
          <option value="">Tất cả chuyên khoa</option>
          {specialties.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <button type="submit" className="hs-btn">Tìm kiếm</button>

        {open && suggestions.length > 0 && (
          <ul className="hs-drop">
            {suggestions.map((d) => (
              <li key={d._id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => navigate(`/bac-si/${d._id}`)}
                >
                  <span className="hs-av" aria-hidden="true">{initialsOf(d.user?.name ?? "") || "BS"}</span>
                  <span>
                    <b>{d.user?.name}</b>
                    <small>{d.specialty?.name} · {d.experience} năm kinh nghiệm</small>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="hs-all"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => goSearch()}
              >
                Xem tất cả kết quả
              </button>
            </li>
          </ul>
        )}
      </form>

      {quick.length > 0 && (
        <div className="hs-chips">
          {quick.map((s) => (
            <button key={s._id} type="button" onClick={() => navigate(`/bac-si?specialty=${s._id}`)}>
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
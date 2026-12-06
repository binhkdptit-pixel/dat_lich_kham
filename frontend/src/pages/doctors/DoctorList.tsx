import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDoctorStore } from "../../stores/doctorStore";
import { useSpecialtyStore } from "../../stores/specialtyStore";
import { EmptyState, LoadingState, Pagination, useToast, usePagination } from "../../components/shared";
import type { Doctor } from "../../types";
import { getErrorMessage } from "../../utils/error";
import "./doctors.css";
import "./doctor-list.css";

const PAGE_SIZE = 9;

// Lấy chữ cái đại diện từ tên, bỏ danh xưng BS., ThS., TS.
const initialsOf = (name: string) =>
  name
    .replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|GS\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

// Ảnh bác sĩ nếu có; nếu không có hoặc lỗi thì hiện chữ cái đại diện
function Photo({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img className="bs-photo" src={src} alt={`Ảnh ${name}`} onError={() => setFailed(true)} />;
  }
  return (
    <span className="bs-photo bs-photo-initials" aria-hidden="true">
      {initialsOf(name) || "BS"}
    </span>
  );
}

function DoctorCard({ d }: { d: Doctor }) {
  const name = d.user?.name ?? "Bác sĩ";
  return (
    <article className="bs-card">
      <Link to={`/bac-si/${d._id}`} className="bs-card-main">
        <Photo src={d.avatarUrl} name={name} />
        <div className="bs-card-body">
          <span className="bs-tag">{d.specialty?.name ?? "Chuyên khoa"}</span>
          <h3>{name}</h3>
          <p className="bs-exp">{d.experience} năm kinh nghiệm</p>
          {d.description && <p className="bs-desc">{d.description}</p>}
        </div>
      </Link>
      <div className="bs-actions">
        <Link to={`/bac-si/${d._id}`} className="bs-btn-line">
          Xem hồ sơ
        </Link>
        <Link to="/patient" className="bs-btn">
          Đặt lịch
        </Link>
      </div>
    </article>
  );
}

export default function DoctorList() {
  const toast = useToast();
  const doctors = useDoctorStore((s) => s.items);
  const loading = useDoctorStore((s) => s.loading);
  const fetchDoctors = useDoctorStore((s) => s.fetchAll);
  const specialties = useSpecialtyStore((s) => s.items);
  const fetchSpecialties = useSpecialtyStore((s) => s.fetchAll);

  // Bộ lọc nằm trên URL (?specialty=...&q=...) để có thể chia sẻ và quay lại đúng trạng thái
  const [params, setParams] = useSearchParams();
  const specialtyId = params.get("specialty") ?? "";
  const q = params.get("q") ?? "";
  const keyword = q.trim().toLowerCase();

  // Tải toàn bộ bác sĩ một lần, lọc theo chuyên khoa và tên ngay trên trình duyệt
  const shown = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (!specialtyId || d.specialty?._id === specialtyId) &&
(!keyword || (d.user?.name ?? "").toLowerCase().includes(keyword))
      ),
    [doctors, specialtyId, keyword]
  );
  const { pageItems, page, totalPages, setPage } = usePagination(shown, PAGE_SIZE);

  useEffect(() => {
    fetchSpecialties().catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchSpecialties, toast]);

  useEffect(() => {
    fetchDoctors().catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchDoctors, toast]);

  const update = (changes: { specialty?: string; q?: string }) => {
    const next = new URLSearchParams(params);
    if (changes.specialty !== undefined) {
      if (changes.specialty) next.set("specialty", changes.specialty);
      else next.delete("specialty");
    }
    if (changes.q !== undefined) {
      if (changes.q) next.set("q", changes.q);
      else next.delete("q");
    }
    setParams(next, { replace: true });
    setPage(1);
  };

  const countOf = (id: string) => doctors.filter((d) => d.specialty?._id === id).length;
  const activeName = specialties.find((s) => s._id === specialtyId)?.name;
  const filtered = Boolean(specialtyId || q);

  const renderBody = () => {
    if (loading) return <LoadingState />;
    if (shown.length === 0) {
      return filtered ? (
        <div className="bs-empty">
          <p>Không tìm thấy bác sĩ phù hợp với bộ lọc hiện tại.</p>
          <button type="button" className="bs-btn-line" onClick={() => update({ specialty: "", q: "" })}>
            Xoá bộ lọc
          </button>
        </div>
      ) : (
        <EmptyState message="Chưa có bác sĩ nào" />
      );
    }
    return (
      <>
        <div className="bs-grid">
          {pageItems.map((d) => (
            <DoctorCard key={d._id} d={d} />
          ))}
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </>
    );
  };

  return (
    <div className="bs-root">
      <section className="bs-hero">
        <div className="bs-container">
          <p className="bs-crumb">
            <Link to="/">Trang chủ</Link> / Đội ngũ bác sĩ
          </p>
          <h1>Đội ngũ bác sĩ</h1>
          <p className="bs-lead">
            Bác sĩ làm việc theo chuyên khoa. Chọn chuyên khoa hoặc tìm theo tên để xem hồ sơ và đặt lịch khám.
          </p>
          <div className="bs-stats">
            <span>
              <b>{doctors.length}</b> bác sĩ
            </span>
            <span>
              <b>{specialties.length}</b> chuyên khoa
            </span>
          </div>
        </div>
      </section>

      <div className="bs-container">
        <div className="bs-toolbar">
          <label className="bs-search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
<span className="bs-sr">Tìm bác sĩ theo tên</span>
            <input value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Tìm theo tên bác sĩ" />
          </label>
        </div>

        <div className="bs-chips" role="tablist" aria-label="Lọc theo chuyên khoa">
          <button
            type="button"
            role="tab"
            aria-selected={!specialtyId}
            className={!specialtyId ? "on" : ""}
            onClick={() => update({ specialty: "" })}
          >
            Tất cả <span>{doctors.length}</span>
          </button>
          {specialties.map((s) => (
            <button
              key={s._id}
              type="button"
              role="tab"
              aria-selected={specialtyId === s._id}
              className={specialtyId === s._id ? "on" : ""}
              onClick={() => update({ specialty: s._id })}
            >
              {s.name} <span>{countOf(s._id)}</span>
            </button>
          ))}
        </div>

        <p className="bs-count" aria-live="polite">
          {loading ? "Đang tải..." : `${shown.length} bác sĩ${activeName ? ` · ${activeName}` : ""}`}
        </p>

        {renderBody()}
      </div>
    </div>
  );
}

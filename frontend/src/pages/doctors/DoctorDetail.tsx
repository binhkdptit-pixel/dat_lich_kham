import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";
import { LoadingState } from "../../components/shared";
import type { Doctor } from "../../types";
import { getErrorMessage } from "../../utils/error";
import "./doctor-detail.css";

// Số hotline, đồng bộ với số trong thanh trên của website
const HOTLINE = "0900 000 000";
const HOTLINE_TEL = "0900000000";

// Lấy 2 chữ cuối của tên làm chữ cái đại diện (bỏ danh xưng BS., ThS., TS.)
const initialsOf = (name: string) =>
  name
    .replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|GS\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

// Ảnh bác sĩ là trường tuỳ chọn: nếu có thì hiển thị, không có thì dùng chữ cái đại diện
type DoctorWithPhoto = Doctor & { avatarUrl?: string };

export default function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const [doctor, setDoctor] = useState<DoctorWithPhoto | null>(null);
  const [related, setRelated] = useState<DoctorWithPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get<DoctorWithPhoto>(`/doctors/${id}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  // Bác sĩ cùng chuyên khoa (trừ bác sĩ đang xem), tối đa 3 người
  useEffect(() => {
    if (!doctor?.specialty?._id) return;
    api
      .get<DoctorWithPhoto[]>("/doctors", { params: { specialty: doctor.specialty._id } })
      .then((res) => setRelated(res.data.filter((d) => d._id !== doctor._id).slice(0, 3)))
      .catch(() => setRelated([]));
  }, [doctor]);

  if (loading) {
    return (
      <div className="dd-root">
        <LoadingState />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="dd-root">
        <div className="dd-topbar">
          <Link to="/bac-si" className="dd-back">← Danh sách bác sĩ</Link>
        </div>
        <div className="dd-error">{error || "Không tìm thấy bác sĩ này."}</div>
      </div>
    );
  }

  const name = doctor.user?.name ?? "Bác sĩ";
  const initials = initialsOf(name) || "BS";

  return (
    <div className="dd-root">
      <div className="dd-topbar">
        <Link to="/bac-si" className="dd-back">← Danh sách bác sĩ</Link>
        <nav className="dd-crumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link> / <Link to="/bac-si">Đội ngũ bác sĩ</Link> / <b>{name}</b>
        </nav>
      </div>

      <article className="dd-card">
        <div className="dd-photo">
          {doctor.avatarUrl ? (
            <img src={doctor.avatarUrl} alt={`Ảnh ${name}`} />
          ) : (
            <div className="dd-photo-empty">
              <div className="dd-initial" aria-hidden="true">{initials}</div>
              <small>Chưa có ảnh</small>
            </div>
          )}
        </div>

        <div className="dd-info">
          <span className="dd-tag">Chuyên khoa {doctor.specialty?.name}</span>
          <h1 className="dd-name">{name}</h1>
          <div className="dd-stats">
            <div className="dd-stat">
              <b>{doctor.experience} năm</b>
              <span>kinh nghiệm</span>
            </div>
            <div className="dd-stat">
              <b>{doctor.specialty?.name}</b>
              <span>chuyên khoa</span>
            </div>
          </div>
          <h3>Giới thiệu</h3>
          <p>{doctor.description || "Thông tin giới thiệu của bác sĩ đang được cập nhật."}</p>
          <div className="dd-actions">
            <Link to="/patient" className="dd-primary">Đặt lịch khám</Link>
            <a href={`tel:${HOTLINE_TEL}`} className="dd-ghost">Gọi {HOTLINE}</a>
          </div>
          <p className="dd-note">Khung giờ còn trống sẽ hiển thị sau khi bạn chọn ngày ở bước đặt lịch.</p>
        </div>
      </article>

      {related.length > 0 && (
        <section className="dd-related">
          <h3>Bác sĩ cùng chuyên khoa</h3>
          <div className="dd-rgrid">
            {related.map((d) => (
              <Link key={d._id} to={`/bac-si/${d._id}`} className="dd-rcard">
                <span className="dd-ravatar" aria-hidden="true">
                  {initialsOf(d.user?.name ?? "") || "BS"}
                </span>
                <div>
                  <b>{d.user?.name}</b>
                  <small>{d.specialty?.name} · {d.experience} năm</small>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
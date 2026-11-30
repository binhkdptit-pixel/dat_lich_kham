import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSpecialtyStore } from "../stores/specialtyStore";
import { EmptyState, LoadingState, useToast } from "../components/shared";
import { getErrorMessage } from "../utils/error";
import "./home.css";

const FEATURED_COUNT = 6;

export default function Home() {
  const toast = useToast();
  const specialties = useSpecialtyStore((s) => s.items);
  const loading = useSpecialtyStore((s) => s.loading);
  const fetchSpecialties = useSpecialtyStore((s) => s.fetchAll);

  useEffect(() => {
    fetchSpecialties().catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchSpecialties, toast]);

  const featured = specialties.slice(0, FEATURED_COUNT);

  return (
    <>
      <section className="home-hero">
        <div className="container">
          <h1>Đặt lịch khám bệnh nhanh chóng</h1>
          <p>
            Tìm bác sĩ theo chuyên khoa, chọn ngày và khung giờ còn trống, rồi đặt lịch trực tuyến.
            Bạn không cần đến phòng khám chỉ để xếp hàng lấy số.
          </p>
          <div className="home-actions">
            <Link to="/patient" className="home-btn home-btn--primary">Đặt lịch khám</Link>
            <Link to="/bac-si" className="home-btn">Xem đội ngũ bác sĩ</Link>
          </div>
        </div>
      </section>

      <section className="container home-section">
        <h2>Chuyên khoa nổi bật</h2>
        {loading ? (
          <LoadingState />
        ) : featured.length === 0 ? (
          <EmptyState message="Chưa có chuyên khoa nào" />
        ) : (
          <div className="home-specialty-grid">
            {featured.map((s) => (
              <Link key={s._id} to="/bac-si" className="home-specialty-card">
                <h3>{s.name}</h3>
                {s.description && <p>{s.description}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="container home-login-hint">
        <p>
          Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link> · Chưa có tài khoản?{" "}
          <Link to="/dang-ky">Đăng ký</Link>
        </p>
      </section>
    </>
  );
}
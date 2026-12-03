import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSpecialtyStore } from "../stores/specialtyStore";
import { useDoctorStore } from "../stores/doctorStore";
import { useToast } from "../components/shared";
import { getErrorMessage } from "../utils/error";
import "./home.css";

// Đổi cho khớp với PublicLayout.tsx
const HOTLINE = "0900 000 000";

const FEATURED_SPECIALTIES = 6;
const FEATURED_DOCTORS = 4;

/* ============================================================
   CHỖ 1: ẢNH
   Bỏ file ảnh vào thư mục  frontend/public/images/
   rồi ghi đường dẫn bắt đầu bằng "/images/..." như bên dưới.
   Chưa có ảnh thì trang vẫn chạy, ô ảnh hiện khối màu thay thế.
   ============================================================ */
const HERO_IMAGE = "/images/hero.jpg"; // ảnh lớn đầu trang, tỉ lệ khoảng 4:3

/* ============================================================
   CHỖ 2: VĂN BẢN VÀ ẢNH CỦA TỪNG DỊCH VỤ
   Muốn thêm dịch vụ: copy nguyên một khối { ... }, sửa nội dung.
   Muốn bỏ dịch vụ: xoá cả khối.
   ============================================================ */
const SERVICES = [
  {
    title: "Khám tổng quát",
    text: "Kiểm tra sức khoẻ định kỳ, tầm soát sớm các vấn đề thường gặp và được bác sĩ tư vấn hướng chăm sóc phù hợp.",
    image: "/images/services/kham-tong-quat.jpg",
  },
  {
    title: "Khám chuyên khoa",
    text: "Đội ngũ bác sĩ từng chuyên khoa thăm khám, chẩn đoán và theo dõi điều trị theo từng tình trạng của bạn.",
    image: "/images/services/kham-chuyen-khoa.jpg",
  },
  {
    title: "Xét nghiệm",
    text: "Xét nghiệm máu, nước tiểu và các chỉ số cơ bản, có kết quả rõ ràng để bác sĩ đánh giá chính xác.",
    image: "/images/services/xet-nghiem.jpg",
  },
  {
    title: "Chẩn đoán hình ảnh",
    text: "Siêu âm, X-quang và các kỹ thuật hình ảnh hỗ trợ bác sĩ nhìn rõ tình trạng bên trong cơ thể.",
    image: "/images/services/chan-doan-hinh-anh.jpg",
  },
  {
    title: "Khám cho trẻ em",
    text: "Không gian thân thiện, bác sĩ nhi khoa nhẹ nhàng, giúp trẻ yên tâm khi đến khám.",
    image: "/images/services/nhi-khoa.jpg",
  },
  {
    title: "Tư vấn sức khoẻ",
    text: "Được giải đáp thắc mắc về dinh dưỡng, lối sống và cách phòng bệnh ngay sau buổi khám.",
    image: "/images/services/tu-van.jpg",
  },
];

/* CHỖ 3: các con số nổi bật (ghi đúng sự thật của hệ thống) */
const STATS = [
  { value: "24/7", label: "Đặt lịch trực tuyến" },
  { value: "30 phút", label: "Cho mỗi lượt khám" },
  { value: "T2 - T7", label: "Lịch khám mặc định" },
  { value: "4 bước", label: "Để đặt xong lịch hẹn" },
];

/* CHỖ 4: lý do chọn chúng tôi */
type IconName =
  | "calendar"
  | "doctor"
  | "clock"
  | "heart"
  | "phone"
  | "check"
  | "arrow";
const WHY_US: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "calendar",
    title: "Đặt lịch mọi lúc",
    text: "Chọn bác sĩ, ngày và khung giờ ngay trên điện thoại, không cần gọi điện.",
  },
  {
    icon: "doctor",
    title: "Chọn đúng bác sĩ",
    text: "Xem chuyên khoa và kinh nghiệm của bác sĩ trước khi đặt lịch.",
  },
  {
    icon: "clock",
    title: "Không phải xếp hàng",
    text: "Đến đúng giờ đã hẹn, tiết kiệm thời gian chờ đợi.",
  },
  {
    icon: "heart",
    title: "Theo dõi lịch hẹn dễ dàng",
    text: "Xem, đổi hoặc huỷ lịch hẹn của bạn bất cứ lúc nào.",
  },
];

/* CHỖ 5: các bước đặt lịch */
const STEPS = [
  {
    title: "Chọn chuyên khoa",
    text: "Tìm đúng chuyên khoa theo nhu cầu khám.",
  },
  { title: "Chọn bác sĩ", text: "Xem thông tin và kinh nghiệm của bác sĩ." },
  { title: "Chọn ngày giờ", text: "Chọn khung giờ còn trống phù hợp với bạn." },
  {
    title: "Nhận xác nhận",
    text: "Theo dõi trạng thái lịch hẹn trong tài khoản.",
  },
];

const PATHS: Record<IconName, string> = {
  calendar:
    "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  doctor:
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0M12 15v4M10 17h4",
  clock: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  heart: "M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z",
  phone:
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  check: "M5 12l5 5L20 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
};
function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

// Ảnh có dự phòng: file chưa có hoặc lỗi thì hiện khối màu kèm chữ cái đầu
function Photo({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`${className} hm-photo-fallback`}
        role="img"
        aria-label={alt}
      >
        {alt.charAt(0)}
      </div>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// Chữ cái đầu hiển thị trong ảnh đại diện của bác sĩ
const initial = (name: string) =>
  name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() ?? "B";

export default function Home() {
  const toast = useToast();
  const specialties = useSpecialtyStore((s) => s.items);
  const specialtiesLoading = useSpecialtyStore((s) => s.loading);
  const fetchSpecialties = useSpecialtyStore((s) => s.fetchAll);
  const doctors = useDoctorStore((s) => s.items);
  const doctorsLoading = useDoctorStore((s) => s.loading);
  const fetchDoctors = useDoctorStore((s) => s.fetchAll);

  useEffect(() => {
    fetchSpecialties().catch((err) => toast.error(getErrorMessage(err)));
    fetchDoctors().catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchSpecialties, fetchDoctors, toast]);

  const featuredSpecialties = specialties.slice(0, FEATURED_SPECIALTIES);
  const featuredDoctors = doctors.slice(0, FEATURED_DOCTORS);

  return (
    <div className="hm">
      {/* 1. Hero */}
      <section className="hm-hero">
        <div className="hm-wrap hm-hero-grid">
          <div>
            <span className="hm-badge">Đặt lịch khám trực tuyến</span>
            <h1>Đặt lịch khám nhanh chóng, không phải chờ đợi</h1>
            <p className="hm-lead">
              Tìm bác sĩ theo chuyên khoa, chọn ngày và khung giờ còn trống, rồi
              đặt lịch chỉ trong vài bước.
            </p>
            <div className="hm-actions">
              <Link to="/patient" className="hm-btn hm-btn--accent">
                Đặt lịch ngay <Icon name="arrow" />
              </Link>
              <Link to="/bac-si" className="hm-btn hm-btn--outline">
                Xem đội ngũ bác sĩ
              </Link>
            </div>
            <a
              className="hm-hotline"
              href={`tel:${HOTLINE.replace(/\s/g, "")}`}
            >
              <Icon name="phone" />
              <span>
                Cần hỗ trợ? Gọi <strong>{HOTLINE}</strong>
              </span>
            </a>
          </div>
          <Photo
            src={HERO_IMAGE}
            alt="Bác sĩ đang tư vấn cho bệnh nhân"
            className="hm-hero-img"
          />
        </div>
      </section>

      {/* 2. Số liệu */}
      <section className="hm-stats-band" aria-label="Điểm nổi bật">
        <div className="hm-wrap hm-stats">
          {STATS.map((s) => (
            <div key={s.label} className="hm-stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Dịch vụ */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head">
            <h2>Dịch vụ của chúng tôi</h2>
            <p>Đầy đủ các dịch vụ khám và chăm sóc sức khoẻ cho cả gia đình.</p>
          </div>
          <div className="hm-grid hm-grid--3">
            {SERVICES.map((s) => (
              <article key={s.title} className="hm-card hm-service">
                <Photo src={s.image} alt={s.title} className="hm-service-img" />
                <div className="hm-service-body">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <Link to="/patient" className="hm-more">
                    Đặt lịch <Icon name="arrow" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Chuyên khoa (dữ liệu từ API) */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap">
          <div className="hm-head">
            <h2>Chuyên khoa nổi bật</h2>
            <p>Chọn đúng chuyên khoa để được các bác sĩ phù hợp tư vấn.</p>
          </div>
          <div className="hm-grid hm-grid--3">
            {specialtiesLoading && featuredSpecialties.length === 0
              ? Array.from({ length: FEATURED_SPECIALTIES }, (_, i) => (
                  <div key={i} className="hm-skel" />
                ))
              : featuredSpecialties.map((s) => (
                  <Link
                    key={s._id}
                    to="/bac-si"
                    className="hm-card hm-specialty"
                  >
                    <span className="hm-ico">
                      <Icon name="heart" />
                    </span>
                    <h3>{s.name}</h3>
                    <p>
                      {s.description ||
                        "Khám và tư vấn cùng đội ngũ bác sĩ chuyên khoa."}
                    </p>
                    <span className="hm-more">
                      Xem bác sĩ <Icon name="arrow" />
                    </span>
                  </Link>
                ))}
          </div>
          {!specialtiesLoading && featuredSpecialties.length === 0 && (
            <p className="hm-empty">Chưa có chuyên khoa nào.</p>
          )}
        </div>
      </section>

      {/* 5. Vì sao chọn chúng tôi */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head">
            <h2>Vì sao chọn chúng tôi</h2>
            <p>
              Trải nghiệm khám bệnh gọn gàng, minh bạch và tiết kiệm thời gian.
            </p>
          </div>
          <div className="hm-grid hm-grid--4">
            {WHY_US.map((w) => (
              <div key={w.title} className="hm-card hm-why">
                <span className="hm-ico hm-ico--accent">
                  <Icon name={w.icon} />
                </span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quy trình */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap">
          <div className="hm-head">
            <h2>Đặt lịch chỉ với 4 bước</h2>
            <p>Đơn giản, nhanh gọn và không cần đến phòng khám để lấy số.</p>
          </div>
          <ol className="hm-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="hm-step-no">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Bác sĩ (dữ liệu từ API) */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head hm-head--row">
            <div>
              <h2>Đội ngũ bác sĩ</h2>
              <p>Những bác sĩ tận tâm, giàu kinh nghiệm của chúng tôi.</p>
            </div>
            <Link to="/bac-si" className="hm-link">
              Xem tất cả <Icon name="arrow" />
            </Link>
          </div>
          <div className="hm-grid hm-grid--4">
            {doctorsLoading && featuredDoctors.length === 0
              ? Array.from({ length: FEATURED_DOCTORS }, (_, i) => (
                  <div key={i} className="hm-skel hm-skel--tall" />
                ))
              : featuredDoctors.map((d) => (
                  <article key={d._id} className="hm-card hm-doctor">
                    <span className="hm-avatar" aria-hidden="true">
                      {initial(d.user.name)}
                    </span>
                    <h3>{d.user.name}</h3>
                    <p className="hm-doctor-spec">{d.specialty?.name}</p>
                    <p className="hm-doctor-exp">
                      {d.experience} năm kinh nghiệm
                    </p>
                    <Link
                      to={`/bac-si/${d._id}`}
                      className="hm-btn hm-btn--outline hm-btn--sm"
                    >
                      Xem hồ sơ
                    </Link>
                  </article>
                ))}
          </div>
          {!doctorsLoading && featuredDoctors.length === 0 && (
            <p className="hm-empty">Chưa có bác sĩ nào.</p>
          )}
        </div>
      </section>

      {/* 8. Kêu gọi hành động */}
      <section className="hm-cta-band">
        <div className="hm-wrap hm-cta">
          <div>
            <h2>Sức khoẻ của bạn là ưu tiên của chúng tôi</h2>
            <p>
              Đặt lịch ngay hôm nay để được thăm khám đúng giờ, đúng bác sĩ.
            </p>
          </div>
          <Link to="/patient" className="hm-btn hm-btn--accent">
            Đặt lịch khám ngay
          </Link>
        </div>
        <p className="hm-login-hint">
          Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link> · Chưa có tài
          khoản? <Link to="/dang-ky">Đăng ký</Link>
        </p>
      </section>
    </div>
  );
}

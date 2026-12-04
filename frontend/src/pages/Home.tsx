import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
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
   CHỖ 2: DỊCH VỤ (văn bản + ảnh)
   Muốn thêm: copy nguyên một khối { ... }, sửa nội dung.
   Muốn bỏ: xoá cả khối.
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

// Dải chữ chạy ngang (lấy từ tên các dịch vụ)
const MARQUEE = SERVICES.map((s) => s.title);

/* CHỖ 3: LỐI TẮT "Bạn muốn làm gì?" */
type IconName =
  | "calendar"
  | "doctor"
  | "clock"
  | "heart"
  | "phone"
  | "check"
  | "arrow"
  | "list"
  | "user"
  | "shield"
  | "id"
  | "file"
  | "x"
  | "plus";
const SHORTCUTS: { icon: IconName; title: string; text: string; to: string }[] =
  [
    {
      icon: "calendar",
      title: "Đặt lịch khám",
      text: "Chọn bác sĩ, ngày và giờ trong vài bước.",
      to: "/patient",
    },
    {
      icon: "list",
      title: "Lịch hẹn của tôi",
      text: "Xem, đổi hoặc huỷ lịch đã đặt.",
      to: "/patient/lich-hen",
    },
    {
      icon: "doctor",
      title: "Tìm bác sĩ",
      text: "Xem chuyên khoa và kinh nghiệm.",
      to: "/bac-si",
    },
    {
      icon: "user",
      title: "Đăng nhập / Đăng ký",
      text: "Cần tài khoản để đặt lịch.",
      to: "/dang-nhap",
    },
  ];

/* CHỖ 4: HƯỚNG DẪN ĐẶT LỊCH (mỗi bước có "mẹo" cho người dùng) */
const STEPS = [
  {
    title: "Đăng nhập",
    text: "Đăng ký tài khoản bệnh nhân (miễn phí) hoặc đăng nhập.",
    tip: "Dùng số điện thoại đang sử dụng để phòng khám liên hệ khi cần.",
  },
  {
    title: "Chọn chuyên khoa và bác sĩ",
    text: "Chọn chuyên khoa phù hợp với triệu chứng, rồi chọn bác sĩ.",
    tip: "Chưa biết khám khoa nào? Chọn Nội tổng quát để được tư vấn.",
  },
  {
    title: "Chọn ngày và giờ",
    text: "Hệ thống chỉ hiện các khung giờ còn trống, mỗi lượt khám 30 phút.",
    tip: "Giờ đã có người đặt hoặc đã qua sẽ không hiện.",
  },
  {
    title: "Ghi lý do và xác nhận",
    text: "Mô tả ngắn triệu chứng rồi bấm đặt lịch.",
    tip: "Lịch mới ở trạng thái Chờ xác nhận, bạn vẫn sửa hoặc huỷ được.",
  },
];

/* CHỖ 5: Ý NGHĨA TRẠNG THÁI LỊCH HẸN */
const STATUSES = [
  {
    cls: "pending",
    name: "Chờ xác nhận",
    text: "Bạn vừa đặt. Vẫn có thể sửa hoặc huỷ.",
  },
  {
    cls: "confirmed",
    name: "Đã xác nhận",
    text: "Bác sĩ đã nhận lịch. Hãy đến đúng giờ.",
  },
  {
    cls: "completed",
    name: "Hoàn thành",
    text: "Buổi khám đã xong, xem kết quả trong lịch hẹn.",
  },
  {
    cls: "cancelled",
    name: "Đã huỷ",
    text: "Khung giờ được nhả cho người khác. Có thể xoá khỏi danh sách.",
  },
];

/* CHỖ 6: CHUẨN BỊ TRƯỚC KHI ĐI KHÁM */
const PREPARE = [
  "Giấy tờ tuỳ thân của bạn",
  "Đơn thuốc, kết quả xét nghiệm hoặc phim chụp cũ (nếu có)",
  "Danh sách thuốc đang dùng và tiền sử dị ứng",
  "Đến trước giờ hẹn khoảng 10 phút",
];

/* CHỖ 7: CÂU HỎI THƯỜNG GẶP */
const FAQ = [
  {
    q: "Tôi có cần tài khoản để đặt lịch không?",
    a: "Có. Bạn cần đăng ký tài khoản bệnh nhân (miễn phí) để theo dõi và quản lý các lịch hẹn của mình.",
  },
  {
    q: "Tôi có thể sửa lịch đã đặt không?",
    a: "Được, khi lịch còn ở trạng thái Chờ xác nhận. Vào Lịch hẹn của tôi để đổi lý do, ngày hoặc giờ khám. Lịch đã được xác nhận thì không sửa được.",
  },
  {
    q: "Làm sao để huỷ lịch?",
    a: "Vào Lịch hẹn của tôi, chọn lịch cần huỷ rồi bấm Huỷ lịch. Lịch đã hoàn thành thì không huỷ được. Sau khi huỷ, khung giờ được nhả cho người khác.",
  },
  {
    q: "Vì sao tôi không thấy giờ mình muốn?",
    a: "Giờ đó đã có người đặt, đã qua, hoặc nằm ngoài ca làm việc của bác sĩ. Hãy thử ngày khác hoặc bác sĩ khác.",
  },
  {
    q: "Một lượt khám kéo dài bao lâu?",
    a: "Mỗi khung giờ là 30 phút. Mặc định bác sĩ làm việc từ thứ 2 đến thứ 7, theo lịch làm việc đã khai báo.",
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
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
  id: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 11a2 2 0 1 0 0-.01M13 10h5M13 14h4",
  file: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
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

// Số chạy từ 0 lên giá trị thật khi cuộn tới
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!el || reduce || !("IntersectionObserver" in window)) {
      setN(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / 1100, 1);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

// Đường điện tâm đồ (ECG): nền phẳng, cứ một đoạn lại có một nhịp tim
const ECG_PATH = (() => {
  let d = "M0 60";
  for (let i = 0; i < 4; i++) {
    d +=
      " h200 l10 -8 l10 8 h40 l10 10 l12 -54 l12 64 l10 -20 h70 l14 -14 l20 14";
  }
  return d + " h300";
})();

// Nhịp tim chạy ngang: đường mờ làm nền, một vệt sáng chạy dọc theo đường đó
function Ecg() {
  return (
    <svg
      className="hm-ecg"
      viewBox="0 0 1932 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="hm-ecg-base" d={ECG_PATH} pathLength={1} />
      <path className="hm-ecg-run" d={ECG_PATH} pathLength={1} />
    </svg>
  );
}

// Tách chữ thành từng từ để mỗi từ hiện lên lần lượt
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="hm-w"
          style={{ "--i": from + i } as CSSProperties}
        >
          {w}
          {"\u00a0"}
        </span>
      ))}
    </>
  );
}

// Thẻ minh hoạ tự chạy: chọn giờ, bấm xác nhận, hiện "đã gửi" rồi lặp lại
const DEMO_SLOTS = ["08:30", "09:00", "09:30", "10:00"];
function BookingDemo() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setStep(3);
      return;
    }
    const t = setInterval(() => setStep((v) => (v + 1) % 4), 1500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className={`hm-demo step-${step}`} aria-hidden="true">
      <div className="hm-demo-top">
        <span>Minh hoạ đặt lịch</span>
        <i />
      </div>
      <div className="hm-demo-day">
        <Icon name="calendar" /> Chọn giờ khám
      </div>
      <div className="hm-demo-slots">
        {DEMO_SLOTS.map((t) => (
          <span
            key={t}
            className={t === "09:00" ? "pick" : t === "09:30" ? "busy" : ""}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="hm-demo-btn">
        {step >= 3 ? (
          <>
            <Icon name="check" /> Đã gửi lịch hẹn
          </>
        ) : (
          "Xác nhận đặt lịch"
        )}
      </div>
    </div>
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
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSpecialties().catch((err) => toast.error(getErrorMessage(err)));
    fetchDoctors().catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchSpecialties, fetchDoctors, toast]);

  // Hiệu ứng hiện dần khi cuộn tới; chạy lại khi dữ liệu API về để áp cho thẻ mới
  useEffect(() => {
    const els =
      rootRef.current?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [];
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [specialties.length, doctors.length]);

  // Thanh tiến độ cuộn trang và vầng sáng đi theo chuột trên thẻ
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1);
      root.style.setProperty("--progress", String(p));
    };
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(
        ".hm-card, .hm-short",
      );
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointermove", onMove);
    };
  }, []);

  // Ảnh hero nghiêng nhẹ theo con trỏ chuột
  const onTilt = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${x * 8}deg`);
    el.style.setProperty("--rx", `${-y * 8}deg`);
  };
  const onTiltEnd = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  const featuredSpecialties = specialties.slice(0, FEATURED_SPECIALTIES);
  const featuredDoctors = doctors.slice(0, FEATURED_DOCTORS);
  const delay = (i: number) => ({ "--d": `${i * 70}ms` }) as CSSProperties;

  return (
    <div className="hm" ref={rootRef}>
      <div className="hm-progress" aria-hidden="true" />
      {/* 1. Hero */}
      <section className="hm-hero">
        <span className="hm-blob hm-blob--1" aria-hidden="true" />
        <span className="hm-blob hm-blob--2" aria-hidden="true" />
        <span className="hm-float hm-float--1" aria-hidden="true" />
        <span className="hm-float hm-float--2" aria-hidden="true" />
        <span className="hm-float hm-float--3" aria-hidden="true" />
        <span className="hm-float hm-float--4" aria-hidden="true" />
        <span className="hm-float hm-float--5" aria-hidden="true" />
        <Ecg />
        <div className="hm-wrap hm-hero-grid">
          <div className="hm-hero-text">
            <span className="hm-badge">
              <i /> Đặt lịch khám trực tuyến
            </span>
            <h1>
              <Words text="Đặt lịch khám" />
              <em>
                <Words text="nhanh chóng" from={3} />
              </em>
              <br />
              <Words text="không phải chờ đợi" from={5} />
            </h1>
            <p className="hm-lead">
              Chọn bác sĩ, chọn khung giờ còn trống và nhận xác nhận ngay trên
              điện thoại. Không cần gọi điện, không cần xếp hàng.
            </p>
            <div className="hm-actions">
              <Link to="/patient" className="hm-btn hm-btn--accent hm-pulse">
                Đặt lịch ngay <Icon name="arrow" />
              </Link>
              <Link to="/bac-si" className="hm-btn hm-btn--glass">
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
          <div
            className="hm-hero-media"
            onMouseMove={onTilt}
            onMouseLeave={onTiltEnd}
          >
            <Photo
              src={HERO_IMAGE}
              alt="Bác sĩ đang tư vấn cho bệnh nhân"
              className="hm-hero-img"
            />
            <BookingDemo />
            <div className="hm-chip hm-chip--b">
              <Icon name="clock" /> Chọn giờ còn trống
            </div>
          </div>
        </div>
      </section>

      {/* 2. Lối tắt, đè lên mép hero */}

      <section className="hm-wrap hm-shortcuts" aria-label="Bạn muốn làm gì?">
        {SHORTCUTS.map((s, i) => (
          <Link
            key={s.title}
            to={s.to}
            className="hm-short"
            data-reveal
            style={delay(i)}
          >
            <span className="hm-ico">
              <Icon name={s.icon} />
            </span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
            <span className="hm-short-go">
              <Icon name="arrow" />
            </span>
          </Link>
        ))}
      </section>

      {/* 3. Số liệu thật */}
      <section className="hm-stats-band" aria-label="Điểm nổi bật" data-reveal>
        <div className="hm-wrap hm-stats">
          <div className="hm-stat">
            <strong>
              <CountUp value={doctors.length} />
            </strong>
            <span>Bác sĩ</span>
          </div>
          <div className="hm-stat">
            <strong>
              <CountUp value={specialties.length} />
            </strong>
            <span>Chuyên khoa</span>
          </div>
          <div className="hm-stat">
            <strong>
              <CountUp value={30} /> phút
            </strong>
            <span>Mỗi lượt khám</span>
          </div>
          <div className="hm-stat">
            <strong>24/7</strong>
            <span>Đặt lịch trực tuyến</span>
          </div>
        </div>
      </section>

      {/* Dải chữ chạy ngang */}
      <div className="hm-marquee" aria-hidden="true">
        <div className="hm-marquee-track">
          {[...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      {/* 4. Dịch vụ */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head" data-reveal>
            <span className="hm-eyebrow">Dịch vụ</span>
            <h2>Dịch vụ của chúng tôi</h2>
            <p>Đầy đủ các dịch vụ khám và chăm sóc sức khoẻ cho cả gia đình.</p>
          </div>
          <div className="hm-grid hm-grid--3">
            {SERVICES.map((s, i) => (
              <article
                key={s.title}
                className="hm-card hm-service"
                data-reveal
                style={delay(i)}
              >
                <div className="hm-service-media">
                  <Photo
                    src={s.image}
                    alt={s.title}
                    className="hm-service-img"
                  />
                </div>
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

      {/* 5. Chuyên khoa (API) */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap">
          <div className="hm-head" data-reveal>
            <span className="hm-eyebrow">Chuyên khoa</span>
            <h2>Chuyên khoa nổi bật</h2>
            <p>Chọn đúng chuyên khoa để được các bác sĩ phù hợp tư vấn.</p>
          </div>
          <div className="hm-grid hm-grid--3">
            {specialtiesLoading && featuredSpecialties.length === 0
              ? Array.from({ length: FEATURED_SPECIALTIES }, (_, i) => (
                  <div key={i} className="hm-skel" />
                ))
              : featuredSpecialties.map((s, i) => (
                  <Link
                    key={s._id}
                    to="/bac-si"
                    className="hm-card hm-specialty"
                    data-reveal
                    style={delay(i)}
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

      {/* 6. Hướng dẫn đặt lịch */}
      <section className="hm-section" id="huong-dan">
        <div className="hm-wrap">
          <div className="hm-head" data-reveal>
            <span className="hm-eyebrow">Hướng dẫn</span>
            <h2>Đặt lịch chỉ với 4 bước</h2>
            <p>Làm theo từng bước dưới đây, mất khoảng một phút.</p>
          </div>
          <ol className="hm-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal style={delay(i)}>
                <span className="hm-step-no">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <p className="hm-tip">
                  <b>Mẹo:</b> {s.tip}
                </p>
              </li>
            ))}
          </ol>
          <div className="hm-center" data-reveal>
            <Link to="/patient" className="hm-btn hm-btn--accent">
              Bắt đầu đặt lịch <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Trạng thái + chuẩn bị */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap hm-two">
          <div data-reveal>
            <span className="hm-eyebrow">Theo dõi lịch hẹn</span>
            <h2 className="hm-h2">Ý nghĩa các trạng thái</h2>
            <ul className="hm-status">
              {STATUSES.map((s) => (
                <li key={s.cls}>
                  <span className={`hm-pill hm-pill--${s.cls}`}>{s.name}</span>
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hm-card hm-prepare" data-reveal style={delay(2)}>
            <span className="hm-eyebrow hm-eyebrow--light">
              Trước khi đi khám
            </span>
            <h2 className="hm-h2 hm-h2--light">Bạn nên chuẩn bị</h2>
            <ul>
              {PREPARE.map((p) => (
                <li key={p}>
                  <Icon name="check" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Bác sĩ (API) */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head hm-head--row" data-reveal>
            <div>
              <span className="hm-eyebrow">Đội ngũ</span>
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
              : featuredDoctors.map((d, i) => (
                  <article
                    key={d._id}
                    className="hm-card hm-doctor"
                    data-reveal
                    style={delay(i)}
                  >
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

      {/* 9. Câu hỏi thường gặp */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap hm-faq-wrap">
          <div className="hm-head" data-reveal>
            <span className="hm-eyebrow">Hỗ trợ</span>
            <h2>Câu hỏi thường gặp</h2>
            <p>Bấm vào câu hỏi để xem câu trả lời.</p>
          </div>
          <div className="hm-faq" data-reveal>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <span className="hm-faq-ico">
                    <Icon name="plus" />
                  </span>
                </summary>
                <div className="hm-faq-a">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Kêu gọi hành động */}
      <section className="hm-cta-band">
        <div className="hm-wrap">
          <div className="hm-cta" data-reveal>
            <Ecg />
            <div>
              <h2>Sức khoẻ của bạn là ưu tiên của chúng tôi</h2>
              <p>
                Đặt lịch ngay hôm nay để được thăm khám đúng giờ, đúng bác sĩ.
                Cần giúp đỡ? Gọi {HOTLINE}.
              </p>
            </div>
            <Link to="/patient" className="hm-btn hm-btn--accent">
              Đặt lịch khám ngay
            </Link>
          </div>
          <p className="hm-login-hint">
            Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link> · Chưa có
            tài khoản? <Link to="/dang-ky">Đăng ký</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

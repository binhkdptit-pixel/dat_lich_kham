import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import type { Doctor, Specialty } from "../../types";
import "./gioi-thieu.css";

// Số hotline hiển thị ở trang; đồng bộ với thanh trên của website
const HOTLINE = "0900 000 000";
const HOTLINE_TEL = "0900000000";

const VALUES = [
  { title: "Tận tâm", text: "Hỏi kỹ triệu chứng và tiền sử trước khi kết luận. Người bệnh được nói hết điều mình lo lắng." },
  { title: "Minh bạch", text: "Giải thích tình trạng bệnh, phương án điều trị và chi phí dự kiến trước khi thực hiện." },
  { title: "Đúng giờ", text: "Đặt lịch trực tuyến với khung giờ rõ ràng. Hạn chế tối đa thời gian chờ đợi tại phòng khám." },
  { title: "Chuyên môn", text: "Bác sĩ được đào tạo đúng chuyên khoa, cập nhật phác đồ mới và sẵn sàng hội chẩn khi cần." },
];

const STEPS = [
  { title: "Đặt lịch", text: "Chọn chuyên khoa, bác sĩ và khung giờ còn trống trên website hoặc qua Zalo." },
  { title: "Đến và làm thủ tục", text: "Có mặt trước giờ hẹn 15 phút, mang giấy tờ tuỳ thân và thẻ BHYT nếu có." },
  { title: "Khám và tư vấn", text: "Bác sĩ thăm khám, giải thích kết quả và đưa ra hướng xử trí cụ thể." },
  { title: "Nhận kết quả", text: "Xem kết quả trong mục Lịch hẹn của tôi. Đặt lịch tái khám nếu bác sĩ dặn." },
];

const COMMITMENTS = [
  { title: "Bảo mật thông tin người bệnh", text: "Thông tin cá nhân và hồ sơ khám chỉ dùng cho việc chăm sóc bạn." },
  { title: "Thông báo rõ khi có thay đổi lịch", text: "Nếu lịch hẹn phải thay đổi, chúng tôi báo sớm qua điện thoại hoặc Zalo." },
  { title: "Hỗ trợ khi cần", text: "Bạn có thể gọi hotline hoặc nhắn Zalo trong giờ làm việc để được tư vấn." },
  { title: "Khám đúng nhu cầu", text: "Bác sĩ chỉ chỉ định xét nghiệm và thuốc khi thật sự cần thiết cho tình trạng của bạn." },
];

const FACILITIES = ["Phòng khám chính", "Phòng chờ", "Khu vực xét nghiệm", "Hành lang", "Phòng khám chuyên khoa"];

const ICONS = [
  <svg key="a" viewBox="0 0 24 24"><path d="M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4z" /></svg>,
  <svg key="b" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  <svg key="c" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  <svg key="d" viewBox="0 0 24 24"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6" /></svg>,
];

// Lấy 2 chữ cuối của tên làm chữ cái đại diện (bỏ danh xưng BS., ThS., TS.)
const initialsOf = (name: string) =>
  name
    .replace(/^(BS\.?|ThS\.?|TS\.?|PGS\.?|GS\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

// Khung ảnh: nếu chưa có file ảnh thì hiện khung giữ chỗ có nhãn
function Photo({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`gt-photo ${className}`}>
      {!failed && <img src={src} alt={label} onError={() => setFailed(true)} />}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function DoctorAvatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        className="gt-avatar gt-avatar-img"
        src={src}
        alt={`Ảnh bác sĩ ${name}`}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return <span className="gt-avatar" aria-hidden="true">{initialsOf(name) || "BS"}</span>;
}

export default function GioiThieuPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  useEffect(() => {
    api.get<Doctor[]>("/doctors").then((r) => setDoctors(r.data)).catch(() => {});
    api.get<Specialty[]>("/specialties").then((r) => setSpecialties(r.data)).catch(() => {});
  }, []);

  const stats = [
    { value: String(doctors.length), label: "Bác sĩ" },
    { value: String(specialties.length), label: "Chuyên khoa" },
    { value: "7 ngày", label: "Phục vụ trong tuần" },
    { value: "Online", label: "Đặt lịch trực tuyến" },
  ];

  return (
    <div className="gt-root">
      <section className="gt-hero">
        <div className="gt-container">
          <p className="gt-crumb">
            <Link to="/">Trang chủ</Link> / Giới thiệu
          </p>
          <span className="gt-tag gt-tag-light">Về phòng khám</span>
          <h1>Chăm sóc sức khoẻ tận tâm, đặt người bệnh ở trung tâm</h1>
          <p className="gt-lead">
            Khám đúng chuyên khoa, đúng giờ hẹn và được giải thích rõ ràng từng bước điều trị. Đó là cách chúng tôi làm
            việc mỗi ngày.
          </p>
        </div>
      </section>

      <div className="gt-container">
        <div className="gt-stats">
          {stats.map((s) => (
            <div className="gt-stat" key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <section className="gt-about">
          <div>
            <span className="gt-tag">Câu chuyện của chúng tôi</span>
            <h2>Một phòng khám đi cùng người bệnh từng bước</h2>
            <p>
              Phòng khám được xây dựng với mục tiêu đơn giản: mỗi người đến khám đều được lắng nghe, được tư vấn rõ ràng
              và không phải chờ đợi quá lâu. Đội ngũ bác sĩ làm việc theo chuyên khoa, phối hợp với nhau khi một người
              bệnh cần khám nhiều chuyên khoa.
            </p>
            <p>
              Chúng tôi tin rằng sức khoẻ là nền tảng của mọi kế hoạch sống. Vì vậy, bên cạnh khám và điều trị, chúng tôi
              chú trọng tư vấn phòng bệnh và theo dõi sau khám.
            </p>
          </div>
          <Photo
            src="/images/gioi-thieu/cau-chuyen.jpg"
            label="Ảnh minh họa: đội ngũ y tế phối hợp"
            className="gt-photo-tall"
          />
        </section>

        <section className="gt-values">
          {VALUES.map((v, i) => (
            <div className="gt-value" key={v.title}>
              <div className="gt-icon">{ICONS[i]}</div>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </section>
      </div>

      <section className="gt-band">
        <div className="gt-container">
          <div className="gt-head">
            <span className="gt-tag">Quy trình khám</span>
            <h2>Bốn bước đơn giản từ lúc đặt lịch đến khi nhận kết quả</h2>
            <p>Bạn có thể đặt lịch trên website, qua Zalo hoặc gọi hotline. Mỗi bước đều có hướng dẫn rõ ràng.</p>
          </div>
          <div className="gt-steps">
            {STEPS.map((s, i) => (
              <div className="gt-step" key={s.title}>
                <span className="gt-num">{i + 1}</span>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="gt-container">
        <section className="gt-section">
          <div className="gt-head">
            <span className="gt-tag">Cơ sở vật chất</span>
            <h2>Không gian thoáng, sạch và yên tĩnh</h2>
            <p>Phòng khám được bố trí để người bệnh di chuyển thuận tiện và có chỗ chờ thoải mái.</p>
          </div>
          <div className="gt-gallery">
            {FACILITIES.map((f, i) => (
              <Photo
                key={f}
                src={`/images/gioi-thieu/co-so-${i + 1}.jpg`}
                label={`Ảnh minh họa: ${f}`}
                className={i === 0 ? "gt-photo-wide" : ""}
              />
            ))}
          </div>
        </section>

        {doctors.length > 0 && (
          <section className="gt-section gt-section-band">
            <div className="gt-head">
              <span className="gt-tag">Đội ngũ</span>
              <h2>Bác sĩ của chúng tôi</h2>
              <p>Mỗi bác sĩ có hồ sơ riêng, bạn có thể xem chuyên khoa và kinh nghiệm trước khi đặt lịch.</p>
            </div>
            <div className="gt-team">
              {doctors.slice(0, 3).map((d) => (
                <Link to={`/bac-si/${d._id}`} className="gt-doc" key={d._id}>
                  <DoctorAvatar name={d.user?.name ?? "Bác sĩ"} src={d.avatarUrl} />
                  <b>{d.user?.name}</b>
                  <small>
                    {d.specialty?.name} · {d.experience} năm kinh nghiệm
                  </small>
                </Link>
              ))}
            </div>
            <p className="gt-more">
              <Link to="/bac-si">Xem toàn bộ đội ngũ →</Link>
            </p>
          </section>
        )}

        <section className="gt-section">
          <div className="gt-head">
            <span className="gt-tag">Cam kết</span>
            <h2>Điều chúng tôi luôn làm</h2>
          </div>
          <div className="gt-commit">
            {COMMITMENTS.map((c) => (
              <div className="gt-cm" key={c.title}>
                <b>{c.title}</b>
                <span>{c.text}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="gt-cta">
          <div>
            <h3>Sẵn sàng khám sức khoẻ?</h3>
            <p>Đặt lịch trong vài phút, chọn khung giờ còn trống và nhận xác nhận ngay.</p>
          </div>
          <div className="gt-cta-actions">
            <Link to="/patient" className="gt-btn">Đặt lịch khám</Link>
            <a href={`tel:${HOTLINE_TEL}`} className="gt-btn-line">Gọi {HOTLINE}</a>
          </div>
        </section>
      </div>
    </div>
  );
}

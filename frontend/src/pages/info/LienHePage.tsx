import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ADDRESS, EMAIL, EMERGENCY, HOTLINE, HOTLINE_TEL, WORK_HOURS } from "../../config/contact";
import { isValidPhone, PHONE_HINT } from "../../utils/phone";
import "./lien-he.css";

const DEPARTMENTS = ["Đặt lịch khám", "Hồ sơ bệnh án", "Hợp tác", "Góp ý", "Khác"];

// Nút chỉ đường mở Google Maps theo địa chỉ đã cấu hình
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

export default function LienHePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dept, setDept] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // Chưa có máy chủ nhận lời nhắn, nên biểu mẫu mở ứng dụng email với nội dung đã điền sẵn
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Vui lòng nhập họ và tên.");
    if (!isValidPhone(phone)) return setError(PHONE_HINT);
    if (!dept) return setError("Vui lòng chọn nội dung cần liên hệ.");
    if (message.trim().length < 10) return setError("Vui lòng mô tả ngắn, ít nhất 10 ký tự.");
    setError("");
    const subject = encodeURIComponent(`[Liên hệ] ${dept}`);
    const body = encodeURIComponent(
      `Họ và tên: ${name.trim()}\nSố điện thoại: ${phone.trim()}\nNội dung: ${dept}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const cards = [
    { icon: "☎", title: "Hotline", text: HOTLINE, href: `tel:${HOTLINE_TEL}`, sub: "Trong giờ làm việc" },
    { icon: "!", title: "Cấp cứu", text: `Gọi ${EMERGENCY}`, href: `tel:${EMERGENCY}`, sub: "Bất kể giờ nào" },
    { icon: "@", title: "Email", text: EMAIL, href: `mailto:${EMAIL}`, sub: "Phản hồi trong 1 ngày làm việc" },
    { icon: "✉", title: "Zalo", text: "Nhắn tin qua nút Chat Zalo", href: undefined, sub: "Góc dưới bên phải màn hình" },
  ];

  return (
    <div className="lh-root">
      <section className="lh-hero">
        <div className="lh-container">
          <p className="lh-crumb">
            <Link to="/">Trang chủ</Link> / Liên hệ
          </p>
          <h1>Liên hệ với chúng tôi</h1>
          <p className="lh-lead">Gọi hotline, nhắn Zalo hoặc gửi biểu mẫu bên dưới. Trường hợp cấp cứu, gọi 115 ngay.</p>
        </div>
      </section>

      <div className="lh-container">
        <div className="lh-cards">
          {cards.map((c) => (
            <div className="lh-card" key={c.title}>
              <div className="lh-ic" aria-hidden="true">{c.icon}</div>
              <b>{c.title}</b>
              {c.href ? <a href={c.href}>{c.text}</a> : <span className="lh-text">{c.text}</span>}
              <small>{c.sub}</small>
            </div>
          ))}
        </div>

        <div className="lh-cols">
          <div>
            <div className="lh-map">
              <span>Bản đồ: nhúng sau khi có địa chỉ thật</span>
            </div>
            <div className="lh-info">
              <h3>Địa chỉ và giờ làm việc</h3>
              <p>
                <b>Địa chỉ:</b> {ADDRESS}
              </p>
              {WORK_HOURS.map((row) => (
                <div className="lh-row" key={row.label}>
                  <span>{row.label}</span>
                  <b>{row.value}</b>
                </div>
              ))}
              <a className="lh-btn-line" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                Chỉ đường trên Google Maps
              </a>
            </div>
          </div>

          <aside className="lh-form">
            <h3>Gửi lời nhắn</h3>
            {error && <p className="lh-err">{error}</p>}
            {sent && (
              <p className="lh-ok">
                Ứng dụng email của bạn sẽ mở với nội dung đã điền sẵn. Nếu không mở được, vui lòng gọi hotline{" "}
                <b>{HOTLINE}</b>.
              </p>
            )}
            <form onSubmit={onSubmit} noValidate>
              <label htmlFor="lh-name">Họ và tên</label>
              <input id="lh-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />

              <label htmlFor="lh-phone">Số điện thoại</label>
              <input
                id="lh-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={20}
                placeholder="0901234567"
              />

              <label htmlFor="lh-dept">Bạn cần liên hệ về việc gì?</label>
              <select id="lh-dept" value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="">Chọn nội dung</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <label htmlFor="lh-msg">Nội dung</label>
              <textarea
                id="lh-msg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1000}
                placeholder="Mô tả ngắn để chúng tôi hỗ trợ đúng bộ phận"
              />

              <button type="submit" className="lh-btn">
                Gửi lời nhắn
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
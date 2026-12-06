import { FormEvent, useMemo, useState } from "react";
import { isValidPhone, PHONE_HINT } from "../../utils/phone";
import "./ho-tro.css";

// Thông tin liên hệ hiển thị ở trang. Thay bằng thông tin thật của phòng khám trước khi công bố.
const HOTLINE = "0900 000 000";
const HOTLINE_TEL = "0900000000";
const EMAIL = "lienhe@example.com";
const ADDRESS = "Địa chỉ phòng khám";
const WORK_HOURS = "Cập nhật giờ làm việc thực tế";

type Topic = { id: string; title: string; text: string; icon: string };

const TOPICS: Topic[] = [
  { id: "dat-lich", title: "Đặt lịch khám", text: "Chọn bác sĩ, ngày và khung giờ còn trống. Cần có tài khoản.", icon: "+" },
  { id: "doi-huy", title: "Đổi hoặc huỷ lịch", text: "Thực hiện trong mục Lịch hẹn của tôi, trước giờ khám.", icon: "↻" },
  { id: "tai-khoan", title: "Tài khoản & hồ sơ", text: "Đăng ký, cập nhật thông tin và đổi mật khẩu.", icon: "◉" },
  { id: "chuan-bi", title: "Chuẩn bị khi đi khám", text: "Giấy tờ cần mang, thời gian có mặt và các lưu ý trước khám.", icon: "✓" },
];

const FAQS = [
  {
    q: "Tôi có cần tài khoản để đặt lịch không?",
    a: "Có. Đăng ký một lần để theo dõi lịch hẹn và nhận thông báo khi lịch thay đổi.",
    topic: "dat-lich",
  },
  {
    q: "Làm sao để huỷ hoặc đổi lịch?",
    a: "Vào mục Lịch hẹn của tôi và chọn lịch cần thay đổi. Nếu cần đổi giờ, bạn có thể huỷ lịch cũ và đặt lịch mới.",
    topic: "doi-huy",
  },
  {
    q: "Trạng thái lịch hẹn có ý nghĩa gì?",
    a: "Chờ xác nhận: phòng khám đã nhận yêu cầu. Đã xác nhận: lịch đã được giữ. Đã hoàn thành: bạn đã khám xong. Đã huỷ: lịch không còn hiệu lực.",
    topic: "dat-lich",
  },
  {
    q: "Quên mật khẩu thì làm thế nào?",
    a: "Gọi hotline hoặc nhắn Zalo để được hỗ trợ đặt lại mật khẩu.",
    topic: "tai-khoan",
  },
  {
    q: "Tôi cần mang theo gì khi đi khám?",
    a: "Giấy tờ tuỳ thân, thẻ BHYT nếu có, thuốc đang dùng và kết quả khám cũ. Nên có mặt trước giờ hẹn 15 phút.",
    topic: "chuan-bi",
  },
  {
    q: "Tôi xem kết quả khám ở đâu?",
    a: "Kết quả được ghi trong mục Lịch hẹn của tôi sau khi bác sĩ hoàn thành lịch khám.",
    topic: "khac",
  },
  {
    q: "Phòng khám làm việc vào những giờ nào?",
    a: `${WORK_HOURS}. Bạn cũng có thể gọi hotline để được hỗ trợ.`,
    topic: "khac",
  },
];

const CHIPS = [
  { id: "all", title: "Tất cả" },
  ...TOPICS.map((t) => ({ id: t.id, title: t.title })),
  { id: "khac", title: "Khác" },
];

export default function HoTroPage() {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("all");
  const [openQ, setOpenQ] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const keyword = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      FAQS.filter(
        (f) =>
          (topic === "all" || f.topic === topic) &&
          (!keyword || `${f.q} ${f.a}`.toLowerCase().includes(keyword))
      ),
    [topic, keyword]
  );

  // Bấm chủ đề: lọc câu hỏi và cuộn tới khu vực câu hỏi
  const pickTopic = (id: string) => {
    setTopic(id);
    setOpenQ(null);
    setTimeout(() => {
      document.getElementById("ht-faq")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  // Chưa có máy chủ nhận yêu cầu, nên biểu mẫu mở ứng dụng email với nội dung đã điền sẵn
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Vui lòng nhập họ và tên.");
    if (!isValidPhone(phone)) return setError(PHONE_HINT);
    if (need.trim().length < 10) return setError("Vui lòng mô tả nhu cầu, ít nhất 10 ký tự.");
    setError("");
    const subject = encodeURIComponent("[Hỗ trợ khách hàng] Yêu cầu từ website");
    const body = encodeURIComponent(
      `Họ và tên: ${name.trim()}\nSố điện thoại: ${phone.trim()}\nNội dung cần hỗ trợ:\n${need.trim()}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="ht-root">
      <section className="ht-hero">
        <div className="ht-container">
          <h1>Chúng tôi có thể giúp gì cho bạn?</h1>
          <div className="ht-search">
            <label>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span className="ht-sr">Tìm câu hỏi</span>
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setOpenQ(null);
                }}
                placeholder="Nhập câu hỏi, ví dụ: đổi lịch, quên mật khẩu"
              />
            </label>
          </div>
        </div>
      </section>

      <div className="ht-container">
        <div className="ht-topics">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`ht-topic${topic === t.id ? " on" : ""}`}
              aria-pressed={topic === t.id}
              onClick={() => pickTopic(t.id)}
            >
              <div className="ht-ic" aria-hidden="true">{t.icon}</div>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </button>
          ))}
        </div>

        <div className="ht-cols">
          <section id="ht-faq">
            <h2>Câu hỏi thường gặp</h2>
            <div className="ht-chips" role="tablist" aria-label="Lọc theo chủ đề">
              {CHIPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={topic === c.id}
                  className={topic === c.id ? "on" : ""}
                  onClick={() => {
                    setTopic(c.id);
                    setOpenQ(null);
                  }}
                >
                  {c.title}
                </button>
              ))}
            </div>

            {shown.length === 0 ? (
              <div className="ht-empty">
                Không tìm thấy câu hỏi phù hợp. Bạn có thể gọi hotline <b>{HOTLINE}</b> hoặc nhắn Zalo để được hỗ trợ.
              </div>
            ) : (
              <div className="ht-faq">
                {shown.map((f) => {
                  const open = openQ === f.q;
                  return (
                    <div className="ht-q" key={f.q}>
                      <button type="button" aria-expanded={open} onClick={() => setOpenQ(open ? null : f.q)}>
                        <span>{f.q}</span>
                        <span aria-hidden="true">{open ? "−" : "+"}</span>
                      </button>
                      {open && <p>{f.a}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="ht-side">
            <div className="ht-card">
              <h3>Liên hệ trực tiếp</h3>
              <div className="ht-chan">
                <div>
                  <b>Hotline</b>
                  <a href={`tel:${HOTLINE_TEL}`}>{HOTLINE}</a>
                </div>
                <div>
                  <b>Email</b>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </div>
                <div>
                  <b>Địa chỉ</b>
                  {ADDRESS}
                </div>
                <div>
                  <b>Giờ làm việc</b>
                  {WORK_HOURS}
                </div>
              </div>
              <p className="ht-note">Muốn nhắn Zalo, bấm nút Chat Zalo ở góc dưới bên phải màn hình.</p>
            </div>

            <form className="ht-card ht-form" onSubmit={onSubmit} noValidate>
              <h3>Gửi yêu cầu hỗ trợ</h3>
              {error && <p className="ht-err">{error}</p>}
              {sent && (
                <p className="ht-ok">
                  Ứng dụng email của bạn sẽ mở với nội dung đã điền sẵn. Nếu không mở được, vui lòng gọi hotline{" "}
                  <b>{HOTLINE}</b>.
                </p>
              )}
              <label htmlFor="ht-name">Họ và tên</label>
              <input id="ht-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
              <label htmlFor="ht-phone">Số điện thoại</label>
              <input
                id="ht-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={20}
                placeholder="0901234567"
              />
              <label htmlFor="ht-need">Bạn cần hỗ trợ việc gì?</label>
              <textarea id="ht-need" value={need} onChange={(e) => setNeed(e.target.value)} maxLength={1000} />
              <button type="submit" className="ht-btn">Gửi yêu cầu hỗ trợ</button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
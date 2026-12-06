import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import type { Specialty } from "../../types";
import "./hoi-dap.css";

// Thông tin liên hệ; thay bằng thông tin thật của bệnh viện trước khi công bố
const HOTLINE = "0900 000 000";
const EMAIL = "lienhe@dab.example.com";

// Đặt thành false trước khi công bố: các câu hỏi mẫu dưới đây chưa do bác sĩ trả lời
const SHOW_SAMPLE = true;

type QA = { id: string; topic: string; question: string; answer: string; doctor: string; date: string };

// Nội dung mẫu để xem bố cục. Thay bằng câu hỏi đã được bác sĩ trả lời khi đưa vào vận hành.
const SAMPLE_QA: QA[] = [
  {
    id: "q1",
    topic: "Hô hấp",
    question: "Ho kéo dài hơn 2 tuần có cần đi khám không?",
    answer:
      "Ho kéo dài trên 2 đến 3 tuần thường nên được khám để xác định nguyên nhân. Bạn nên đi khám sớm hơn nếu có khó thở, ho ra máu hoặc sốt cao kéo dài.",
    doctor: "Bác sĩ chuyên khoa Nội khoa",
    date: "2026-11-28",
  },
  {
    id: "q2",
    topic: "Nhi khoa",
    question: "Con 3 tuổi sốt cao, cần theo dõi những gì?",
    answer:
      "Theo dõi nhiệt độ, cho trẻ uống đủ nước và nghỉ ngơi. Đưa trẻ đi cấp cứu ngay nếu trẻ co giật, khó thở, lừ đừ hoặc không uống được. Không tự ý dùng kháng sinh.",
    doctor: "Bác sĩ chuyên khoa Nhi",
    date: "2026-11-25",
  },
  {
    id: "q3",
    topic: "Tim mạch",
    question: "Đo huyết áp ở nhà cao, có cần uống thuốc ngay không?",
    answer:
      "Không có câu trả lời chung cho mọi người. Bạn nên đo lại đúng cách nhiều lần, ghi nhật ký và đi khám để bác sĩ đánh giá nguy cơ tim mạch trước khi quyết định điều trị.",
    doctor: "Bác sĩ chuyên khoa Tim mạch",
    date: "2026-11-20",
  },
];

const TOPICS = ["Tất cả", "Hô hấp", "Nhi khoa", "Tim mạch"];

// Đổi yyyy-mm-dd thành dd/mm/yyyy, không phụ thuộc múi giờ của trình duyệt
const fmt = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
};

export default function HoiDapPage() {
  const [topic, setTopic] = useState("Tất cả");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [question, setQuestion] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api
      .get<Specialty[]>("/specialties")
      .then((r) => setSpecialties(r.data.map((s) => s.name)))
      .catch(() => setSpecialties([]));
  }, []);

  const options = specialties.length > 0 ? specialties : TOPICS.slice(1);

  const shown = useMemo(
    () => (SHOW_SAMPLE ? SAMPLE_QA.filter((q) => topic === "Tất cả" || q.topic === topic) : []),
    [topic]
  );

  // Chưa có máy chủ nhận câu hỏi, nên biểu mẫu mở ứng dụng email với nội dung đã điền sẵn
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!specialty) return setError("Vui lòng chọn chuyên khoa.");
    if (question.trim().length < 20) return setError("Câu hỏi cần ít nhất 20 ký tự.");
    if (!agree) return setError("Vui lòng đồng ý để câu hỏi và câu trả lời được đăng công khai.");
    setError("");
    const subject = encodeURIComponent("[Hỏi đáp chuyên gia] Câu hỏi mới");
    const body = encodeURIComponent(
      `Chuyên khoa: ${specialty}\nHọ và tên: ${name.trim() || "Ẩn danh"}\nCâu hỏi:\n${question.trim()}\nĐồng ý đăng công khai: có`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="hq-root">
      <section className="hq-hero">
        <div className="hq-container">
          <p className="hq-crumb">
            <Link to="/">Trang chủ</Link> / Hỏi đáp chuyên gia
          </p>
          <h1>Hỏi đáp chuyên gia</h1>
          <p className="hq-lead">
            Gửi câu hỏi về triệu chứng hoặc sức khoẻ và nhận trả lời từ bác sĩ của bệnh viện. Thông tin cá nhân được
            giữ kín.
          </p>
        </div>
      </section>

      <div className="hq-container">
        <div className="hq-warn">
          <b>Lưu ý:</b> Câu trả lời mang tính tham khảo, không thay thế việc thăm khám trực tiếp. Khi có dấu hiệu cấp
          cứu như khó thở, đau ngực, co giật, hãy gọi <b>115</b> ngay.
        </div>

        <div className="hq-cols">
          <section>
            <div className="hq-chips" role="tablist" aria-label="Lọc theo chuyên khoa">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={topic === t}
                  className={topic === t ? "on" : ""}
                  onClick={() => setTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            {SHOW_SAMPLE && <p className="hq-sample">Đây là nội dung mẫu để xem bố cục, chưa phải câu trả lời thật.</p>}

            {shown.length === 0 ? (
              <div className="hq-empty">
                Chưa có câu hỏi đã được trả lời trong chuyên khoa này. Bạn có thể gửi câu hỏi bên cạnh.
              </div>
            ) : (
              shown.map((q) => (
                <article className="hq-item" key={q.id}>
                  <span className="hq-tag">{q.topic}</span>
                  <h3>{q.question}</h3>
                  <div className="hq-doc">
                    <span className="hq-av" aria-hidden="true">BS</span>
                    {q.doctor} · Trả lời ngày {fmt(q.date)}
                  </div>
                  <div className="hq-ans">
                    <p>{q.answer}</p>
                  </div>
                </article>
              ))
            )}
          </section>

          <aside className="hq-card">
            <h3>Gửi câu hỏi cho bác sĩ</h3>
            {error && <p className="hq-err">{error}</p>}
            {sent && (
              <p className="hq-ok">
                Ứng dụng email của bạn sẽ mở với nội dung đã điền sẵn. Nếu không mở được, vui lòng gọi hotline{" "}
                <b>{HOTLINE}</b>.
              </p>
            )}
            <form onSubmit={onSubmit} noValidate>
              <label htmlFor="hq-name">Họ và tên (có thể để trống để ẩn danh)</label>
              <input id="hq-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />

              <label htmlFor="hq-specialty">Chuyên khoa</label>
              <select id="hq-specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">Chọn chuyên khoa</option>
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>

              <label htmlFor="hq-question">Câu hỏi của bạn (ít nhất 20 ký tự)</label>
              <textarea
                id="hq-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={1000}
                placeholder="Mô tả triệu chứng, thời gian xuất hiện và các thuốc đang dùng"
              />
              <p className="hq-hint">Không ghi số điện thoại hoặc số giấy tờ tuỳ thân trong câu hỏi.</p>

              <label className="hq-check">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>Tôi đồng ý để câu hỏi và câu trả lời được đăng công khai, không kèm thông tin cá nhân.</span>
              </label>

              <button type="submit" className="hq-btn">
                Gửi câu hỏi
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
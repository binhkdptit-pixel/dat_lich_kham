import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./cam-nang.css";

// Bài viết cẩm nang. Nội dung cần bác sĩ duyệt trước khi công bố.
type Article = {
  id: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  points: string[];
  image: string;
};

const FEATURED: Article = {
  id: "do-huyet-ap",
  category: "Tim mạch",
  title: "Đo huyết áp tại nhà đúng cách",
  summary:
    "Cách chuẩn bị, tư thế ngồi và thời điểm đo để kết quả phản ánh đúng tình trạng huyết áp. Những lưu ý khi ghi chép kết quả để mang đi khám.",
  readTime: "5 phút đọc",
  points: [
    "Nghỉ ít nhất 5 phút trước khi đo, ngồi thẳng lưng, tay đặt ngang tim.",
    "Đo vào cùng một thời điểm mỗi ngày và ghi lại kết quả đều đặn.",
    "Mang nhật ký đo huyết áp khi đi khám để bác sĩ đánh giá.",
  ],
  image: "/images/cam-nang/do-huyet-ap.jpg",
};

const ARTICLES: Article[] = [
  {
    id: "tieu-hoa",
    category: "Tiêu hoá",
    title: "Đau bụng kéo dài: khi nào nên đi khám?",
    summary: "Những dấu hiệu cho thấy cần thăm khám sớm thay vì tự theo dõi tại nhà.",
    readTime: "4 phút đọc",
    points: [
      "Đau bụng kéo dài nhiều ngày, hoặc kèm sụt cân, nôn ra máu, phân đen, cần được khám sớm.",
      "Không tự ý dùng thuốc giảm đau khi chưa rõ nguyên nhân.",
      "Ghi lại vị trí đau, thời gian và yếu tố làm đau tăng hoặc giảm để trao đổi với bác sĩ.",
    ],
    image: "/images/cam-nang/dau-bung.jpg",
  },
  {
    id: "ho-keo-dai",
    category: "Hô hấp",
    title: "Ho kéo dài hơn 2 tuần cần lưu ý gì?",
    summary: "Nguyên nhân thường gặp và thời điểm nên được bác sĩ kiểm tra.",
    readTime: "5 phút đọc",
    points: [
      "Ho kéo dài trên 2 đến 3 tuần thường được khuyến nghị đi khám để kiểm tra.",
      "Cần đi khám ngay nếu khó thở, ho ra máu hoặc sốt cao kéo dài.",
      "Ghi lại tính chất ho (khan hay có đờm) để bác sĩ dễ chẩn đoán.",
    ],
    image: "/images/cam-nang/ho.jpg",
  },
  {
    id: "dinh-duong-dtd",
    category: "Dinh dưỡng",
    title: "Nguyên tắc ăn uống cơ bản cho người đái tháo đường",
    summary: "Gợi ý chung về cân đối bữa ăn, theo dõi đường huyết và trao đổi với bác sĩ.",
    readTime: "6 phút đọc",
    points: [
      "Chia bữa đều trong ngày, ưu tiên rau xanh và thực phẩm giàu chất xơ.",
      "Hạn chế đồ uống có đường và thực phẩm chế biến sẵn.",
      "Chế độ ăn cụ thể nên được bác sĩ hoặc chuyên viên dinh dưỡng điều chỉnh theo từng người.",
    ],
    image: "/images/cam-nang/dinh-duong.jpg",
  },
  {
    id: "ngu-tim-mach",
    category: "Phòng bệnh",
    title: "Ngủ đủ giấc và sức khoẻ tim mạch",
    summary: "Vì sao giấc ngủ ảnh hưởng đến huyết áp và cách cải thiện thói quen ngủ.",
    readTime: "4 phút đọc",
    points: [
      "Thiếu ngủ kéo dài có thể ảnh hưởng đến huyết áp và cân nặng.",
      "Giữ giờ đi ngủ và thức dậy đều đặn, hạn chế dùng màn hình trước khi ngủ.",
      "Nếu ngáy to hoặc ngưng thở khi ngủ, nên trao đổi với bác sĩ.",
    ],
    image: "/images/cam-nang/ngu.jpg",
  },
  {
    id: "dot-quy",
    category: "Tim mạch",
    title: "Dấu hiệu cảnh báo đột quỵ cần biết",
    summary: "Nhận biết sớm các dấu hiệu thường gặp để gọi cấp cứu kịp thời.",
    readTime: "3 phút đọc",
    points: [
      "Nhớ các dấu hiệu F-A-S-T: mặt méo lệch, tay yếu, nói khó. Khi có dấu hiệu, gọi cấp cứu ngay.",
      "Ghi nhận thời điểm xuất hiện triệu chứng để bác sĩ đánh giá kịp thời.",
      "Không chờ triệu chứng tự hết. Khi nghi ngờ, gọi 115.",
    ],
    image: "/images/cam-nang/dot-quy.jpg",
  },
  {
    id: "cang-thang",
    category: "Sức khoẻ tinh thần",
    title: "Căng thẳng kéo dài và cách nhận biết",
    summary: "Những biểu hiện thường gặp và cách giảm căng thẳng trong sinh hoạt hằng ngày.",
    readTime: "5 phút đọc",
    points: [
      "Mất ngủ, dễ cáu gắt, khó tập trung kéo dài có thể là dấu hiệu của căng thẳng.",
      "Duy trì vận động nhẹ, nghỉ ngơi đầy đủ và chia sẻ với người thân.",
      "Nếu ảnh hưởng đến sinh hoạt kéo dài, nên đi khám để được tư vấn.",
    ],
    image: "/images/cam-nang/cang-thang.jpg",
  },
];

const CATEGORIES = ["Tất cả", "Tim mạch", "Tiêu hoá", "Hô hấp", "Dinh dưỡng", "Phòng bệnh", "Sức khoẻ tinh thần"];
const POPULAR_IDS = ["dot-quy", "cang-thang", "tieu-hoa"];

// Khung ảnh: nếu chưa có file ảnh thì hiện khung giữ chỗ có nhãn
function Photo({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="cn-photo">
      {!failed && <img src={src} alt={label} onError={() => setFailed(true)} />}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

// Các điểm chính của bài viết, hiện khi bấm "Đọc tiếp"
function Notes({ points }: { points: string[] }) {
  return (
    <div className="cn-notes">
      <b>Điểm chính</b>
      <ul>
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

export default function CamNangPage() {
  const [group, setGroup] = useState("Tất cả");
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(
    () => ARTICLES.filter((a) => group === "Tất cả" || a.category === group),
    [group]
  );
  const popular = POPULAR_IDS.map((id) => ARTICLES.find((a) => a.id === id)).filter(Boolean) as Article[];

  // Bấm bài trong "Đọc nhiều nhất": bỏ lọc, mở bài và cuộn tới bài đó
  const openPopular = (id: string) => {
    setGroup("Tất cả");
    setOpenId(id);
    setTimeout(() => {
      document.getElementById(`art-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  return (
    <div className="cn-root">
      <section className="cn-hero">
        <div className="cn-container">
          <p className="cn-crumb">
            <Link to="/">Trang chủ</Link> / Cẩm nang sức khoẻ
          </p>
          <h1>Cẩm nang sức khoẻ</h1>
          <p className="cn-lead">
            Kiến thức chăm sóc sức khoẻ do bác sĩ của phòng khám biên soạn, dễ đọc và có thể áp dụng ngay.
          </p>
        </div>
      </section>

      <div className="cn-container">
        <article className="cn-feat">
          <Photo src={FEATURED.image} label={`Ảnh minh họa: ${FEATURED.title}`} />
          <div className="cn-feat-body">
            <span className="cn-tag">Nổi bật · {FEATURED.category}</span>
            <h2>{FEATURED.title}</h2>
            <p>{FEATURED.summary}</p>
            <span className="cn-meta">{FEATURED.readTime}</span>
            <div>
              <button
                type="button"
                className="cn-btn"
                aria-expanded={openId === FEATURED.id}
                onClick={() => setOpenId(openId === FEATURED.id ? null : FEATURED.id)}
              >
                {openId === FEATURED.id ? "Thu gọn" : "Đọc bài viết"}
              </button>
            </div>
          </div>
        </article>
        {openId === FEATURED.id && <Notes points={FEATURED.points} />}

        <div className="cn-chips" role="tablist" aria-label="Lọc theo chủ đề">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={group === c}
              className={group === c ? "on" : ""}
              onClick={() => setGroup(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="cn-cols">
          <div>
            {list.length === 0 ? (
              <p className="cn-empty">Chưa có bài viết trong chủ đề này.</p>
            ) : (
              <div className="cn-grid">
                {list.map((a) => {
                  const open = openId === a.id;
                  return (
                    <article className="cn-art" id={`art-${a.id}`} key={a.id}>
                      <Photo src={a.image} label={`Ảnh minh họa: ${a.title}`} />
                      <div className="cn-art-body">
                        <span className="cn-tag">{a.category}</span>
                        <h3>{a.title}</h3>
                        <p>{a.summary}</p>
                        <div className="cn-art-foot">
                          <small>{a.readTime}</small>
                          <button
                            type="button"
                            className="cn-btn-line"
                            aria-expanded={open}
                            onClick={() => setOpenId(open ? null : a.id)}
                          >
                            {open ? "Thu gọn" : "Đọc tiếp"}
                          </button>
                        </div>
                        {open && <Notes points={a.points} />}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="cn-side">
            <div className="cn-box">
              <h4>Đọc nhiều nhất</h4>
              {popular.map((a, i) => (
                <button key={a.id} type="button" className="cn-rank" onClick={() => openPopular(a.id)}>
                  <b>{i + 1}</b>
                  <span>{a.title}</span>
                </button>
              ))}
            </div>
            <div className="cn-box">
              <h4>Chủ đề</h4>
              <p>{CATEGORIES.slice(1).join(" · ")}</p>
            </div>
            <div className="cn-disc">
              Nội dung mang tính tham khảo, không thay thế chẩn đoán và chỉ định của bác sĩ. Nếu có triệu chứng bất
              thường, hãy <Link to="/patient">đặt lịch khám</Link>.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

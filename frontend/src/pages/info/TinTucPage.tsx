import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./tin-tuc.css";

// Tin y tế lấy từ báo chí và thông báo của Bộ Y tế, WHO (đối chiếu ngày 6/12/2026).
// Viết lại bằng lời của bệnh viện. Mỗi tin phải có ngày đăng và nguồn. Thêm tin mới vào danh sách NEWS.
type News = {
  id: string;
  category: string;
  title: string;
  summary: string;
  date: string; // yyyy-mm-dd
  source: string;
  url: string;
  note?: string;
};

const NEWS: News[] = [
  {
    id: "mpox",
    category: "Dịch bệnh",
    title: "Bộ Y tế khuyến cáo phòng đậu mùa khỉ khi ghi nhận rải rác ca mắc trong năm 2026",
    summary:
      "Từ đầu năm 2026 đến nay, Việt Nam ghi nhận rải rác các trường hợp mắc và nghi mắc đậu mùa khỉ (Mpox). Bộ Y tế khuyến cáo người dân chủ động phòng bệnh.",
    date: "2026-12-02",
    source: "Báo điện tử tổng hợp",
    url: "https://baomoi.com/bo-y-te-khuyen-cao-phong-benh-dau-mua-khi-c56655728.epi",
  },
  {
    id: "pj21",
    category: "Phòng bệnh",
    title: "WHO theo dõi biến thể PJ.2.1, Bộ Y tế khuyến cáo chủ động phòng Covid-19",
    summary:
      "Ngày 19/11/2026, WHO công bố báo cáo đánh giá nguy cơ ban đầu đối với biến thể PJ.2.1. Bộ Y tế khuyến cáo người dân chủ động phòng, chống Covid-19.",
    date: "2026-11-27",
    source: "Báo Đại Biểu Nhân Dân",
    url: "https://daibieunhandan.vn/print/10445054.html",
  },
  {
    id: "cum",
    category: "Phòng bệnh",
    title: "Ca cúm mùa tăng, nhóm nguy cơ cần chủ động phòng bệnh",
    summary:
      "Bộ Y tế khuyến cáo người dân chủ động phòng bệnh, đặc biệt lưu ý nhóm có nguy cơ diễn biến nặng như trẻ nhỏ, người cao tuổi, phụ nữ mang thai và người mắc bệnh nền.",
    date: "2026-10-06",
    source: "lsvn.vn",
    url: "https://lsvn.vn/bo-y-te-khuyen-cao-phong-benh-cum-mua-a180136.html",
  },
  {
    id: "hanta",
    category: "Dịch bệnh",
    title: "Ổ dịch hantavirus liên quan tàu du lịch đã được kiểm soát",
    summary:
      "Theo bản tin WHO ngày 2/7/2026, ổ dịch virus Hanta liên quan tàu du lịch đã được kiểm soát và không còn là nguy cơ y tế công cộng.",
    date: "2026-07-02",
    source: "Thông tin từ Bộ Y tế, theo bản tin WHO",
    url: "https://afamily.vn/bo-y-te-thong-tin-moi-nhat-ve-benh-do-virus-hanta-236260704210443695.chn",
  },
  {
    id: "adeno",
    category: "Sức khoẻ cộng đồng",
    title: "Ca mắc virus Adeno tăng, chủ yếu ở trẻ em",
    summary: "Bộ Y tế khuyến cáo theo dõi triệu chứng và đưa trẻ đi khám sớm khi có dấu hiệu nặng.",
    date: "2026-07-22",
    source: "anninhthudo.vn",
    url: "https://anninhthudo.vn/ca-mac-virus-adeno-gia-tang-bo-y-te-khuyen-cao-nguoi-dan-chu-dong-phong-benh-post660465.antd",
    note: "Tin cũ hơn, nên kiểm tra lại trước khi đọc.",
  },
];

const CATEGORIES = ["Tất cả", "Phòng bệnh", "Dịch bệnh", "Sức khoẻ cộng đồng"];

const COMMUNITY_TIPS = [
  "Rửa tay thường xuyên bằng xà phòng hoặc dung dịch sát khuẩn.",
  "Đeo khẩu trang đúng cách ở cơ sở y tế, phương tiện công cộng và nơi đông người.",
  "Tiêm chủng đầy đủ theo lịch của Bộ Y tế.",
  "Đi khám sớm khi có dấu hiệu bất thường kéo dài.",
];

// Đổi yyyy-mm-dd thành dd/mm/yyyy, không phụ thuộc múi giờ của trình duyệt
const fmt = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
};

const SORTED = [...NEWS].sort((a, b) => b.date.localeCompare(a.date));
const LATEST = SORTED[0];

// Khung ảnh: nếu chưa có file ảnh thì hiện khung giữ chỗ có nhãn
function Photo({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`tt-photo ${className}`}>
      {!failed && <img src={src} alt={label} onError={() => setFailed(true)} />}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function Meta({ n }: { n: News }) {
  return (
    <div className="tt-meta">
      {fmt(n.date)} · Nguồn: {n.source}
    </div>
  );
}

export default function TinTucPage() {
  const [cat, setCat] = useState("Tất cả");

  const showFeatured = cat === "Tất cả" || LATEST.category === cat;
  const rest = useMemo(
    () => SORTED.filter((n) => n.id !== LATEST.id && (cat === "Tất cả" || n.category === cat)),
    [cat]
  );

  return (
    <div className="tt-root">
      <section className="tt-hero">
        <div className="tt-container">
          <p className="tt-crumb">
            <Link to="/">Trang chủ</Link> / Tin tức
          </p>
          <h1>Tin tức y tế</h1>
          <p className="tt-lead">
            Cập nhật các thông báo và khuyến cáo y tế mới nhất. Nguồn tin và ngày đăng được ghi rõ ở từng bài.
          </p>
        </div>
      </section>

      <div className="tt-container">
        <div className="tt-chips" role="tablist" aria-label="Lọc theo chủ đề">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={cat === c ? "on" : ""}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {showFeatured && (
          <article className="tt-feat">
            <Photo src={`/images/tin-tuc/${LATEST.id}.jpg`} label="Ảnh minh hoạ" />
            <div className="tt-feat-body">
              <span className="tt-tag">Mới nhất · {LATEST.category}</span>
              <h2>{LATEST.title}</h2>
              <p>{LATEST.summary}</p>
              <Meta n={LATEST} />
              <div>
                <a className="tt-btn" href={LATEST.url} target="_blank" rel="noopener noreferrer">
                  Đọc nguồn gốc
                </a>
              </div>
            </div>
          </article>
        )}

        <div className="tt-cols">
          <div>
            {rest.length === 0 ? (
              <p className="tt-empty">Chưa có tin trong chủ đề này.</p>
            ) : (
              <div className="tt-grid">
                {rest.map((n) => (
                  <article className="tt-card" key={n.id}>
                    <Photo src={`/images/tin-tuc/${n.id}.jpg`} label="Ảnh minh hoạ" />
                    <div className="tt-card-body">
                      <span className="tt-tag">{n.category}</span>
                      <h3>{n.title}</h3>
                      <p>{n.summary}</p>
                      {n.note && <p className="tt-warn">{n.note}</p>}
                      <Meta n={n} />
                      <a className="tt-link" href={n.url} target="_blank" rel="noopener noreferrer">
                        Đọc nguồn gốc
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="tt-side">
            <div className="tt-box">
              <h4>Khuyến cáo chung</h4>
              <ul>
                {COMMUNITY_TIPS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="tt-note">
              Tin được tổng hợp từ báo chí và thông báo của Bộ Y tế, WHO. Trước khi đăng, cần kiểm tra lại với nguồn
              chính thức. Trường hợp cấp cứu, gọi 115.
              <br />
              <b>Cập nhật lần cuối: {fmt(LATEST.date)}</b>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
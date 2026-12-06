import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./dich-vu.css";

// Hotline hiển thị ở trang; đồng bộ với thanh trên của website
const HOTLINE = "0900 000 000";
const HOTLINE_TEL = "0900000000";

type Service = {
  id: string;
  group: string;
  title: string;
  text: string;
  time: string;
  prep: string;
  image: string;
};

// Danh sách dịch vụ. Nội dung chuẩn bị cần bác sĩ kiểm tra trước khi công bố.
const SERVICES: Service[] = [
  {
    id: "tong-quat",
    group: "Khám tổng quát",
    title: "Khám sức khoẻ tổng quát",
    text: "Kiểm tra tổng thể các chỉ số cơ bản, tư vấn lối sống và phòng bệnh phù hợp với từng độ tuổi.",
    time: "Thời gian dự kiến: khoảng 45 phút",
    prep: "Mang theo kết quả khám cũ nếu có. Nếu bác sĩ chỉ định xét nghiệm máu, bạn sẽ được hướng dẫn nhịn ăn trước khi lấy máu.",
    image: "/images/dich-vu/kham-tong-quat.jpg",
  },
  {
    id: "sieu-am-bung",
    group: "Chẩn đoán hình ảnh",
    title: "Siêu âm bụng tổng quát",
    text: "Quan sát gan, mật, tuỵ, lách và thận. Thường được chỉ định khi đau bụng hoặc theo dõi định kỳ.",
    time: "Thời gian dự kiến: khoảng 20 phút",
    prep: "Thường cần nhịn ăn từ 6 đến 8 giờ để túi mật được quan sát rõ. Bác sĩ sẽ hướng dẫn cụ thể khi bạn đặt lịch.",
    image: "/images/dich-vu/sieu-am-bung.jpg",
  },
  {
    id: "noi-soi-tieu-hoa",
    group: "Nội soi",
    title: "Nội soi tiêu hoá",
    text: "Khảo sát thực quản, dạ dày và tá tràng. Người bệnh thường cần nhịn ăn theo hướng dẫn trước khi thực hiện.",
    time: "Thời gian dự kiến: khoảng 30 phút",
    prep: "Nhịn ăn và uống theo hướng dẫn, thường khoảng 6 đến 8 giờ. Nếu được gây mê hoặc an thần, cần có người nhà đưa về.",
    image: "/images/dich-vu/noi-soi-tieu-hoa.jpg",
  },
  {
    id: "xet-nghiem-mau",
    group: "Xét nghiệm",
    title: "Xét nghiệm máu tổng quát",
    text: "Công thức máu, đường huyết, mỡ máu và chức năng gan, thận theo chỉ định của bác sĩ.",
    time: "Kết quả hiển thị trong mục Lịch hẹn của tôi",
    prep: "Mang theo phiếu chỉ định hoặc kết quả cũ nếu có. Với xét nghiệm đường huyết và mỡ máu, thường cần nhịn ăn 8 giờ trước khi lấy máu.",
    image: "/images/dich-vu/xet-nghiem-mau.jpg",
  },
  {
    id: "tim-mach",
    group: "Khám chuyên khoa",
    title: "Khám tim mạch",
    text: "Đo huyết áp, điện tim và tư vấn nguy cơ tim mạch, đặc biệt cho người tăng huyết áp hoặc đái tháo đường.",
    time: "Thời gian dự kiến: khoảng 30 phút",
    prep: "Mang theo thuốc đang dùng và số đo huyết áp tại nhà nếu có. Không cần nhịn ăn, trừ khi bác sĩ dặn khác.",
    image: "/images/dich-vu/kham-tim-mach.jpg",
  },
  {
    id: "nhi-khoa",
    group: "Khám chuyên khoa",
    title: "Khám và theo dõi trẻ em",
    text: "Theo dõi tăng trưởng, khám các bệnh thường gặp ở trẻ và tư vấn lịch tiêm chủng.",
    time: "Lịch tiêm chủng: cập nhật theo thực tế",
    prep: "Mang theo sổ tiêm chủng và sổ theo dõi tăng trưởng nếu có.",
    image: "/images/dich-vu/kham-nhi.jpg",
  },
];

const GROUPS = ["Khám tổng quát", "Chẩn đoán hình ảnh", "Nội soi", "Xét nghiệm", "Khám chuyên khoa"];

// Khung ảnh: nếu chưa có file ảnh thì hiện khung giữ chỗ có nhãn
function Photo({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="dv-photo">
      {!failed && <img src={src} alt={label} onError={() => setFailed(true)} />}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export default function DichVuPage() {
  const [group, setGroup] = useState("Tất cả");
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = useMemo(
    () => SERVICES.filter((s) => group === "Tất cả" || s.group === group),
    [group]
  );

  return (
    <div className="dv-root">
      <section className="dv-hero">
        <div className="dv-container">
          <p className="dv-crumb">
            <Link to="/">Trang chủ</Link> / Dịch vụ y tế
          </p>
          <h1>Dịch vụ y tế</h1>
          <p className="dv-lead">
            Các dịch vụ khám, chẩn đoán và xét nghiệm của phòng khám. Bác sĩ sẽ chỉ định dịch vụ phù hợp sau khi thăm
            khám.
          </p>
        </div>
      </section>

      <div className="dv-container">
        <div className="dv-chips" role="tablist" aria-label="Lọc dịch vụ">
          {["Tất cả", ...GROUPS].map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={group === g}
              className={group === g ? "on" : ""}
              onClick={() => setGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="dv-empty">Chưa có dịch vụ trong nhóm này.</p>
        ) : (
          <div className="dv-grid">
            {shown.map((s) => {
              const open = openId === s.id;
              return (
                <article className="dv-card" key={s.id}>
                  <Photo src={s.image} label={`Ảnh minh họa: ${s.title}`} />
                  <div className="dv-body">
                    <span className="dv-tag">{s.group}</span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                    <div className="dv-meta">{s.time}</div>
                    {open && (
                      <div className="dv-more">
                        <b>Chuẩn bị trước khi khám</b>
                        <p>{s.prep}</p>
                      </div>
                    )}
                    <div className="dv-actions">
                      <Link to="/patient" className="dv-btn">
                        Đặt lịch
                      </Link>
                      <button
                        type="button"
                        className="dv-btn-line"
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? null : s.id)}
                      >
                        {open ? "Thu gọn" : "Xem chi tiết"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section className="dv-cta">
          <div>
            <h3>Chưa chắc nên làm dịch vụ nào?</h3>
            <p>Đặt lịch khám để bác sĩ tư vấn và chỉ định đúng dịch vụ cho tình trạng của bạn.</p>
          </div>
          <div className="dv-cta-actions">
            <Link to="/patient" className="dv-btn">
              Đặt lịch tư vấn
            </Link>
            <a href={`tel:${HOTLINE_TEL}`} className="dv-btn-line-dark">
              Gọi {HOTLINE}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

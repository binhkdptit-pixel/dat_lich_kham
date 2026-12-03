// Các trang thông tin của phòng khám. Nội dung sẽ được bổ sung sau, cấu trúc đã sẵn.
function InfoPage({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="info-page">
      <div className="pl-container">
        <h1 className="info-title">{title}</h1>
        <p className="info-intro">{intro}</p>
        <div className="info-placeholder">Nội dung đang được cập nhật.</div>
      </div>
    </section>
  );
}

export function GioiThieu() {
  return <InfoPage title="Giới thiệu" intro="Giới thiệu phòng khám, đội ngũ và định hướng chăm sóc người bệnh." />;
}
export function DichVu() {
  return <InfoPage title="Dịch vụ y tế" intro="Các dịch vụ khám và điều trị của phòng khám." />;
}
export function SongKhoe() {
  return <InfoPage title="Sống khoẻ" intro="Kiến thức chăm sóc sức khoẻ hằng ngày." />;
}
export function HoiDap() {
  return <InfoPage title="Hỏi đáp chuyên gia" intro="Gửi câu hỏi và nhận tư vấn từ bác sĩ." />;
}
export function HoTro() {
  return <InfoPage title="Hỗ trợ khách hàng" intro="Hướng dẫn đặt lịch, thanh toán và giải đáp thắc mắc." />;
}
export function TinTuc() {
  return <InfoPage title="Tin tức" intro="Tin tức và thông báo từ phòng khám." />;
}
export function LienHe() {
  return <InfoPage title="Liên hệ" intro="Thông tin liên hệ và địa chỉ phòng khám." />;
}
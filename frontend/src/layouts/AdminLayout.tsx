import SidebarLayout from "../components/SidebarLayout";

export default function AdminLayout() {
  return (
    <SidebarLayout
      title="Quản trị viên"
      menu={[
        { to: "/admin", label: "Tổng quan", end: true },
        { to: "/admin/chuyen-khoa", label: "Quản lý chuyên khoa" },
        { to: "/admin/bac-si", label: "Quản lý bác sĩ" },
        { to: "/admin/lich-hen", label: "Quản lý lịch hẹn" },
        { to: "/admin/nguoi-dung", label: "Quản lý người dùng" },
        { to: "/admin/ho-so", label: "Hồ sơ của tôi" },
      ]}
    />
  );
}
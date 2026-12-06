import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/role";

// Khu vực đặt lịch: khách chưa đăng nhập được đưa về trang chủ kèm yêu cầu đăng nhập,
// để trang chủ mở hộp thoại thay vì chuyển thẳng sang trang đăng nhập
export default function BookingRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="ui-state">Đang tải...</p>;
  if (!user) return <Navigate to="/" replace state={{ authPrompt: "book" }} />;
  if (user.role !== "patient") return <Navigate to={homeByRole(user.role)} replace />;
  return <Outlet />;
}
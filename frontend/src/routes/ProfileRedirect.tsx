import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeByRole } from "../utils/role";

// /ho-so dùng chung: chuyển về hồ sơ nằm trong khu vực của vai trò hiện tại
export default function ProfileRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/dang-nhap" replace />;
  return <Navigate to={`${homeByRole(user.role)}/ho-so`} replace />;
}
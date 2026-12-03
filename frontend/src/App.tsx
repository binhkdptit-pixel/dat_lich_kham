import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/auth/Profile";
import ProtectedRoute from "./routes/ProtectedRoute";
import ProfileRedirect from "./routes/ProfileRedirect";
import BookingRoute from "./routes/BookingRoute";
import PublicLayout from "./layouts/PublicLayout";
import DoctorList from "./pages/doctors/DoctorList";
import DoctorDetail from "./pages/doctors/DoctorDetail";
import { GioiThieu, DichVu, SongKhoe, HoiDap, HoTro, TinTuc, LienHe } from "./pages/info/InfoPages";

import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import SpecialtyManagement from "./pages/admin/SpecialtyManagement";
import DoctorManagement from "./pages/admin/DoctorManagement";
import AppointmentManagement from "./pages/admin/AppointmentManagement";
import UserManagement from "./pages/admin/UserManagement";

import DoctorLayout from "./layouts/DoctorLayout";
import Schedule from "./pages/doctor/Schedule";
import DoctorAppointments from "./pages/doctor/MyAppointments";

import PatientLayout from "./layouts/PatientLayout";
import BookAppointment from "./pages/patient/BookAppointment";
import PatientAppointments from "./pages/patient/MyAppointments";

export default function App() {
  return (
    <Routes>
      {/* Khu vực công khai: ai cũng vào được */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/dang-nhap" element={<Login />} />
        <Route path="/dang-ky" element={<Register />} />
        <Route path="/bac-si" element={<DoctorList />} />
        <Route path="/bac-si/:id" element={<DoctorDetail />} />
        <Route path="/ho-so" element={<ProfileRedirect />} />
        <Route path="/gioi-thieu" element={<GioiThieu />} />
        <Route path="/dich-vu" element={<DichVu />} />
        <Route path="/song-khoe" element={<SongKhoe />} />
        <Route path="/hoi-dap" element={<HoiDap />} />
        <Route path="/ho-tro" element={<HoTro />} />
        <Route path="/tin-tuc" element={<TinTuc />} />
        <Route path="/lien-he" element={<LienHe />} />
      </Route>

      {/* Mỗi vai trò có hồ sơ riêng nằm trong khu vực của mình */}
      <Route path="/admin" element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="chuyen-khoa" element={<SpecialtyManagement />} />
          <Route path="bac-si" element={<DoctorManagement />} />
          <Route path="lich-hen" element={<AppointmentManagement />} />
          <Route path="nguoi-dung" element={<UserManagement />} />
          <Route path="ho-so" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/doctor" element={<ProtectedRoute roles={["doctor"]} />}>
        <Route element={<DoctorLayout />}>
          <Route index element={<Schedule />} />
          <Route path="lich-hen" element={<DoctorAppointments />} />
          <Route path="ho-so" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/patient" element={<BookingRoute />}>
        <Route element={<PatientLayout />}>
          <Route index element={<BookAppointment />} />
          <Route path="lich-hen" element={<PatientAppointments />} />
          <Route path="ho-so" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
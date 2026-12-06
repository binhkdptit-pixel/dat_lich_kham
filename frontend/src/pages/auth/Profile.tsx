import { FormEvent, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import type { User } from "../../types";
import { getErrorMessage } from "../../utils/error";
import { isValidPhone, normalizePhone, PHONE_HINT } from "../../utils/phone";
import { roleLabel } from "../../utils/role";
import "./profile.css";

type Tab = "info" | "security";

// Hồ sơ của tôi: nằm trong khu vực của từng vai trò, dùng chung cho cả 3 vai trò
export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("info");
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [infoMsg, setInfoMsg] = useState("");
  const [infoErr, setInfoErr] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [saving, setSaving] = useState(false);

  // ProtectedRoute đã chặn trường hợp chưa đăng nhập, đây chỉ là chốt an toàn
  if (!user) return null;

  const initial = user.name.trim().charAt(0).toUpperCase();
  const active = (user as { isActive?: boolean }).isActive !== false;

  const resetInfo = () => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone ?? "");
    setInfoMsg("");
    setInfoErr("");
  };

  const saveInfo = async (e: FormEvent) => {
    e.preventDefault();
    setInfoMsg("");
    setInfoErr("");
    if (!isValidPhone(phone)) {
      setInfoErr(PHONE_HINT);
      return;
    }
    setSaving(true);
    try {
      const res = await api.put<{ user: User }>("/auth/me", {
        name,
        email,
        phone: normalizePhone(phone),
      });
      updateUser(res.data.user);
      setInfoMsg("Đã lưu thông tin");
    } catch (err) {
      setInfoErr(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    if (newPassword !== confirmPassword) {
      setPwErr("Mật khẩu xác nhận không khớp");
      return;
    }
    setSaving(true);
    try {
      const res = await api.put<{ user: User }>("/auth/me", {
        currentPassword,
        password: newPassword,
      });
      updateUser(res.data.user);
      setPwMsg("Đã đổi mật khẩu");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwErr(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pf-root">
      <div className="pf-header">
        <div>
          <h2>Hồ sơ của tôi</h2>
          <p>Quản lý thông tin tài khoản và bảo mật.</p>
        </div>
        <span className="pf-role">{roleLabel(user.role)}</span>
      </div>

      <div className="pf-grid">
        <aside className="pf-summary">
          <div className="pf-avatar" aria-hidden="true">{initial}</div>
          <h3>{user.name}</h3>
          <span className={`pf-status${active ? "" : " off"}`}>
            {active ? "Đang hoạt động" : "Đang bị khoá"}
          </span>
          <ul className="pf-contact">
            <li>
              <span>Email</span>
              <b>{user.email}</b>
            </li>
            <li>
              <span>Số điện thoại</span>
              <b>{user.phone || "Chưa có"}</b>
            </li>
            <li>
              <span>Vai trò</span>
              <b>{roleLabel(user.role)}</b>
            </li>
          </ul>
          <button type="button" className="pf-logout" onClick={logout}>
            Đăng xuất
          </button>
        </aside>

        <section className="pf-main">
          <div className="pf-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "info"}
              className={tab === "info" ? "on" : ""}
              onClick={() => setTab("info")}
            >
              Thông tin cá nhân
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "security"}
              className={tab === "security" ? "on" : ""}
              onClick={() => setTab("security")}
            >
              Bảo mật
            </button>
          </div>

          {tab === "info" ? (
            <form className="pf-form" onSubmit={saveInfo}>
              <div className="pf-fields">
                <label className="pf-field pf-full">
                  <span>Họ và tên</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
                </label>
                <label className="pf-field">
                  <span>Email</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
                <label className="pf-field">
                  <span>Số điện thoại</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    maxLength={20}
                    placeholder="0901234567"
                  />
                  <small>{PHONE_HINT}</small>
                </label>
              </div>
              {infoErr && <p className="pf-alert err">{infoErr}</p>}
              {infoMsg && <p className="pf-alert ok">{infoMsg}</p>}
              <div className="pf-actions">
                <button type="button" className="pf-ghost" onClick={resetInfo}>
                  Huỷ thay đổi
                </button>
                <button type="submit" className="pf-primary" disabled={saving}>
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          ) : (
            <form className="pf-form" onSubmit={changePassword}>
              <div className="pf-fields">
                <label className="pf-field pf-full">
                  <span>Mật khẩu hiện tại</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </label>
                <label className="pf-field">
                  <span>Mật khẩu mới</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <small>Tối thiểu 6 ký tự</small>
                </label>
                <label className="pf-field">
                  <span>Nhập lại mật khẩu mới</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </label>
              </div>
              {pwErr && <p className="pf-alert err">{pwErr}</p>}
              {pwMsg && <p className="pf-alert ok">{pwMsg}</p>}
              <div className="pf-actions">
                <button type="submit" className="pf-primary" disabled={saving}>
                  {saving ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
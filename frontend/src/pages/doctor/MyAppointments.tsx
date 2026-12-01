import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Column, DataTable, StatusBadge, useToast } from "../../components/shared";
import { errorMessage } from "../../types/appointment";

type Status = "pending" | "confirmed" | "completed" | "cancelled";
interface Row { _id: string; patientName: string; phone: string; date: string; timeSlot: string; reason?: string; status: Status; }
const labels: Record<Status, string> = { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", completed: "Hoàn thành", cancelled: "Đã hủy" };

// Endpoint tự giới hạn kết quả theo hồ sơ bác sĩ đang đăng nhập.
export default function DoctorAppointments() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>([]); const [date, setDate] = useState(""); const [status, setStatus] = useState(""); const [loading, setLoading] = useState(false);
  const load = async () => { setLoading(true); try { const response = await api.get("/appointments/doctor", { params: { ...(date ? { date } : {}), ...(status ? { status } : {}) } }); setRows(response.data); } catch (error) { toast.error(errorMessage(error, "Không tải được lịch hẹn")); } finally { setLoading(false); } };
  useEffect(() => { void load(); }, [date, status]);
  const change = async (row: Row, next: Status) => {
    let result: string | undefined;
    if (next === "completed") { result = window.prompt("Nhập kết quả khám:")?.trim(); if (!result) return; }
    try { await api.patch(`/appointments/${row._id}/status`, { status: next, ...(result ? { result } : {}) }); toast.success(`Đã cập nhật: ${labels[next]}`); await load(); }
    catch (error) { toast.error(errorMessage(error, "Không cập nhật được lịch")); }
  };
  const columns: Column<Row>[] = [
    { key: "patientName", header: "Bệnh nhân" }, { key: "phone", header: "Số điện thoại" }, { key: "date", header: "Ngày" }, { key: "timeSlot", header: "Giờ" }, { key: "reason", header: "Lý do" }, { key: "status", header: "Trạng thái", render: row => <StatusBadge status={row.status} /> },
    { key: "actions", header: "Thao tác", render: row => <div className="bk-actions">{row.status === "pending" && <><button className="ui-btn ui-btn--primary" onClick={() => void change(row, "confirmed")}>Xác nhận</button><button className="ui-btn ui-btn--danger" onClick={() => void change(row, "cancelled")}>Hủy</button></>}{row.status === "confirmed" && <><button className="ui-btn ui-btn--primary" onClick={() => void change(row, "completed")}>Hoàn thành</button><button className="ui-btn ui-btn--danger" onClick={() => void change(row, "cancelled")}>Hủy</button></>}</div> },
  ];
  return <section className="bk-card"><h2>Lịch hẹn của tôi</h2><div className="bk-grid"><label className="bk-field">Ngày<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label><label className="bk-field">Trạng thái<select value={status} onChange={event => setStatus(event.target.value)}><option value="">Tất cả</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><DataTable columns={columns} rows={rows} rowKey={row => row._id} loading={loading} emptyText="Chưa có lịch hẹn phù hợp." /></section>;
}

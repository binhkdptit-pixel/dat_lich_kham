import { FormEvent, useEffect, useState } from "react";
import api from "../../api/axios";
import { Column, DataTable, useToast } from "../../components/shared";
import { errorMessage, todayVN } from "../../types/appointment";

interface ScheduleItem { _id: string; date: string; startTime: string; endTime: string; }

// Bác sĩ khai báo ca trong ngày và xem các ca của chính mình.
export default function Schedule() {
  const toast = useToast();
  const [date, setDate] = useState(todayVN());
  const [startTime, setStart] = useState("08:00");
  const [endTime, setEnd] = useState("11:30");
  const [rows, setRows] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true);
    try { const response = await api.get("/schedules", { params: { date } }); setRows(response.data); }
    catch (error) { toast.error(errorMessage(error, "Không tải được ca làm việc")); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [date]);
  const add = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { await api.post("/schedules", { date, startTime, endTime }); toast.success("Đã thêm ca làm việc"); await load(); }
    catch (error) { toast.error(errorMessage(error, "Không thêm được ca")); }
    finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    if (!window.confirm("Bạn muốn xóa ca này? Ca còn lịch hẹn sẽ không thể xóa.")) return;
    try { await api.delete(`/schedules/${id}`); toast.success("Đã xóa ca"); await load(); }
    catch (error) { toast.error(errorMessage(error, "Không xóa được ca")); }
  };
  const columns: Column<ScheduleItem>[] = [
    { key: "date", header: "Ngày" }, { key: "startTime", header: "Bắt đầu" }, { key: "endTime", header: "Kết thúc" },
    { key: "actions", header: "Thao tác", render: row => <button className="ui-btn ui-btn--danger" onClick={() => void remove(row._id)}>Xóa</button> },
  ];
  return <section className="bk-card"><h2>Lịch làm việc</h2><p>Mỗi khung khám kéo dài 30 phút.</p>
    <form onSubmit={add} className="bk-grid" style={{ alignItems: "end", marginBottom: 20 }}>
      <label className="bk-field">Ngày<input type="date" min={todayVN()} value={date} onChange={event => setDate(event.target.value)} required /></label>
      <label className="bk-field">Giờ bắt đầu<input type="time" step={1800} value={startTime} onChange={event => setStart(event.target.value)} required /></label>
      <label className="bk-field">Giờ kết thúc<input type="time" step={1800} value={endTime} onChange={event => setEnd(event.target.value)} required /></label>
      <button className="ui-btn ui-btn--primary" disabled={busy}>{busy ? "Đang lưu..." : "Thêm ca"}</button>
    </form>
    <DataTable columns={columns} rows={rows} rowKey={row => row._id} loading={loading} emptyText="Ngày này chưa có ca khai báo; khung giờ mặc định vẫn có thể được sử dụng." />
  </section>;
}

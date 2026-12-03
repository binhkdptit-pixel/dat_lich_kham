import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../components/booking/booking.css";
import { fetchDoctors, fetchSlotAvailability, fetchSpecialties } from "../../api/booking";
import { useAppointmentStore } from "../../store/appointmentStore";
import {
  AppointmentItem,
  DoctorLite,
  Specialty,
  doctorInSpecialty,
  errorMessage,
  todayVN,
} from "../../types/appointment";

// Tên năm bước dùng cho thanh tiến trình ở đầu trang.
const STEPS = ["Chuyên khoa", "Bác sĩ", "Ngày & giờ", "Lý do", "Xác nhận"];
const REASONS = ["Khám tổng quát", "Đau đầu", "Tái khám", "Ho, sốt", "Đau bụng"];
const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

interface Form {
  specialty: Specialty | null;
  doctor: DoctorLite | null;
  date: string;
  timeSlot: string;
  reason: string;
  phone: string;
}

const EMPTY: Form = {
  specialty: null,
  doctor: null,
  date: "",
  timeSlot: "",
  reason: "",
  phone: "",
};

// Tạo 7 ngày tiếp theo theo giờ Việt Nam, tránh lệch ngày do múi giờ của trình duyệt.
function nextSevenDays() {
  const start = new Date(`${todayVN()}T00:00:00Z`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const value = date.toISOString().slice(0, 10);
    return {
      value,
      weekday: WEEKDAYS[date.getUTCDay()],
      day: date.getUTCDate(),
      month: date.getUTCMonth() + 1,
    };
  });
}

function longDate(value: string) {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${WEEKDAYS[date.getUTCDay()]}, ${day}/${month}/${year}`;
}

function initials(name: string) {
  return name
    .replace(/^BS\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function isUpcoming(appointment: AppointmentItem) {
  if (appointment.status !== "pending" && appointment.status !== "confirmed") return false;
  return Date.parse(`${appointment.date}T${appointment.timeSlot}:00+07:00`) > Date.now();
}

export default function BookAppointment() {
  const book = useAppointmentStore((state) => state.book);
  const appointments = useAppointmentStore((state) => state.list);
  const fetchMy = useAppointmentStore((state) => state.fetchMy);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(EMPTY);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<DoctorLite[]>([]);
  const [workingSlots, setWorkingSlots] = useState<string[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const slotRequest = useRef(0);
  const [slotRefresh, setSlotRefresh] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Lấy danh sách dùng để chọn, đồng thời nạp lịch gần nhất cho phần xem nhanh bên dưới.
  useEffect(() => {
    setLoading(true);
    Promise.all([fetchSpecialties(), fetchDoctors(), fetchMy()])
      .then(([specialtyList, doctorList]) => {
        setSpecialties(specialtyList);
        setDoctors(doctorList);
      })
      .catch((e) => setError(errorMessage(e, "Không tải được danh sách bác sĩ")))
      .finally(() => setLoading(false));
  }, [fetchMy]);

  // Mỗi lần chọn bác sĩ hoặc ngày, tải lại giờ; số thứ tự bỏ qua phản hồi cũ nếu người dùng đổi nhanh.
  useEffect(() => {
    if (!form.doctor || !form.date) {
      slotRequest.current += 1;
      setWorkingSlots([]);
      setAvailableSlots([]);
      setLoadingSlots(false);
      return;
    }

    const requestId = ++slotRequest.current;
    setLoadingSlots(true);
    setWorkingSlots([]);
    setAvailableSlots([]);
    fetchSlotAvailability(form.doctor._id, form.date)
      .then((result) => {
        if (requestId !== slotRequest.current) return;
        setWorkingSlots(result.workingSlots);
        setAvailableSlots(result.slots);
      })
      .catch((e) => {
        if (requestId === slotRequest.current) {
          setError(errorMessage(e, "Không tải được khung giờ"));
        }
      })
      .finally(() => {
        if (requestId === slotRequest.current) setLoadingSlots(false);
      });
  }, [form.doctor?._id, form.date, slotRefresh]);

  const updateForm = (patch: Partial<Form>) => {
    setError("");
    setForm((current) => ({ ...current, ...patch }));
  };

  const doctorsOfSpecialty = form.specialty
    ? doctors.filter((doctor) => doctorInSpecialty(doctor, form.specialty!))
    : [];
  const upcomingAppointments = appointments
    .filter(isUpcoming)
    .sort((a, b) => `${a.date}${a.timeSlot}`.localeCompare(`${b.date}${b.timeSlot}`))
    .slice(0, 2);
  const phoneIsValid = !form.phone.trim() || /^\+?[0-9]{9,15}$/.test(form.phone.trim());
  const stepIsValid = [
    !!form.specialty,
    !!form.doctor,
    !!form.date && !!form.timeSlot,
    phoneIsValid,
    true,
  ][step];

  const submit = async () => {
    if (!form.doctor) return;
    setSubmitting(true);
    setError("");
    try {
      await book({
        doctor: form.doctor._id,
        date: form.date,
        timeSlot: form.timeSlot,
        reason: form.reason.trim(),
        ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
      });
      await fetchMy();
      setDone(true);
    } catch (e: any) {
      // Nếu giờ vừa bị người khác đặt, quay lại chọn giờ và yêu cầu API tải trạng thái mới.
      if (e?.response?.status === 409) {
        setForm((current) => ({ ...current, timeSlot: "" }));
        setStep(2);
        setSlotRefresh((current) => current + 1);
      }
      setError(errorMessage(e, "Đặt lịch thất bại"));
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setForm(EMPTY);
    setStep(0);
    setDone(false);
    setError("");
  };

  const clinicZaloUrl = import.meta.env.VITE_CLINIC_ZALO_URL as string | undefined;

  return (
    <div className="bk-shell">
      <header className="bk-page-heading">
        <h1>Đặt lịch khám</h1>
        <p>Chọn chuyên khoa, bác sĩ và thời gian phù hợp. Chỉ mất khoảng 2 phút.</p>
      </header>

      <ol className="bk-stepper" aria-label="Các bước đặt lịch">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={index === step ? "active" : index < step ? "done" : ""}
            aria-current={index === step ? "step" : undefined}
          >
            <span className="bk-step-number">{index < step ? "✓" : index + 1}</span>
            <span className="bk-step-label">{label}</span>
          </li>
        ))}
      </ol>

      {error && <div className="bk-toast err" role="alert">{error}</div>}

      <div className="bk-layout">
        <div className="bk-main-column">
          <section className="bk-card bk-form-card">
            {done ? (
              <div className="bk-success">
                <span className="bk-success-mark">✓</span>
                <h2>Đặt lịch thành công!</h2>
                <p>Lịch khám đang chờ bác sĩ xác nhận. Bạn có thể xem hoặc đổi lịch trong mục lịch hẹn.</p>
                <div className="bk-actions bk-actions-start">
                  <Link to="/patient/lich-hen" className="bk-btn bk-btn-primary">Xem lịch hẹn của tôi</Link>
                  <button type="button" className="bk-btn" onClick={resetBooking}>Đặt lịch khác</button>
                </div>
              </div>
            ) : (
              <>
                {step === 0 && (
                  <>
                    <h2>Chọn chuyên khoa</h2>
                    <p className="bk-section-help">Chọn chuyên khoa phù hợp với triệu chứng của bạn.</p>
                    {loading && <div className="bk-loading">Đang tải danh sách...</div>}
                    {!loading && specialties.length === 0 && <div className="bk-empty">Chưa có chuyên khoa nào.</div>}
                    <div className="bk-specialty-grid">
                      {specialties.map((specialty) => {
                        const count = doctors.filter((doctor) => doctorInSpecialty(doctor, specialty)).length;
                        return (
                          <button
                            type="button"
                            key={specialty._id}
                            className={`bk-specialty-choice ${form.specialty?._id === specialty._id ? "selected" : ""}`}
                            onClick={() => updateForm({ specialty, doctor: null, date: "", timeSlot: "" })}
                          >
                            <span className="bk-specialty-icon">✚</span>
                            <strong>{specialty.name}</strong>
                            <span className="bk-description">{specialty.description || "Khám và tư vấn theo chuyên khoa."}</span>
                            <small>{count} bác sĩ</small>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h2>Chọn bác sĩ</h2>
                    <p className="bk-section-help">Bác sĩ thuộc chuyên khoa {form.specialty?.name} bạn đã chọn.</p>
                    {doctorsOfSpecialty.length === 0 && <div className="bk-empty">Chuyên khoa này chưa có bác sĩ.</div>}
                    <div className="bk-doctor-list">
                      {doctorsOfSpecialty.map((doctor) => (
                        <button
                          type="button"
                          key={doctor._id}
                          className={`bk-doctor-choice ${form.doctor?._id === doctor._id ? "selected" : ""}`}
                          onClick={() => updateForm({ doctor, date: "", timeSlot: "" })}
                        >
                          <span className="bk-avatar">{initials(doctor.name)}</span>
                          <span className="bk-doctor-info">
                            <strong>{doctor.name}</strong>
                            <small>{doctor.specialty}{doctor.experience ? ` · ${doctor.experience} năm kinh nghiệm` : ""}</small>
                            <span className="bk-description">{doctor.description || "Sẵn sàng tư vấn và chăm sóc sức khỏe cho bạn."}</span>
                          </span>
                          <span className="bk-select-label">{form.doctor?._id === doctor._id ? "Đã chọn" : "Chọn"}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2>Chọn ngày và giờ khám</h2>
                    <p className="bk-section-help">Ngày trong 7 ngày tới. Khung giờ đã có người đặt sẽ không chọn được.</p>
                    <div className="bk-date-list" aria-label="Chọn ngày khám">
                      {nextSevenDays().map((date) => (
                        <button
                          type="button"
                          key={date.value}
                          className={`bk-date-choice ${form.date === date.value ? "selected" : ""}`}
                          onClick={() => updateForm({ date: date.value, timeSlot: "" })}
                        >
                          <small>{date.weekday}</small>
                          <strong>{String(date.day).padStart(2, "0")}</strong>
                          <small>Th {date.month}</small>
                        </button>
                      ))}
                    </div>

                    {!form.date && <div className="bk-empty bk-slot-empty">Chọn một ngày để xem giờ còn trống.</div>}
                    {form.date && loadingSlots && <div className="bk-loading bk-slot-empty">Đang tải khung giờ...</div>}
                    {form.date && !loadingSlots && workingSlots.length === 0 && (
                      <div className="bk-empty bk-slot-empty">Bác sĩ chưa có ca làm việc trong ngày này.</div>
                    )}
                    {form.date && !loadingSlots && workingSlots.length > 0 && (
                      <>
                        {["Buổi sáng", "Buổi chiều"].map((period, periodIndex) => {
                          const times = workingSlots.filter((time) => (Number(time.slice(0, 2)) < 12) === (periodIndex === 0));
                          if (!times.length) return null;
                          return (
                            <div className="bk-time-period" key={period}>
                              <h3>{period}</h3>
                              <div className="bk-time-grid">
                                {times.map((time) => {
                                  const available = availableSlots.includes(time);
                                  return (
                                    <button
                                      type="button"
                                      key={time}
                                      disabled={!available}
                                      className={`bk-time-choice ${form.timeSlot === time ? "selected" : ""} ${!available ? "busy" : ""}`}
                                      onClick={() => updateForm({ timeSlot: time })}
                                      title={available ? "Còn trống" : "Đã hết chỗ hoặc đã qua"}
                                    >
                                      {time}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                        <div className="bk-slot-legend">
                          <span><i className="free" /> Còn trống</span>
                          <span><i className="chosen" /> Đã chọn</span>
                          <span><i className="unavailable" /> Đã có người đặt / đã qua</span>
                        </div>
                      </>
                    )}
                  </>
                )}

                {step === 3 && (
                  <>
                    <h2>Lý do khám</h2>
                    <p className="bk-section-help">Mô tả ngắn triệu chứng để bác sĩ chuẩn bị trước. Bạn có thể bỏ trống.</p>
                    <div className="bk-field bk-reason-field">
                      <label htmlFor="bk-reason">Triệu chứng / lý do khám</label>
                      <textarea
                        id="bk-reason"
                        rows={5}
                        maxLength={500}
                        value={form.reason}
                        onChange={(event) => updateForm({ reason: event.target.value })}
                        placeholder="Ví dụ: Đau đầu kéo dài, chóng mặt buổi sáng..."
                      />
                      <small className="bk-counter">{form.reason.length}/500</small>
                    </div>
                    <div className="bk-reason-chips">
                      {REASONS.map((reason) => (
                        <button type="button" key={reason} onClick={() => updateForm({ reason })}>{reason}</button>
                      ))}
                    </div>
                    <div className="bk-field bk-phone-field">
                      <label htmlFor="bk-phone">Số điện thoại liên hệ (cần nhập nếu hồ sơ chưa có)</label>
                      <input
                        id="bk-phone"
                        value={form.phone}
                        onChange={(event) => updateForm({ phone: event.target.value })}
                        inputMode="tel"
                        placeholder="Nhập số điện thoại hoặc để trống nếu đã có trong hồ sơ"
                      />
                      {!phoneIsValid && <small className="bk-field-error">Số điện thoại cần có từ 9 đến 15 chữ số.</small>}
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h2>Xác nhận thông tin</h2>
                    <p className="bk-section-help">Kiểm tra lại trước khi đặt. Bạn có thể sửa bằng nút “Sửa” bên cạnh từng mục.</p>
                    <dl className="bk-confirm-list">
                      {[
                        ["Chuyên khoa", form.specialty?.name || "—", 0],
                        ["Bác sĩ", form.doctor?.name || "—", 1],
                        ["Ngày khám", longDate(form.date), 2],
                        ["Giờ khám", form.timeSlot || "—", 2],
                        ["Lý do", form.reason || "Không cung cấp", 3],
                      ].map(([label, value, target]) => (
                        <div className="bk-confirm-row" key={String(label)}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                          <button type="button" onClick={() => setStep(Number(target))}>Sửa</button>
                        </div>
                      ))}
                    </dl>
                    <div className="bk-note">Vui lòng có mặt trước giờ hẹn 15 phút và mang theo giấy tờ tùy thân. Nếu cần đổi hoặc hủy lịch, vào mục “Lịch hẹn của tôi”.</div>
                  </>
                )}

                <div className="bk-actions">
                  <button type="button" className="bk-btn bk-btn-outline" disabled={step === 0 || submitting} onClick={() => setStep((current) => current - 1)}>
                    ← Quay lại
                  </button>
                  {step < STEPS.length - 1 ? (
                    <button type="button" className="bk-btn bk-btn-primary" disabled={!stepIsValid || submitting} onClick={() => setStep((current) => current + 1)}>
                      Tiếp →
                    </button>
                  ) : (
                    <button type="button" className="bk-btn bk-btn-primary" disabled={submitting} onClick={submit}>
                      {submitting ? "Đang gửi..." : "Xác nhận đặt lịch"}
                    </button>
                  )}
                </div>
              </>
            )}
          </section>

          <section className="bk-card bk-upcoming-card">
            <div className="bk-section-title-row">
              <h2>Lịch hẹn sắp tới</h2>
              <Link to="/patient/lich-hen">Xem tất cả</Link>
            </div>
            {upcomingAppointments.length === 0 ? (
              <p className="bk-muted">Bạn chưa có lịch hẹn sắp tới.</p>
            ) : (
              <div className="bk-upcoming-list">
                {upcomingAppointments.map((appointment) => (
                  <UpcomingCard key={appointment._id} appointment={appointment} />
                ))}
              </div>
            )}
          </section>

          <section className="bk-card bk-preparation-card">
            <h2>Chuẩn bị khi đi khám</h2>
            <ul className="bk-preparation-list">
              {["Giấy tờ tùy thân (CCCD hoặc hộ chiếu)", "Thẻ bảo hiểm y tế, nếu có", "Danh sách thuốc đang dùng", "Kết quả khám cũ liên quan", "Có mặt trước giờ hẹn 15 phút", "Ghi lại triệu chứng để trao đổi với bác sĩ"].map((item) => (
                <li key={item}><span>✓</span>{item}</li>
              ))}
            </ul>
          </section>

          <section className="bk-card bk-faq-card">
            <h2>Câu hỏi thường gặp</h2>
            <details open>
              <summary>Làm sao để đổi hoặc hủy lịch?</summary>
              <p>Vào mục “Lịch hẹn của tôi”, chọn lịch cần đổi hoặc hủy. Lịch đã hoàn thành không thể hủy.</p>
            </details>
            <details>
              <summary>Lịch hẹn của tôi được xác nhận như thế nào?</summary>
              <p>Bác sĩ sẽ xem lịch và cập nhật trạng thái. Bạn có thể theo dõi trạng thái trong mục “Lịch hẹn của tôi”.</p>
            </details>
            <details>
              <summary>Khám xong xem kết quả ở đâu?</summary>
              <p>Kết quả khám sẽ xuất hiện trong phần chi tiết lịch hẹn sau khi bác sĩ cập nhật.</p>
            </details>
          </section>
        </div>

        <aside className="bk-summary-column">
          <section className="bk-card bk-summary-card">
            <h2>Tóm tắt lịch hẹn</h2>
            <p>Thông tin sẽ cập nhật khi bạn chọn.</p>
            <SummaryRow label="Chuyên khoa" value={form.specialty?.name || "—"} onEdit={() => setStep(0)} />
            <SummaryRow label="Bác sĩ" value={form.doctor?.name || "—"} onEdit={() => setStep(1)} />
            <SummaryRow label="Ngày khám" value={longDate(form.date)} onEdit={() => setStep(2)} />
            <SummaryRow label="Giờ khám" value={form.timeSlot || "—"} onEdit={() => setStep(2)} />
            <SummaryRow label="Lý do" value={form.reason || "—"} onEdit={() => setStep(3)} />
            <div className="bk-support-box">
              <strong>Cần hỗ trợ?</strong>
              <span>Nhắn trực tiếp cho phòng khám để được tư vấn đặt lịch.</span>
              {clinicZaloUrl ? (
                <a className="bk-zalo-button" href={clinicZaloUrl} target="_blank" rel="noreferrer">Chat Zalo</a>
              ) : (
                <span className="bk-zalo-note">Phòng khám chưa cấu hình liên kết Zalo.</span>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="bk-summary-row">
      <span>{label}</span>
      <strong>{value}</strong>
      <button type="button" onClick={onEdit}>Sửa</button>
    </div>
  );
}

function UpcomingCard({ appointment }: { appointment: AppointmentItem }) {
  return (
    <article className="bk-upcoming-item">
      <div>
        <strong>{appointment.doctor.specialty} · {appointment.doctor.name}</strong>
        <span>{longDate(appointment.date)} · {appointment.timeSlot} · {appointment.reason || "Khám tổng quát"}</span>
      </div>
      <span className={`bk-appointment-status ${appointment.status}`}>{appointment.status === "pending" ? "Chờ xác nhận" : "Đã xác nhận"}</span>
      <Link to="/patient/lich-hen">Đổi lịch</Link>
      <Link to="/patient/lich-hen">Hủy</Link>
    </article>
  );
}

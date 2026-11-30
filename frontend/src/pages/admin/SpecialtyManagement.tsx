import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import api from "../../api/axios";
import { ConfirmModal, DataTable, Pagination, useToast, usePagination } from "../../components/shared";
import type { Column } from "../../components/shared";
import { useSpecialtyStore } from "../../stores/specialtyStore";
import type { Specialty } from "../../types";
import { getErrorMessage } from "../../utils/error";
import "../doctors/doctors.css";

const PAGE_SIZE = 10;

interface FormState {
  name: string;
  description: string;
}

const EMPTY_FORM: FormState = { name: "", description: "" };

export default function SpecialtyManagement() {
  const toast = useToast();
  const items = useSpecialtyStore((s) => s.items);
  const loading = useSpecialtyStore((s) => s.loading);
  const fetchAll = useSpecialtyStore((s) => s.fetchAll);
  const { pageItems, page, totalPages, setPage } = usePagination(items, PAGE_SIZE);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Specialty | null>(null); // null nghĩa là đang thêm mới
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Specialty | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchAll(true).catch((err) => toast.error(getErrorMessage(err)));
  }, [fetchAll, toast]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (s: Specialty) => {
    setEditing(s);
    setForm({ name: s.name, description: s.description ?? "" });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const update =
    (key: keyof FormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = { name: form.name.trim(), description: form.description.trim() };

    if (!payload.name) {
      toast.error("Vui lòng nhập tên chuyên khoa");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/specialties/${editing._id}`, payload);
        toast.success("Đã cập nhật chuyên khoa");
      } else {
        await api.post("/specialties", payload);
        toast.success("Đã thêm chuyên khoa");
      }
      closeForm();
      await fetchAll(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/specialties/${deleting._id}`);
      toast.success("Đã xoá chuyên khoa");
      await fetchAll(true);
    } catch (err) {
      // Lỗi 409 (chuyên khoa còn bác sĩ) hiện ở toast, đóng hộp thoại để người dùng đọc
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  const columns: Column<Specialty>[] = [
    { key: "name", header: "Tên chuyên khoa" },
    { key: "description", header: "Mô tả", render: (s) => s.description || "—" },
    {
      key: "actions",
      header: "Thao tác",
      width: "160px",
      render: (s) => (
        <>
          <button type="button" className="dm-link-btn" onClick={() => openEdit(s)}>
            Sửa
          </button>
          <button type="button" className="dm-link-btn dm-danger-text" onClick={() => setDeleting(s)}>
            Xoá
          </button>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="dm-toolbar">
        <h2>Quản lý chuyên khoa</h2>
        {!showForm && (
          <button type="button" className="ui-btn ui-btn--primary" onClick={openCreate}>
            + Thêm chuyên khoa
          </button>
        )}
      </div>

      {showForm && (
        <form className="dm-form" onSubmit={submit}>
          <h3 className="dm-full">{editing ? "Sửa chuyên khoa" : "Thêm chuyên khoa mới"}</h3>

          <div className="dm-field">
            <label htmlFor="sp-name">Tên chuyên khoa *</label>
            <input id="sp-name" value={form.name} onChange={update("name")} maxLength={100} />
          </div>

          <div className="dm-field dm-full">
            <label htmlFor="sp-desc">Mô tả</label>
            <textarea id="sp-desc" value={form.description} onChange={update("description")} maxLength={1000} />
          </div>

          <div className="dm-actions">
            <button type="button" className="ui-btn" onClick={closeForm} disabled={saving}>
              Huỷ
            </button>
            <button type="submit" className="ui-btn ui-btn--primary" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      )}

      <DataTable
        columns={columns}
        rows={pageItems}
        rowKey={(s) => s._id}
        loading={loading}
        emptyText="Chưa có chuyên khoa nào"
      />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <ConfirmModal
        open={!!deleting}
        danger
        title="Xoá chuyên khoa?"
        message={`Xoá "${deleting?.name ?? ""}"? Chỉ xoá được khi chuyên khoa không còn bác sĩ.`}
        confirmText="Xoá"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
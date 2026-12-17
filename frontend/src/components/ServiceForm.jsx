import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { CATEGORIES } from "../utils";
import useToast from "./useToast";

// One form used for both "Add Service" and "Edit Service"
export default function ServiceForm({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [toast, showToast] = useToast();
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", duration: 30, category: "hair", status: "active" });

  useEffect(() => {
    if (mode === "edit") {
      api.get(`/services/${id}`)
        .then((res) => {
          const s = res.data.service;
          setForm({ name: s.name, description: s.description || "", price: s.price, duration: s.duration, category: s.category, status: s.status });
        })
        .catch(() => showToast("Could not load service", "danger"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("file", file);
    try {
      const res =
        mode === "edit"
          ? await api.put(`/admin/service/update/${id}`, fd)
          : await api.post("/admin/addservice", fd);
      showToast(res.data.message);
      setTimeout(() => navigate("/admin-services"), 900);
    } catch (err) {
      showToast(err.response?.data?.message || "Save failed", "danger");
      setSaving(false);
    }
  }

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      {toast}
      <div className="panel">
        <h3 className="page-title mb-4">{mode === "edit" ? "Edit Service" : "Add New Service"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Service name</label>
            <input className="form-control" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Description</label>
            <textarea className="form-control" rows="3" name="description" value={form.description} onChange={handleChange} />
          </div>
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="form-label fw-semibold">Price (₹)</label>
              <input type="number" min="0" step="0.01" className="form-control" name="price" value={form.price} onChange={handleChange} required />
            </div>
            <div className="col-md-4 mb-3">
              <label className="form-label fw-semibold">Duration (minutes)</label>
              <input type="number" min="5" step="5" className="form-control" name="duration" value={form.duration} onChange={handleChange} required />
            </div>
            <div className="col-md-4 mb-3">
              <label className="form-label fw-semibold">Category</label>
              <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Status</label>
            <select className="form-select" name="status" value={form.status} onChange={handleChange}>
              <option value="active">Active (visible to customers)</option>
              <option value="inactive">Inactive (hidden)</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold">Image {mode === "edit" && "(leave empty to keep current)"}</label>
            <input type="file" accept="image/*" className="form-control" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <button className="btn-dark-blue me-2" disabled={saving}>{saving ? "Saving..." : "Save Service"}</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/admin-services")}>Cancel</button>
        </form>
      </div>
    </div>
  );
}

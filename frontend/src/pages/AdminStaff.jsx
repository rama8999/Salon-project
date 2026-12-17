import { useEffect, useState } from "react";
import { api } from "../api";
import useToast from "../components/useToast";

function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", specialization: "" });
  const [toast, showToast] = useToast();

  function load() {
    api.get("/admin/staff").then((res) => setStaff(res.data.staff)).catch(() => showToast("Could not load staff", "danger"));
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);

  async function add(e) {
    e.preventDefault();
    try {
      const res = await api.post("/admin/staff", form);
      showToast(res.data.message);
      setForm({ name: "", phone: "", specialization: "" });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed", "danger");
    }
  }

  async function toggle(s) {
    const status = s.status === "available" ? "on_leave" : "available";
    try {
      await api.put(`/admin/staff/${s.staffid}`, { status });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed", "danger");
    }
  }

  async function remove(s) {
    if (!window.confirm(`Remove ${s.name}?`)) return;
    try {
      await api.delete(`/admin/staff/${s.staffid}`);
      showToast("Staff removed");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed", "danger");
    }
  }

  return (
    <div className="container py-4">
      {toast}
      <h2 className="page-title mb-4">Manage Staff</h2>

      <form className="panel mb-4" onSubmit={add}>
        <h5 className="fw-bold mb-3">Add staff member</h5>
        <div className="row g-2">
          <div className="col-md-3"><input className="form-control" placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="col-md-3"><input className="form-control" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="col-md-4"><input className="form-control" placeholder="Specialization (e.g. Hair stylist)" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></div>
          <div className="col-md-2 d-grid"><button className="btn-dark-blue">Add</button></div>
        </div>
      </form>

      <div className="panel">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Name</th><th>Phone</th><th>Specialization</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.staffid}>
                  <td className="fw-semibold">{s.name}</td>
                  <td>{s.phone || "-"}</td>
                  <td>{s.specialization || "-"}</td>
                  <td><span className={`badge bg-${s.status === "available" ? "success" : "secondary"}`}>{s.status === "available" ? "Available" : "On leave"}</span></td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => toggle(s)}>
                      {s.status === "available" ? "Mark on leave" : "Mark available"}
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No staff added</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminStaff;

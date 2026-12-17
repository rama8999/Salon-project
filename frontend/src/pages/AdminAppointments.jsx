import { useEffect, useState } from "react";
import { api } from "../api";
import { money, statusClass } from "../utils";
import useToast from "../components/useToast";

function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [toast, showToast] = useToast();

  function load() {
    const params = {};
    if (status) params.status = status;
    if (date) params.date = date;
    api.get("/admin/appointments", { params })
      .then((res) => setAppointments(res.data.appointments))
      .catch(() => showToast("Could not load appointments", "danger"));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [status, date]);
  useEffect(() => {
    api.get("/admin/staff").then((res) => setStaff(res.data.staff));
  }, []);

  async function update(id, body) {
    try {
      const res = await api.put(`/admin/appointments/${id}`, body);
      showToast(res.data.message);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed", "danger");
    }
  }

  return (
    <div className="container-fluid py-4 px-4">
      {toast}
      <h2 className="page-title mb-3">Appointments</h2>

      <div className="panel mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label fw-semibold">Status</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label fw-semibold">Date</label>
            <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="col-md-2">
            <button className="btn btn-outline-secondary" onClick={() => { setStatus(""); setDate(""); }}>Clear filters</button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>#</th><th>Customer</th><th>Service</th><th>Date / Time</th><th>Staff</th><th>Status</th><th>Payment</th></tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.appointmentid}>
                  <td>{a.appointmentid}</td>
                  <td>
                    <div className="fw-semibold">{a.customer}</div>
                    <small className="text-muted">{a.customer_phone || a.customer_email}</small>
                    {a.notes && <div><small className="text-info">Note: {a.notes}</small></div>}
                  </td>
                  <td>{a.service}<div className="small text-muted">{money(a.price)}</div></td>
                  <td>{a.date}<div className="small text-muted">{a.time}</div></td>
                  <td style={{ minWidth: 150 }}>
                    <select className="form-select form-select-sm" value={a.staffid || ""} disabled={a.status === "cancelled" || a.status === "completed"}
                      onChange={(e) => update(a.appointmentid, { staffid: e.target.value })}>
                      <option value="">Unassigned</option>
                      {staff.map((s) => <option key={s.staffid} value={s.staffid}>{s.name}{s.status !== "available" ? " (leave)" : ""}</option>)}
                    </select>
                  </td>
                  <td style={{ minWidth: 140 }}>
                    <select className="form-select form-select-sm" value={a.status} onChange={(e) => update(a.appointmentid, { status: e.target.value })}>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <span className={`badge bg-${statusClass[a.payment_status]} me-2`}>{a.payment_status}{a.payment_method ? ` (${a.payment_method})` : ""}</span>
                    {a.payment_status === "unpaid" && a.status !== "cancelled" && (
                      <button className="btn btn-sm btn-outline-success" onClick={() => update(a.appointmentid, { payment_status: "paid" })}>Mark paid (cash)</button>
                    )}
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && <tr><td colSpan="7" className="text-center text-muted">No appointments found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminAppointments;

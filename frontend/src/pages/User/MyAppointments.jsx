import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import { money, statusClass } from "../../utils";
import useToast from "../../components/useToast";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, showToast] = useToast();

  function load() {
    api.get("/user/appointments")
      .then((res) => setAppointments(res.data.appointments))
      .catch(() => showToast("Could not load appointments", "danger"))
      .finally(() => setLoading(false));
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);

  async function cancel(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      const res = await api.put(`/user/appointments/${id}/cancel`);
      showToast(res.data.message);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not cancel", "danger");
    }
  }

  return (
    <div className="container py-4">
      {toast}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="page-title mb-0">My Appointments</h2>
        <Link to="/services" className="btn-dark-blue text-decoration-none">+ New Booking</Link>
      </div>
      <div className="panel">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>#</th><th>Service</th><th>Date</th><th>Time</th><th>Staff</th><th>Price</th><th>Status</th><th>Payment</th><th></th></tr></thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.appointmentid}>
                  <td>{a.appointmentid}</td>
                  <td>{a.service}{a.notes && <div className="small text-muted">{a.notes}</div>}</td>
                  <td>{a.date}</td><td>{a.time}</td><td>{a.staff || "To be assigned"}</td><td>{money(a.price)}</td>
                  <td><span className={`badge bg-${statusClass[a.status]}`}>{a.status}</span></td>
                  <td>
                    <span className={`badge bg-${statusClass[a.payment_status]}`}>{a.payment_status}</span>
                    {a.payment_method && <div className="small text-muted">{a.payment_method === "online" ? "Online" : "Cash"}</div>}
                  </td>
                  <td>
                    {a.payment_status === "unpaid" && (a.status === "pending" || a.status === "confirmed") && (
                      <Link to={`/payment/${a.appointmentid}`} className="btn btn-sm btn-success me-1">Pay Now</Link>
                    )}
                    {a.payment_status === "unpaid" && (a.status === "pending" || a.status === "confirmed") && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => cancel(a.appointmentid)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && appointments.length === 0 && <tr><td colSpan="9" className="text-center text-muted">You have no appointments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MyAppointments;

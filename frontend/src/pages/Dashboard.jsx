import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { money, statusClass } from "../utils";
import StatCard from "../components/StatCard";

// ADMIN DASHBOARD
function Dashboard() {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => {
        setStats(res.data.stats);
        setRecent(res.data.recent);
      })
      .catch((e) => setError(e.response?.data?.message || "Could not load dashboard"));
  }, []);

  return (
    <div className="container py-4">
      <h2 className="page-title">Admin Dashboard</h2>
      <p className="text-muted">Welcome <strong>{admin.adminname}</strong> ({admin.adminemail})</p>

      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3"><StatCard label="Active Services" value={stats.services} /></div>
          <div className="col-6 col-lg-3"><StatCard label="Staff Members" value={stats.staff} color="#a855f7" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Customers" value={stats.customers} color="#22c55e" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Total Appointments" value={stats.appointments} color="#f59e0b" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Pending Approval" value={stats.pending} color="#ef4444" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Today's Appointments" value={stats.today} color="#0ea5e9" /></div>
          <div className="col-12 col-lg-6"><StatCard label="Revenue (paid)" value={money(stats.revenue)} color="#22c55e" /></div>
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button className="btn-dark-blue" onClick={() => navigate("/add-service")}>+ Add Service</button>
        <button className="btn-dark-blue" onClick={() => navigate("/admin-services")}>Manage Services</button>
        <button className="btn-dark-blue" onClick={() => navigate("/admin-staff")}>Manage Staff</button>
        <button className="btn-dark-blue" onClick={() => navigate("/admin-appointments")}>Appointments</button>
        <button className="btn-dark-blue" onClick={() => navigate("/admin-customers")}>Customers</button>
      </div>

      <div className="panel">
        <h5 className="fw-bold mb-3">Recent Appointments</h5>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>#</th><th>Customer</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              {recent.map((a) => (
                <tr key={a.appointmentid}>
                  <td>{a.appointmentid}</td><td>{a.customer}</td><td>{a.service}</td><td>{a.date}</td><td>{a.time}</td>
                  <td><span className={`badge bg-${statusClass[a.status]}`}>{a.status}</span></td>
                </tr>
              ))}
              {recent.length === 0 && <tr><td colSpan="6" className="text-center text-muted">No appointments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

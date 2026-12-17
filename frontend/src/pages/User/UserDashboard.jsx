import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { money, statusClass } from "../../utils";
import StatCard from "../../components/StatCard";

// CUSTOMER DASHBOARD
function UserDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/user/dashboard")
      .then((res) => {
        setStats(res.data.stats);
        setUpcoming(res.data.upcoming);
      })
      .catch((e) => setError(e.response?.data?.message || "Could not load dashboard"));
  }, []);

  return (
    <div className="container py-4">
      <h2 className="page-title">Customer Dashboard</h2>
      <p className="text-muted">Welcome <strong>{user.username}</strong> ({user.useremail})</p>
      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3"><StatCard label="Upcoming" value={stats.upcoming} color="#38bdf8" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Completed" value={stats.completed} color="#22c55e" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Total Bookings" value={stats.total} color="#f59e0b" /></div>
          <div className="col-6 col-lg-3"><StatCard label="Total Paid" value={money(stats.spent)} color="#a855f7" /></div>
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button className="btn-dark-blue" onClick={() => navigate("/services")}>Book a Service</button>
        <button className="btn-dark-blue" onClick={() => navigate("/my-appointments")}>My Appointments</button>
      </div>

      <div className="panel">
        <h5 className="fw-bold mb-3">Upcoming Appointments</h5>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Service</th><th>Date</th><th>Time</th><th>Staff</th><th>Status</th></tr></thead>
            <tbody>
              {upcoming.map((a) => (
                <tr key={a.appointmentid}>
                  <td>{a.service}</td><td>{a.date}</td><td>{a.time}</td><td>{a.staff || "To be assigned"}</td>
                  <td><span className={`badge bg-${statusClass[a.status]}`}>{a.status}</span></td>
                </tr>
              ))}
              {upcoming.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No upcoming appointments</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;

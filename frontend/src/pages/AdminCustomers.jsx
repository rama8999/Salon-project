import { useEffect, useState } from "react";
import { api } from "../api";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/customers")
      .then((res) => setCustomers(res.data.customers))
      .catch((e) => setError(e.response?.data?.message || "Could not load customers"));
  }, []);

  return (
    <div className="container py-4">
      <h2 className="page-title mb-4">Customers</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="panel">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Gender</th><th>Appointments</th><th>Account</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.userid}>
                  <td className="fw-semibold">{c.name}</td><td>{c.email}</td><td>{c.phone || "-"}</td><td>{c.address}</td>
                  <td className="text-capitalize">{c.gender || "-"}</td><td>{c.appointments}</td>
                  <td><span className={`badge bg-${c.status === "active" ? "success" : "secondary"}`}>{c.status}</span></td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan="7" className="text-center text-muted">No customers yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminCustomers;

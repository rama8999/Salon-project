import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ServiceCard from "../components/ServiceCard";
import useToast from "../components/useToast";

function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, showToast] = useToast();

  function load() {
    api.get("/admin/services")
      .then((res) => setServices(res.data.services))
      .catch(() => showToast("Could not load services", "danger"))
      .finally(() => setLoading(false));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);

  async function remove(id, name) {
    if (!window.confirm(`Delete "${name}"? Past appointments will keep its name.`)) return;
    try {
      const res = await api.delete(`/admin/service/delete/${id}`);
      showToast(res.data.message);
      load();
    } catch (e) {
      showToast(e.response?.data?.message || "Delete failed", "danger");
    }
  }

  return (
    <div className="container py-4">
      {toast}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="page-title mb-0">Manage Services</h2>
        <Link to="/add-service" className="btn-dark-blue text-decoration-none">+ Add Service</Link>
      </div>
      {loading && <p>Loading...</p>}
      <div className="row g-4">
        {services.map((s) => (
          <div className="col-md-6 col-lg-4" key={s.serviceid}>
            <ServiceCard service={s}>
              <Link to={`/edit-service/${s.serviceid}`} className="btn btn-sm btn-outline-primary me-1">Edit</Link>
              <button className="btn btn-sm btn-outline-danger" onClick={() => remove(s.serviceid, s.name)}>Delete</button>
            </ServiceCard>
            {s.status === "inactive" && <span className="badge bg-secondary mt-1">Hidden from customers</span>}
          </div>
        ))}
      </div>
      {!loading && services.length === 0 && <div className="alert alert-info">No services yet. Click "Add Service".</div>}
    </div>
  );
}

export default AdminServices;

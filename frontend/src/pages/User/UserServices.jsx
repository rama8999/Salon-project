import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchServices } from "../../store/Slices/ServiceSlice";
import ServiceCard from "../../components/ServiceCard";
import { CATEGORIES } from "../../utils";

// CUSTOMER: browse services (data comes from Redux, like Products in ecom037)
function UserServices() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.Services);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  const shown = category === "all" ? items : items.filter((s) => s.category === category);

  return (
    <div className="container py-4">
      <h2 className="page-title mb-3">Our Services</h2>

      <div className="mb-4 d-flex flex-wrap gap-2">
        {["all", ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={`btn btn-sm text-capitalize ${category === c ? "btn-dark" : "btn-outline-dark"}`}>{c}</button>
        ))}
      </div>

      {loading && <p>Loading services...</p>}
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-4">
        {shown.map((s) => (
          <div className="col-md-6 col-lg-4" key={s.serviceid}>
            <ServiceCard service={s}>
              <Link to={`/book/${s.serviceid}`} className="btn btn-sm btn-dark">Book Now</Link>
            </ServiceCard>
          </div>
        ))}
      </div>
      {!loading && shown.length === 0 && <p className="text-muted">No services in this category.</p>}
    </div>
  );
}

export default UserServices;

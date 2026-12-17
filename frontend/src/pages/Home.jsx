import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchServices } from "../store/Slices/ServiceSlice";
import ServiceCard from "../components/ServiceCard";

function Home() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.Services);
  const admin = localStorage.getItem("admin");
  const user = localStorage.getItem("user");

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  return (
    <>
      <section className="hero">
        <h1>Welcome To SalonEase</h1>
        <p>Book hair, skin, nails, makeup and spa services with your favourite stylists - in just a few clicks.</p>
        {admin ? (
          <Link to="/dashboard" className="btn btn-info btn-lg me-2">Go to Admin Dashboard</Link>
        ) : user ? (
          <Link to="/services" className="btn btn-info btn-lg me-2">Book an Appointment</Link>
        ) : (
          <>
            <Link to="/register" className="btn btn-info btn-lg me-2">Get Started</Link>
            <Link to="/login" className="btn btn-outline-light btn-lg">Login</Link>
          </>
        )}
      </section>

      <div className="container py-5">
        <h2 className="page-title text-center mb-4">Our Popular Services</h2>
        {loading && <p className="text-center">Loading services...</p>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="row g-4">
          {items.slice(0, 6).map((s) => (
            <div className="col-md-6 col-lg-4" key={s.serviceid}>
              <ServiceCard service={s} />
            </div>
          ))}
        </div>
        {!loading && !error && items.length === 0 && <p className="text-center text-muted">No services available yet.</p>}
      </div>

      <footer className="text-center py-4 text-white" style={{ background: "#0f172a" }}>
        © 2026 SalonEase. All Rights Reserved.
      </footer>
    </>
  );
}

export default Home;

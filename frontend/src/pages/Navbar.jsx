import { Link, useNavigate, useLocation } from "react-router-dom";
import { api, clearAuth } from "../api";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  // read login info on every render (the component re-renders on every page change)
  const admin = JSON.parse(localStorage.getItem("admin") || "null");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  async function logout() {
    try {
      // destroy the session on the Flask server first
      if (admin) await api.get("/admin/logout", { skipAuthRedirect: true });
      if (user) await api.get("/user/logout", { skipAuthRedirect: true });
    } catch (error) {
      console.log(error);
    } finally {
      clearAuth();
      navigate("/login");
    }
  }

  const link = (to, text) => (
    <li className="nav-item">
      <Link className={`nav-link custom-link ${location.pathname === to ? "active-link" : ""}`} to={to}>
        {text}
      </Link>
    </li>
  );

  return (
    <nav className="navbar navbar-expand-lg custom-navbar">
      <div className="container-fluid">
        <Link className="navbar-brand logo-text" to="/">
          ✂ SalonEase
        </Link>

        <button
          className="navbar-toggler bg-light"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarSupportedContent">
          <ul className="navbar-nav mb-2 mb-lg-0 align-items-lg-center">
            {link("/", "Home")}

            {/* GUEST */}
            {!admin && !user && (
              <>
                {link("/login", "Login")}
                {link("/register", "Register")}
              </>
            )}

            {/* ADMIN */}
            {admin && (
              <>
                {link("/dashboard", "Dashboard")}
                {link("/admin-services", "Services")}
                {link("/admin-staff", "Staff")}
                {link("/admin-appointments", "Appointments")}
                {link("/admin-customers", "Customers")}
                <li className="nav-item text-info ms-2 small">👤 {admin.adminname}</li>
              </>
            )}

            {/* CUSTOMER */}
            {user && (
              <>
                {link("/user-dashboard", "Dashboard")}
                {link("/services", "Services")}
                {link("/my-appointments", "My Appointments")}
                <li className="nav-item text-info ms-2 small">👤 {user.username}</li>
              </>
            )}

            {(admin || user) && (
              <li className="nav-item">
                <button className="logout-btn" onClick={logout}>
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

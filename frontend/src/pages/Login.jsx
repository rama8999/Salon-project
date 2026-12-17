import { useState } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function Login() {

  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // TOAST STATES
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  // FORM DATA
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  // ROLE
  const [role, setRole] = useState(
    location.state?.role || "user"
  );

  // HANDLE INPUT CHANGE
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // SHOW TOAST
  function showBootstrapToast(message, type = "success") {

    setToastMessage(message);
    setToastType(type);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  }

  // LOGIN FUNCTION
  async function handleSubmit(e) {

    e.preventDefault();

    try {

      const url =
        role === "admin"
          ? "http://localhost:5000/admin/login"
          : "http://localhost:5000/user/login";

      const payload = {
        email: formData.email,
        password: formData.password
      };

      console.log("Role:", role);
      console.log("Payload:", payload);
      console.log("URL:", url);

      const res = await axios.post(
        url,
        payload,
        {
          withCredentials: true
        }
      );

      console.log(res.data);

      showBootstrapToast(
        res.data.message || "Login Successful",
        "success"
      );

      // only one role can be logged in at a time
      localStorage.removeItem("admin");
      localStorage.removeItem("user");

      // ADMIN LOGIN
      if (role === "admin") {

        const adminData = res.data.admin;

        localStorage.setItem(
          "admin",
          JSON.stringify(adminData)
        );

        console.log(
          "Stored Admin:",
          JSON.parse(localStorage.getItem("admin"))
        );

      } else {

        // USER LOGIN
        localStorage.setItem(
          "user",
          JSON.stringify(res.data.user)
        );

      }

      // NAVIGATION
      setTimeout(() => {

        if (role === "admin") {
          navigate("/dashboard");
        } else {
          navigate("/user-dashboard");
        }

      }, 1500);

    } catch (error) {

      console.log("STATUS:", error.response?.status);
      console.log("DATA:", error.response?.data);
      console.log("FULL:", error.response);

      showBootstrapToast(
        error.response?.data?.message ||
        JSON.stringify(error.response?.data) ||
        "Login Failed",
        "danger"
      );

    }
  }

  return (
    <>

      {/* BOOTSTRAP 5 */}
      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css"
        rel="stylesheet"
      />

      {/* CUSTOM STYLE */}
      <style>{`

        .login-page {
          min-height: 100vh;
          background: #f1f5f9;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px 20px;
        }

        .login-card {
          width: 100%;
          max-width: 500px;
          background: white;
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }

        .login-title {
          text-align: center;
          font-size: 38px;
          font-weight: bold;
          color: #0f172a;
          margin-bottom: 35px;
        }

        .form-label {
          font-weight: 600;
          color: #334155;
        }

        .form-control {
          border-radius: 10px;
          padding: 12px;
        }

        .login-btn {
          width: 100%;
          background: #0f172a;
          color: white;
          border: none;
          padding: 14px;
          border-radius: 10px;
          font-size: 18px;
          font-weight: 600;
          transition: 0.3s;
        }

        .login-btn:hover {
          background: #38bdf8;
        }

        .register-link {
          text-align: center;
          margin-top: 20px;
          color: #64748b;
        }

        .register-link a {
          color: #38bdf8;
          text-decoration: none;
          font-weight: 600;
        }

        .forgot-link {
          color: #0d6efd;
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
        }

        .forgot-link:hover {
          text-decoration: underline;
        }

        .custom-toast {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 9999;
          min-width: 320px;
          border-radius: 12px;
        }

        @media(max-width:768px) {

          .login-card {
            padding: 25px;
          }

          .login-title {
            font-size: 30px;
          }

          .custom-toast {
            right: 10px;
            left: 10px;
            min-width: auto;
          }

        }

      `}</style>

      {/* TOAST MESSAGE */}
      {showToast && (

        <div
          className={`toast show align-items-center text-white bg-${toastType} border-0 custom-toast`}
          role="alert"
        >

          <div className="d-flex">

            <div className="toast-body">
              {toastMessage}
            </div>

            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              onClick={() => setShowToast(false)}
            ></button>

          </div>

        </div>

      )}

      {/* LOGIN PAGE */}
      <div className="login-page">

        <div className="login-card">

          {/* TITLE */}
          <h1 className="login-title">
            {role === "admin"
              ? "Admin Login"
              : "User Login"}
          </h1>

          {/* LOGIN ROLE */}
          <div className="mb-4">

            <label className="form-label d-block">
              Login As
            </label>

            <div className="form-check form-check-inline">

              <input
                className="form-check-input"
                type="radio"
                name="role"
                value="user"
                checked={role === "user"}
                onChange={(e) => setRole(e.target.value)}
              />

              <label className="form-check-label">
                User
              </label>

            </div>

            <div className="form-check form-check-inline">

              <input
                className="form-check-input"
                type="radio"
                name="role"
                value="admin"
                checked={role === "admin"}
                onChange={(e) => setRole(e.target.value)}
              />

              <label className="form-check-label">
                Admin
              </label>

            </div>

          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="mb-3">

              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control"
                name="email"
                placeholder="Enter Email"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* PASSWORD */}
            <div className="mb-3">

              <label className="form-label">
                Password
              </label>

              <div className="input-group">

                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  name="password"
                  placeholder="Enter Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <span
                  className="input-group-text bg-primary text-white"
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowPassword(!showPassword)}
                >

                  {showPassword
                    ? <FaEyeSlash />
                    : <FaEye />
                  }

                </span>

              </div>

            </div>

            {/* FORGOT PASSWORD */}
            <div className="text-end mb-4">

              <Link
                to="/forgot-password"
                state={{ role: role }}
                className="forgot-link"
              >
                Forgot Password?
              </Link>

            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-btn"
            >
              Login
            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="register-link">

            Don’t have an account?{" "}

            <Link to="/register">
              Register
            </Link>

          </div>

        </div>

      </div>

    </>
  );
}

export default Login;

import { useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";

function ForgotPassword() {

  const location = useLocation();

  // GET SELECTED ROLE
  const role = location.state?.role || "user";

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      setLoading(true);

      // SELECT API BASED ON ROLE
      const url =
        role === "admin"
          ? "http://localhost:5000/admin/forgotpassword"
          : "http://localhost:5000/user/forgotpassword";

      const res = await axios.post(
        url,
        { email },
        {
          withCredentials: true
        }
      );

      setMessage(
        res.data.message ||
        "Password reset link sent successfully!"
      );

      setEmail("");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <>

      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css"
        rel="stylesheet"
      />

      <style>{`
        .forgot-page {
          min-height: 100vh;
          background: #f1f5f9;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .forgot-card {
          width: 100%;
          max-width: 450px;
          background: white;
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }

        .forgot-title {
          text-align: center;
          font-size: 32px;
          font-weight: bold;
          color: #0f172a;
          margin-bottom: 15px;
        }

        .forgot-description {
          text-align: center;
          color: #64748b;
          margin-bottom: 30px;
        }

        .forgot-btn {
          width: 100%;
          background: #0f172a;
          color: white;
          border: none;
          padding: 13px;
          border-radius: 10px;
          font-size: 17px;
          font-weight: 600;
        }

        .forgot-btn:hover {
          background: #38bdf8;
        }

        .forgot-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>

      <div className="forgot-page">

        <div className="forgot-card">

          <h2 className="forgot-title">
            Forgot Password?
          </h2>

          {/* ROLE TITLE */}
          <h6 className="text-center text-primary mb-3">
            {role === "admin"
              ? "Admin Password Reset"
              : "User Password Reset"}
          </h6>

          <p className="forgot-description">
            Enter your registered email address.
            We will send you a password reset link.
          </p>

          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-4">

              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="forgot-btn"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

          </form>

          {/* BACK TO LOGIN */}
          <div className="text-center mt-4">

            <Link
              to="/login"
              state={{ role: role }}
              className="text-decoration-none"
            >
              Back to Login
            </Link>

          </div>

        </div>

      </div>

    </>
  );
}

export default ForgotPassword;

import { useState } from "react";
import axios from "axios";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function NewPassword() {

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // GET TOKEN FROM URL
  const token = searchParams.get("token");

  // FORM STATES
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // RESET PASSWORD FUNCTION
  async function handleSubmit(e) {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {

      setLoading(true);

      const res = await axios.post(
        `http://localhost:5000/newpassword/${encodeURIComponent(token)}`,
        {
          newpassword: newPassword,
          confirm_password: confirmPassword
        }
      );

      setMessage(
        res.data.message || "Password changed successfully!"
      );

      setNewPassword("");
      setConfirmPassword("");

      // REDIRECT TO LOGIN
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to reset password. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  return (
    <>

      {/* BOOTSTRAP */}
      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css"
        rel="stylesheet"
      />

      {/* CUSTOM CSS */}
      <style>{`

        .new-password-page {
          min-height: 100vh;
          background: #f1f5f9;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .new-password-card {
          width: 100%;
          max-width: 450px;
          background: white;
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }

        .new-password-title {
          text-align: center;
          font-size: 32px;
          font-weight: bold;
          color: #0f172a;
          margin-bottom: 15px;
        }

        .new-password-description {
          text-align: center;
          color: #64748b;
          margin-bottom: 30px;
        }

        .form-label {
          font-weight: 600;
          color: #334155;
        }

        .form-control {
          padding: 12px;
          border-radius: 10px;
        }

        .password-btn {
          width: 100%;
          background: #0f172a;
          color: white;
          border: none;
          padding: 14px;
          border-radius: 10px;
          font-size: 17px;
          font-weight: 600;
          transition: 0.3s;
        }

        .password-btn:hover {
          background: #38bdf8;
        }

        .back-login {
          text-align: center;
          margin-top: 20px;
        }

        .back-login a {
          text-decoration: none;
          font-weight: 600;
        }

      `}</style>

      <div className="new-password-page">

        <div className="new-password-card">

          <h2 className="new-password-title">
            Create New Password
          </h2>

          <p className="new-password-description">
            Enter your new password and confirm it below.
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

          {!token ? (

            <div className="alert alert-danger">
              Invalid or missing password reset token.
            </div>

          ) : (

            <form onSubmit={handleSubmit}>

              {/* NEW PASSWORD */}
              <div className="mb-3">

                <label className="form-label">
                  New Password
                </label>

                <div className="input-group">

                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />

                  <span
                    className="input-group-text bg-primary text-white"
                    style={{ cursor: "pointer" }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>

                </div>

              </div>

              {/* CONFIRM PASSWORD */}
              <div className="mb-4">

                <label className="form-label">
                  Confirm Password
                </label>

                <div className="input-group">

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />

                  <span
                    className="input-group-text bg-primary text-white"
                    style={{ cursor: "pointer" }}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>

                </div>

              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="password-btn"
                disabled={loading}
              >
                {loading ? "Updating Password..." : "Reset Password"}
              </button>

            </form>

          )}

          <div className="back-login">

            <Link to="/login">
              Back to Login
            </Link>

          </div>

        </div>

      </div>

    </>
  );
}

export default NewPassword;
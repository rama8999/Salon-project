import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api, clearAuth } from "../api";

// Asks the Flask server "is my session cookie still valid and which role am I?"
// This is the real session check - localStorage alone can be faked or can be stale.
export default function RequireRole({ role, children }) {
  const [state, setState] = useState("checking"); // checking | ok | login | other

  useEffect(() => {
    let alive = true;
    api
      .get("/auth/me", { skipAuthRedirect: true })
      .then((res) => {
        if (!alive) return;
        const data = res.data;
        if (data.role === "admin") localStorage.setItem("admin", JSON.stringify(data.admin));
        if (data.role === "user") localStorage.setItem("user", JSON.stringify(data.user));
        setState(data.role === role ? "ok" : "other:" + data.role);
      })
      .catch(() => {
        if (!alive) return;
        clearAuth();
        setState("login");
      });
    return () => { alive = false; };
  }, [role]);

  if (state === "checking") {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }
  if (state === "login") return <Navigate to="/login" replace />;
  if (state.startsWith("other:")) {
    return <Navigate to={state === "other:admin" ? "/dashboard" : "/user-dashboard"} replace />;
  }
  return children;
}

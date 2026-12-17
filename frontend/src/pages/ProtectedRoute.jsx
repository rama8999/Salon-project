import RequireRole from "../components/RequireRole";

// ADMIN pages are wrapped with this
function ProtectedRoute({ children }) {
  return <RequireRole role="admin">{children}</RequireRole>;
}

export default ProtectedRoute;

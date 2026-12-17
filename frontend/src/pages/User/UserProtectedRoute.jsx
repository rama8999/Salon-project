import RequireRole from "../../components/RequireRole";

// CUSTOMER pages are wrapped with this
function UserProtectedRoute({ children }) {
  return <RequireRole role="user">{children}</RequireRole>;
}

export default UserProtectedRoute;

import { Navigate } from "react-router-dom";

export default function RequireRole({ role, children }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user || user.role !== role) return <Navigate to="/login" />;
  return children;
}
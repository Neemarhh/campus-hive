import { Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Houses from "./pages/Houses.jsx";
import HouseDetails from "./pages/HouseDetails.jsx";
import AgentDashboard from "./pages/AgentDashboard.jsx";
import RequireRole from "./components/RequireRole.jsx";
import AddHouse from "./pages/Addhouse.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/houses" element={<Houses />} />
      <Route path="/houses/:id" element={<HouseDetails />} />
      <Route
        path="/agent"
        element={
          <RequireRole role="agent">
            <AgentDashboard />
          </RequireRole>
        }
      />
      <Route
       path="/agent/add"
       element={
         <RequireRole role="agent">
            <AddHouse />
         </RequireRole>
        }
      />
      <Route path="/admin" element={<h1>Admin pages coming soon</h1>} />
    </Routes>
  );
}
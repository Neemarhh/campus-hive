import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import RegisterAgent from "./pages/RegisterAgent.jsx";
import Houses from "./pages/Houses.jsx";
import HouseDetails from "./pages/HouseDetails.jsx";
import AgentDashboard from "./pages/AgentDashboard.jsx";
import AddHouse from "./pages/AddHouse.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import LandlordConfirm from "./pages/LandlordConfirm.jsx";
import RequireRole from "./components/RequireRole.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register-agent" element={<RegisterAgent />} />
      <Route path="/houses" element={<Houses />} />
      <Route path="/houses/:id" element={<HouseDetails />} />
      <Route path="/agent" element={<RequireRole role="agent"><AgentDashboard /></RequireRole>} />
      <Route path="/agent/add" element={<RequireRole role="agent"><AddHouse /></RequireRole>} />
      <Route path="/admin" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
      <Route path="/landlord/:token" element={<LandlordConfirm />} />
    </Routes>
  );
}
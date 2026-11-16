import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Houses from "./pages/Houses.jsx";
import HouseDetails from "./pages/HouseDetails.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/houses" element={<Houses />} />
      <Route path="/houses/:id" element={<HouseDetails />} />
    </Routes>
  );
}
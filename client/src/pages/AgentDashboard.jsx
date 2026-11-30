import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api.js";
import { roomLabel } from "../roomLabel.js";

const statusText = {
  waiting_landlord: "Waiting for the landlord to confirm",
  under_review: "Under admin review",
  approved: "Live",
  rejected: "Rejected",
};

const emptyTenant = { name: "", email: "", phone: "", rentDueDate: "" };

export default function AgentDashboard() {
  const [houses, setHouses] = useState([]);
  const [openRoom, setOpenRoom] = useState(null);
  const [tenant, setTenant] = useState(emptyTenant);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/houses/mine");
      setHouses(res.data);
    } catch {
      navigate("/login");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markVacant = async (roomId) => {
    await api.patch(`/rooms/${roomId}/status`, { status: "vacant" });
    load();
  };

  const markTaken = async (roomId) => {
    try {
      await api.patch(`/rooms/${roomId}/status`, {
        status: "taken",
        tenant: { name: tenant.name, email: tenant.email, phone: tenant.phone },
        rentDueDate: tenant.rentDueDate,
      });
      setOpenRoom(null);
      setTenant(emptyTenant);
      setMessage("");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleChange = (e) =>
    setTenant({ ...tenant, [e.target.name]: e.target.value });

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div>
      <button onClick={logout}>Log out</button>
      <h1>My listings</h1>
      <Link to="/agent/add">+ Add a house</Link>

      {houses.length === 0 && <p>You have not listed any houses yet.</p>}

      {houses.map((h) => (
        <div key={h._id}>
          <h2>{h.name}</h2>
          <p>{h.address}</p>
          <p>Status: {statusText[h.status]}</p>
          {h.status === "rejected" && h.adminReview?.note && (
            <p>Reason: {h.adminReview.note}</p>
          )}

          <h3>Rooms</h3>
          {h.rooms.map((r) => (
            <div key={r._id}>
              <p>
                {roomLabel(r)} · ₦{r.price.toLocaleString()} ·{" "}
                {r.status === "taken" ? "Taken" : "Vacant"}
              </p>

              {r.status === "taken" ? (
                <>
                  {r.tenant?.name && <p>Tenant: {r.tenant.name}</p>}
                  <button onClick={() => markVacant(r._id)}>Mark vacant</button>
                </>
              ) : openRoom === r._id ? (
                <div>
                  <input name="name" placeholder="Tenant name" value={tenant.name} onChange={handleChange} />
                  <input name="email" placeholder="Tenant email" value={tenant.email} onChange={handleChange} />
                  <input name="phone" placeholder="Tenant phone" value={tenant.phone} onChange={handleChange} />
                  <label>Rent due date</label>
                  <input name="rentDueDate" type="date" value={tenant.rentDueDate} onChange={handleChange} />
                  <button onClick={() => markTaken(r._id)}>Save</button>
                  <button onClick={() => setOpenRoom(null)}>Cancel</button>
                  {message && <p>{message}</p>}
                </div>
              ) : (
                <button onClick={() => { setOpenRoom(r._id); setMessage(""); }}>
                  Mark taken
                </button>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
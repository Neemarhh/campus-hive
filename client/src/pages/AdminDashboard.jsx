import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";
import { roomLabel } from "../roomLabel.js";

const emptyChecklist = {
  documentMatches: false,
  addressMatches: false,
  picturesReal: false,
  feesComplete: false,
};

const labels = {
  documentMatches: "Ownership document matches the landlord",
  addressMatches: "Address matches the map pin",
  picturesReal: "Pictures look real and match the house",
  feesComplete: "Rent, fee and what the fee covers are complete",
};

export default function AdminDashboard() {
  const [houses, setHouses] = useState([]);
  const [checks, setChecks] = useState({});
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/admin/pending");
      setHouses(res.data);
    } catch {
      navigate("/login");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleCheck = (id, key) => {
    const current = checks[id] || emptyChecklist;
    setChecks({ ...checks, [id]: { ...current, [key]: !current[key] } });
  };

  const decide = async (id, decision) => {
    try {
      const res = await api.post(`/admin/houses/${id}/decision`, {
        decision,
        checklist: checks[id] || emptyChecklist,
        note: notes[id] || "",
      });
      setMessage(res.data.message);
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div>
      <button onClick={logout}>Log out</button>
      <h1>Houses waiting for review</h1>
      {message && <p><b>{message}</b></p>}
      {houses.length === 0 && <p>Nothing is waiting for review.</p>}

      {houses.map((h) => (
        <div key={h._id}>
          <h2>{h.name}</h2>
          <img src={h.images[0]} alt={h.name} width="300" />
          <p>{h.address} · {h.distanceKm} km from {h.school}</p>
          <p>Agent: {h.agent?.name} · {h.agent?.phone} · {h.agent?.email}</p>

          <h3>Landlord (private)</h3>
          <p>{h.landlord?.name} · {h.landlord?.email} · {h.landlord?.phone}</p>
          <p>
            Ownership document:{" "}
            <a href={h.ownershipDocument} target="_blank" rel="noreferrer">open</a>
          </p>
          <img src={h.ownershipDocument} alt="Ownership document" width="300" />

          <h3>Listing</h3>
          <p>Fee: ₦{h.fee.toLocaleString()} ({h.feeCovers.join(", ")})</p>
          <p>Facilities: {h.facilities.join(", ")}</p>
          <ul>
            {h.rooms.map((r) => (
              <li key={r._id}>{roomLabel(r)} · ₦{r.price.toLocaleString()}</li>
            ))}
          </ul>

          <h3>Checklist</h3>
          {Object.keys(labels).map((key) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={(checks[h._id] || emptyChecklist)[key]}
                onChange={() => toggleCheck(h._id, key)}
              />{" "}
              {labels[key]}
            </label>
          ))}

          <textarea
            placeholder="Note (required if you reject)"
            value={notes[h._id] || ""}
            onChange={(e) => setNotes({ ...notes, [h._id]: e.target.value })}
          />

          <button onClick={() => decide(h._id, "approve")}>Approve</button>
          <button onClick={() => decide(h._id, "reject")}>Reject</button>
          <hr />
        </div>
      ))}
    </div>
  );
}
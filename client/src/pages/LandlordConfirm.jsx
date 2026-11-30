import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api.js";
import { roomLabel } from "../roomLabel.js";

export default function LandlordConfirm() {
  const { token } = useParams();
  const [house, setHouse] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    api
      .get(`/landlord/${token}`)
      .then((res) => setHouse(res.data))
      .catch((err) => setError(err.response?.data?.message || "Something went wrong"));
  }, [token]);

  const respond = async (decision) => {
    try {
      const res = await api.post(`/landlord/${token}/respond`, { decision });
      setDone(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  if (done) return <div><h1>Campus Hive</h1><p>{done}</p></div>;
  if (error) return <div><h1>Campus Hive</h1><p>{error}</p></div>;
  if (!house) return <p>Loading...</p>;

  return (
    <div>
      <h1>Please confirm this listing</h1>
      <img src={house.images[0]} alt={house.name} width="400" />
      <h2>{house.name}</h2>
      <p>{house.address}</p>
      <p>Listed by: {house.agent?.name} ({house.agent?.phone})</p>
      <p>Fee: ₦{house.fee.toLocaleString()} ({house.feeCovers.join(", ")})</p>
      <h3>Rooms</h3>
      <ul>
        {house.rooms.map((r, i) => (
          <li key={i}>{roomLabel(r)} · ₦{r.price.toLocaleString()}</li>
        ))}
      </ul>
      <p>If you did not authorise this listing, choose Deny.</p>
      <button onClick={() => respond("confirm")}>Confirm, this is correct</button>
      <button onClick={() => respond("deny")}>Deny</button>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import api from "../api.js";
import { roomLabel } from "../roomLabel.js";

const pin = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function HouseDetails() {
  const { id } = useParams();
  const [house, setHouse] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/houses/${id}`)
      .then((res) => setHouse(res.data))
      .catch((err) => {
        if (err.response?.status === 401) navigate("/login");
        else setError("House not found");
      });
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!house) return <p>Loading...</p>;

  const phone = house.agent?.phone || "";
  const whatsapp = phone.replace(/^0/, "234");

  return (
    <div>
      <Link to="/houses">← Back to all houses</Link>

      <img src={house.images[0]} alt={house.name} width="500" />
      <h1>{house.name}</h1>
      <p>{house.address}</p>
      <p>{house.distanceKm} km from {house.school}</p>

      <h2>What you're getting</h2>
      <ul>
        {house.facilities.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <h2>Fee</h2>
      <p>₦{house.fee.toLocaleString()} one-time fee, covering: {house.feeCovers.join(", ")}</p>

      <h2>Rooms</h2>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Rent</th>
            <th>Rent + fee</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {house.rooms.map((r) => (
            <tr key={r._id}>
              <td>{roomLabel(r)}</td>
              <td>₦{r.price.toLocaleString()}</td>
              <td>₦{(r.price + house.fee).toLocaleString()}</td>
              <td>{r.status === "vacant" ? "Vacant" : "Taken"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Your agent</h2>
      <p>{house.agent?.name}</p>
      <a href={`tel:${phone}`}>Call</a> |{" "}
      <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>

      <h2>Location</h2>
      <MapContainer center={[house.lat, house.lng]} zoom={15} style={{ height: "300px", width: "100%" }}>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <Marker position={[house.lat, house.lng]} icon={pin}>
          <Popup>{house.name}</Popup>
        </Marker>
      </MapContainer>
      <p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${house.lat},${house.lng}`}
          target="_blank"
          rel="noreferrer"
        >
          Get directions
        </a>
      </p>
    </div>
  );
}
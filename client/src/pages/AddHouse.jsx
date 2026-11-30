import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import api from "../api.js";
import { SCHOOLS, distanceKm } from "../schools.js";

const pin = L.icon({ iconUrl: markerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

const FACILITIES = [
  "24-hour light", "Generator provided", "Light from national grid only",
  "Water available", "Borehole water available",
  "High security", "Gateman", "CCTV",
  "Parking space", "Common room", "Garden", "Study garden", "Shared kitchen",
];
const FEE_COVERS = ["Agent fee", "Security", "Maintenance", "Light fee"];
const ROOM_TYPES = ["self-contain", "single room", "shared room", "other"];

function ClickToPlace({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function Recenter({ focus }) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.setView(focus, 16);
  }, [focus]);
  return null;
}

export default function AddHouse() {
  const [form, setForm] = useState({
    name: "", address: "", school: SCHOOLS[0].name, image: "", fee: "",
    landlordName: "", landlordEmail: "", landlordPhone: "", document: "",
  });
  const [facilities, setFacilities] = useState([]);
  const [feeCovers, setFeeCovers] = useState([]);
  const [rooms, setRooms] = useState([{ type: "self-contain", price: "", peoplePerRoom: 1 }]);
  const [position, setPosition] = useState(null);
  const [focus, setFocus] = useState(null);
  const [mapMessage, setMapMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const school = SCHOOLS.find((s) => s.name === form.school);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggle = (list, setList, item) =>
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);

  const updateRoom = (i, field, value) =>
    setRooms(rooms.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));

  const findAddress = async () => {
    if (!form.address.trim()) return;
    const q = `${form.address}, ${school.city}, Nigeria`;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (data.length === 0) {
        setMapMessage("We couldn't find that street. Please tap the map where the house is.");
        return;
      }
      const p = { lat: Number(data[0].lat), lng: Number(data[0].lon) };
      setPosition(p);
      setFocus([p.lat, p.lng]);
      setMapMessage("Pin placed from the address. You can tap the map to move it.");
    } catch {
      setMapMessage("The search didn't work. Please tap the map where the house is.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!position) return setError("Please tap the map to place the pin");
    try {
      await api.post("/houses", {
        name: form.name,
        address: form.address,
        school: form.school,
        distanceKm: distanceKm(position.lat, position.lng, school.lat, school.lng),
        lat: position.lat,
        lng: position.lng,
        facilities,
        feeCovers,
        images: [form.image],
        fee: Number(form.fee) || 0,
        landlord: { name: form.landlordName, email: form.landlordEmail, phone: form.landlordPhone },
        ownershipDocument: form.document,
        rooms: rooms.map((r) => ({
          type: r.type,
          price: Number(r.price),
          peoplePerRoom: r.type === "shared room" ? Number(r.peoplePerRoom) || 2 : 1,
        })),
      });
      navigate("/agent");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div>
      <Link to="/agent">← Back to my listings</Link>
      <h1>Add a house</h1>

      <form onSubmit={handleSubmit}>
        <h2>House details</h2>
        <input name="name" placeholder="House name" value={form.name} onChange={handleChange} required />
        <input
          name="address"
          placeholder="Address or street (e.g. Ilorin Road, Marafa)"
          value={form.address}
          onChange={handleChange}
          onBlur={findAddress}
          required
        />
        <select name="school" value={form.school} onChange={handleChange}>
          {SCHOOLS.map((s) => <option key={s.name}>{s.name}</option>)}
        </select>
        <input name="image" placeholder="Picture link (upload comes later)" value={form.image} onChange={handleChange} required />

        <h2>Location</h2>
        <button type="button" onClick={findAddress}>Search the address again</button>
        {mapMessage && <p><b>{mapMessage}</b></p>}
        <MapContainer center={[school.lat, school.lng]} zoom={14} style={{ height: "300px", width: "100%" }}>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <ClickToPlace onPick={(lat, lng) => setPosition({ lat, lng })} />
          <Recenter focus={focus} />
          {position && <Marker position={[position.lat, position.lng]} icon={pin} />}
        </MapContainer>
        {position && (
          <p>About {distanceKm(position.lat, position.lng, school.lat, school.lng)} km from {school.name}</p>
        )}

        <h2>What students get</h2>
        {FACILITIES.map((f) => (
          <label key={f}>
            <input type="checkbox" checked={facilities.includes(f)} onChange={() => toggle(facilities, setFacilities, f)} /> {f}
          </label>
        ))}

        <h2>Fee</h2>
        <input name="fee" type="number" placeholder="Fee amount (₦)" value={form.fee} onChange={handleChange} />
        <p>The fee covers:</p>
        {FEE_COVERS.map((f) => (
          <label key={f}>
            <input type="checkbox" checked={feeCovers.includes(f)} onChange={() => toggle(feeCovers, setFeeCovers, f)} /> {f}
          </label>
        ))}

        <h2>Rooms</h2>
        {rooms.map((r, i) => (
          <div key={i}>
            <select value={r.type} onChange={(e) => updateRoom(i, "type", e.target.value)}>
              {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            {r.type === "shared room" && (
              <input
                type="number" min="2" placeholder="People per room"
                value={r.peoplePerRoom}
                onChange={(e) => updateRoom(i, "peoplePerRoom", e.target.value)}
                required
              />
            )}
            <input
              type="number"
              placeholder={r.type === "shared room" ? "Rent per person (₦)" : "Rent (₦)"}
              value={r.price}
              onChange={(e) => updateRoom(i, "price", e.target.value)}
              required
            />
            {rooms.length > 1 && (
              <button type="button" onClick={() => setRooms(rooms.filter((_, idx) => idx !== i))}>Remove</button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setRooms([...rooms, { type: "single room", price: "", peoplePerRoom: 1 }])}>
          Add another room
        </button>

        <h2>Landlord (private, only the admin sees this)</h2>
        <input name="landlordName" placeholder="Landlord's name" value={form.landlordName} onChange={handleChange} />
        <input name="landlordEmail" type="email" placeholder="Landlord's email" value={form.landlordEmail} onChange={handleChange} required />
        <input name="landlordPhone" placeholder="Landlord's phone" value={form.landlordPhone} onChange={handleChange} />
        <input name="document" placeholder="Ownership document link (upload comes later)" value={form.document} onChange={handleChange} required />

        <button type="submit">Submit for confirmation</button>
        {error && <p>{error}</p>}
      </form>
    </div>
  );
}
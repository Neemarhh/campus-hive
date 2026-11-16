import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";

export default function Houses() {
  const [houses, setHouses] = useState([]);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "", maxDistance: "", minPrice: "", maxPrice: "", type: "", availability: "",
  });
  const navigate = useNavigate();

  const loadHouses = async (activeFilters) => {
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      const res = await api.get("/houses", { params });
      setHouses(res.data);
      setError("");
    } catch (err) {
      if (err.response?.status === 401) navigate("/login");
      else setError("Could not load houses");
    }
  };

  useEffect(() => {
    loadHouses(filters);
  }, []);

  const handleChange = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  const clearFilters = () => {
    const empty = { search: "", maxDistance: "", minPrice: "", maxPrice: "", type: "", availability: "" };
    setFilters(empty);
    loadHouses(empty);
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div>
      <button onClick={logout}>Log out</button>
      <h1>Find a room</h1>

      <div>
        <input name="search" placeholder="Search name or address" value={filters.search} onChange={handleChange} />
        <select name="maxDistance" value={filters.maxDistance} onChange={handleChange}>
          <option value="">Any distance</option>
          <option value="1">Within 1 km</option>
          <option value="2">Within 2 km</option>
          <option value="5">Within 5 km</option>
        </select>
        <input name="minPrice" type="number" placeholder="Min price" value={filters.minPrice} onChange={handleChange} />
        <input name="maxPrice" type="number" placeholder="Max price" value={filters.maxPrice} onChange={handleChange} />
        <select name="type" value={filters.type} onChange={handleChange}>
          <option value="">Any room type</option>
          <option value="self-contain">Self-contain</option>
          <option value="single room">Single room</option>
          <option value="shared room">Shared room</option>
        </select>
        <select name="availability" value={filters.availability} onChange={handleChange}>
          <option value="">Vacant or taken</option>
          <option value="vacant">Vacant only</option>
        </select>
        <button onClick={() => loadHouses(filters)}>Search</button>
        <button onClick={clearFilters}>Clear</button>
      </div>

      {error && <p>{error}</p>}
      {houses.length === 0 && !error && <p>No houses match your search.</p>}

      {houses.map((h) => {
        const prices = h.rooms.map((r) => r.price);
        const vacant = h.rooms.filter((r) => r.status === "vacant").length;
        return (
          <div key={h._id}>
            <img src={h.images[0]} alt={h.name} width="300" />
            <h3>{h.name}</h3>
            <p>{h.address}</p>
            <p>{h.distanceKm} km from {h.school}</p>
            <p>
              {prices.length
                ? `From ₦${Math.min(...prices).toLocaleString()} · ${vacant} vacant room(s)`
                : "No rooms listed"}
            </p>
            <p>Fee: ₦{h.fee.toLocaleString()} ({h.feeCovers.join(", ")})</p>
            <Link to={`/houses/${h._id}`}>View details</Link>
          </div>
        );
      })}
    </div>
  );
}
import { useState } from "react";
import PropertyCard from "../components/PropertyCard.jsx";

import { CATEGORIES } from "../constants.js";

export default function Properties({ data, onSelect, filter }) {
  const [search, setSearch] = useState(filter.search);
  const [city, setCity] = useState(filter.city);
  const [category, setCategory] = useState(filter.category);
  const cities = ["All", ...new Set(data.pr.map((p) => p.c))];

  const matches = data.pr.filter(
    (p) => (city === "All" || p.c === city) &&
      (category === "All" || (p.k || CATEGORIES[0]) === category) && `${p.t} ${p.c}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="sec">
      <div className="w">
        <h2>Properties</h2>
        <input placeholder="Search by area or city" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {["All", ...CATEGORIES].map((name) => <option key={name}>{name}</option>)}
        </select>
        <div className="chips">
          {cities.map((name) => (
            <button key={name} className={`chip ${name === city ? "on" : ""}`} onClick={() => setCity(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="grid">
          {matches.map((p) => (
            <PropertyCard key={p.id} property={p} data={data} index={data.pr.indexOf(p)} onSelect={onSelect} />
          ))}
        </div>
        {!matches.length && <p className="mu">No listings match. Try another city.</p>}
      </div>
    </section>
  );
}

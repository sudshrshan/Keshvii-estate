import { Hero, Highlights } from "../components/Landing.jsx";
import { useState } from "react";
import PropertyCard from "../components/PropertyCard.jsx";
import Contact from "./Contact.jsx";

function Notices({ notices }) {
  return (
    <section className="sec">
      <div className="w">
        <h2>Latest updates</h2>
        {notices.map((notice) => (
          <div className="nt" key={notice.id}>
            <b>{notice.t}</b>
            <br />
            <small>{notice.by} · {new Date(notice.ts).toLocaleDateString("en-IN")}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function EmiCalculator({ properties }) {
  const [rate, setRate] = useState(properties[0]?.r || 0);
  const [area, setArea] = useState(1000);
  const total = Math.round(rate * area);
  const money = (value) => "₹" + Math.round(value).toLocaleString("en-IN");

  return (
    <section className="sec">
      <div className="w pan">
        <h2>Plot price and EMI</h2>
        <label>Project</label>
        <select onChange={(e) => setRate(+e.target.value)}>
          {properties.map((p) => (
            <option key={p.id} value={p.r}>{p.t}, {p.c}</option>
          ))}
        </select>
        <label>Plot area (sq.ft)</label>
        <input type="number" value={area} onChange={(e) => setArea(e.target.value)} />
        <div className="pr">Total {money(total)}</div>
        <p>50% at registry {money(total / 2)}, then {money(total / 48)} a month for 24 months</p>
      </div>
    </section>
  );
}

export default function Home({ data, onSelect, noticesOnly, onSearch }) {
  const notices = [...data.no].sort((a, b) => b.ts - a.ts);
  if (noticesOnly) return <Notices notices={notices} />;

  const featured = [...data.pr].sort((a, b) => b.ts - a.ts).slice(0, 6);

  return (
    <>
      <Hero settings={data.st} onSearch={onSearch} />
      <div className="tick">
        <span>{notices.slice(0, 4).map((n) => "✦ " + n.t).join("  ")}</span>
      </div>

      <section className="sec">
        <div className="w">
          <h2>Featured properties</h2>
          <div className="grid">
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} data={data} index={data.pr.indexOf(p)} onSelect={onSelect} />
            ))}
          </div>
        </div>
      </section>

      <Highlights data={data} onSearch={onSearch} />
      <EmiCalculator properties={data.pr} />
      <Notices notices={notices.slice(0, 3)} />
      <Contact />
    </>
  );
}

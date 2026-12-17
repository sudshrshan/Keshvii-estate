import { useEffect, useRef, useState } from "react";
import { fields } from "../api.js";
import { CATEGORIES, CITIES } from "../constants.js";

export function Hero({ settings, onSearch }) {
  return (
    <section className="hero">
      <i className="orb" />
      <div className="w hg">
        <div>
          <h1>{settings.h1}</h1>
          <p>{settings.sub}</p>
          <form className="srch" onSubmit={(event) => onSearch(fields(event))}>
            <select name="category">
              {["All", ...CATEGORIES].map((name) => <option key={name}>{name}</option>)}
            </select>
            <select name="city">
              {["All", ...CITIES].map((name) => <option key={name}>{name}</option>)}
            </select>
            <input name="search" placeholder="Area or keyword" />
            <button className="btn au">Search</button>
          </form>
        </div>
        <div className="stage">
          <i className="ring" />
          <i className="ring r2" />
          <div className="lgb"><i className="lg" /></div>
        </div>
      </div>
      <svg viewBox="0 0 1100 120" preserveAspectRatio="none">
        <path d="M0 120V80l60-10 40 14 70-30 50 20 90-34 60 22 80-26 70 18 90-30 60 22 80-14 70 20 90-26 60 12 80-8 50 14v66z" fill="#c9a656" opacity=".25" />
        <path d="M0 120V96l80-16 70 12 90-24 70 16 100-26 80 18 90-12 70 14 90-22 80 16 80-10 70 12 90-18 60 10v58z" fill="#faf8f4" />
      </svg>
    </section>
  );
}

// Counts up from zero when it scrolls into view.
function Counter({ to }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / 1600);
        setValue(Math.round(to * (1 - (1 - progress) ** 3)));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [to]);

  return <b className="cnt" ref={ref}>{value}</b>;
}

const REASONS = [
  ["Registry-first deals", "Selected projects offer registry at 50% down payment with a 2-year EMI plan."],
  ["Your own advisor", "Every listing names the advisor who added it. Call or chat with them directly."],
  ["Free site visits", "See the plot before you pay. Ask your advisor to book a slot."],
  ["Approved projects", "Look for the VDA approved badge on listings."],
];

const SERVICES = [
  ["Buy a plot", "Browse approved plots and meet your advisor on site.", "properties", "#0a4932", "#1e6b4e"],
  ["Sell your property", "List with us and reach buyers across five cities.", "contact", "#12503a", "#6b8f4e"],
  ["Easy EMI plans", "Plan your payments with our price and EMI tool below.", "contact", "#1c3f4d", "#4f7d8f"],
];

export function Highlights({ data, onSearch }) {
  const stats = [
    [data.pr.length, "Properties listed"],
    [data.pr.filter((p) => p.s).length, "Properties sold"],
    [data.emp.length, "Advisors"],
    [CITIES.length, "Cities"],
  ];

  return (
    <>
      <section className="sec" style={{ background: "var(--cd)" }}>
        <div className="w">
          <h2>Browse by category</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
            {CATEGORIES.map((name) => (
              <a className="cat" key={name} onClick={() => onSearch({ category: name })} href="#properties">
                <b>{data.pr.filter((p) => (p.k || CATEGORIES[0]) === name).length}</b>
                <span>{name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w dg2">
          <div>
            <h2>Why families choose {data.st.name}</h2>
            <p className="mu">Buying land is a big decision. We keep it clear and unhurried.</p>
          </div>
          <div className="why">
            {REASONS.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <span className="mu">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="w st">
          {stats.map(([count, label]) => (
            <div key={label}><Counter to={count} />{label}</div>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="w">
          <h2>Our services</h2>
          <div className="grid">
            {SERVICES.map(([title, text, page, from, to]) => (
              <div className="svc" key={title} style={{ "--c1": from, "--c2": to }}>
                <h3>{title}</h3>
                <span>{text}</span>
                <a href={"#" + page}>Learn more</a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

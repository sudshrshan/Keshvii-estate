import { call, chat } from "../actions.js";

export function imageFor(property, all) {
  const index = all.findIndex((item) => item.id === property.id);
  return property.im?.[0] || `/img/card-${(Math.max(0, index) % 5) + 1}.jpg`;
}

export default function PropertyCard({ property, data, onSelect, index }) {
  return (
    <div className="card" style={{ "--i": index % 9 }}>
      <div className="im" style={{ backgroundImage: `url(${imageFor(property, data.pr)})` }} onClick={() => onSelect(property)}>
        <span className="bg">{property.c}</span>
        {!!property.v && <span className="bg v">VDA approved</span>}
        {!!property.s && <b className="sold">SOLD</b>}
      </div>
      <div className="bd">
        <h3>{property.t}</h3>
        <div className="pr">{property.p}</div>
        <div className="mu" style={{ fontSize: ".88rem" }}>{property.k || property.rd}</div>
        <div style={{ marginTop: "auto", display: "flex", gap: 6, paddingTop: 8, flexWrap: "wrap" }}>
          <button className="btn sm" onClick={() => onSelect(property)}>Details</button>
          <button className="btn sm au" onClick={() => call(property, data)}>Call</button>
          <button className="btn sm wa" onClick={() => chat(property, data)}>Chat</button>
        </div>
      </div>
    </div>
  );
}

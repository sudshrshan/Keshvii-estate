import { useState } from "react";
import { advisorFor, call, chat } from "../actions.js";
import { imageFor } from "./PropertyCard.jsx";

export default function Details({ property, data, onClose }) {
  const advisor = advisorFor(property, data);
  const [photo, setPhoto] = useState(imageFor(property, data.pr));
  const facts = [
    property.k,
    property.a && `${property.a} ${property.u}`,
    property.f && `${property.f} facing`,
    property.b,
    property.fl && `Floor ${property.fl}`,
    property.n && `Negotiable: ${property.n}`,
    property.rg,
  ].filter(Boolean);

  return (
    <div id="md" className="on">
      <div className="pan">
        <button className="btn sm" onClick={onClose}>Close</button>
        <div className="gal" style={{ backgroundImage: `url(${photo})` }} />
        {property.im?.length > 1 && (
          <div className="th">
            {property.im.map((url, i) => (
              <i key={i} style={{ backgroundImage: `url(${url})` }} onClick={() => setPhoto(url)} />
            ))}
          </div>
        )}
        <h2>{property.t}</h2>
        <div className="pr">{property.p}</div>
        <p><b>Road:</b> {property.rd || "On request"}</p>
        <p><b>Nearby:</b> {property.l || "On request"}</p>
        <p className="mu">{facts.join(" · ")}</p>
        {/^https?:/.test(property.m) && <p><a href={property.m} target="_blank" rel="noopener">Open map pin</a></p>}
        <p>{property.d}</p>
        <p><b>Your advisor: {advisor.name}</b></p>
        <button className="btn au" onClick={() => call(property, data)}>Call now</button>{" "}
        <button className="btn wa" onClick={() => call(property, data, true)}>WhatsApp</button>{" "}
        <button className="btn" onClick={() => chat(property, data)}>Chat</button>
      </div>
    </div>
  );
}

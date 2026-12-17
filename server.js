const express = require("express"), path = require("path"), fs = require("fs"), crypto = require("crypto");
const env = process.env, app = express(), PORT = env.PORT || 4000;
const DB = path.join(__dirname, "data", "db.json");
const hash = (p, s = crypto.randomBytes(16).toString("hex")) => s + ":" + crypto.scryptSync(String(p), s, 32).toString("hex");
const same = (p, h) => hash(p, h.split(":")[0]) === h;

if (!fs.existsSync(DB)) {
  const seed = require("./data/seed.json");
  seed.emp.forEach(e => { e.pass = hash(e.pass); });
  fs.writeFileSync(DB, JSON.stringify(seed));
}
const db = JSON.parse(fs.readFileSync(DB));
const save = () => { fs.writeFileSync(DB + ".tmp", JSON.stringify(db)); fs.renameSync(DB + ".tmp", DB); };
const sessions = new Map(), otps = new Map(), tries = new Map();
const str = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const safe = (v, n) => str(v, n).replace(/[<>"'`\\]/g, "");
const uid = p => p + Date.now() + crypto.randomInt(1000);
const fail = (code, msg) => { throw Object.assign(new Error(msg), { status: code }); };
const log = (t, u, x) => { db.lg.push({ t, u, x, ts: Date.now() }); db.lg = db.lg.slice(-500); };

if (env.NODE_ENV === "production" && (!env.ADMIN_PASS || env.ADMIN_PASS === "change-me")) throw new Error("Set a strong ADMIN_PASS in .env");
app.set("trust proxy", "loopback");
app.use(express.json({ limit: "6mb" }));
app.use(express.static(path.join(__dirname, "dist")));
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  req.sid = (req.headers.cookie || "").match(/(?:^|; )sid=([a-f0-9]+)/)?.[1];
  const s = sessions.get(req.sid);
  if (s && s.exp > Date.now() && !(s.role === "employee" && !db.emp.some(e => e.id === s.id && !e.off))) req.me = s;
  next();
});
const only = (...roles) => (req, res, next) =>
  req.me && roles.includes(req.me.role) ? next() : res.status(req.me ? 403 : 401).json({ error: "You are not allowed to do this. Please sign in." });
const staff = only("admin", "employee"), admin = only("admin");

function login(res, role, u) {
  if (!u) fail(401, "No matching account.");
  if (u.off) fail(403, "This account is suspended.");
  const sid = crypto.randomBytes(32).toString("hex"), id = u.id || u.phone || u.email;
  sessions.set(sid, { role, id, name: u.name, exp: Date.now() + 864e5 });
  res.cookie("sid", sid, { httpOnly: true, sameSite: "lax", secure: env.NODE_ENV === "production", maxAge: 864e5 });
  log("in", u.name, role); save();
  res.json({ name: u.name });
}
function customer(key, value, name) {
  let c = db.cus.find(x => x[key] === value);
  if (!c) { c = { id: value, [key]: value, name: name || "Customer " + value.slice(-4) }; db.cus.push(c); }
  return c;
}

// ---------- Auth ----------
app.get("/api/config", (req, res) => res.json({ googleClientId: env.GOOGLE_CLIENT_ID || "" }));

app.post("/api/auth/otp/send", async (req, res) => {
  const phone = str(req.body.phone), role = req.body.role === "employee" ? "employee" : "customer";
  if (!/^\d{10}$/.test(phone)) fail(400, "Enter a 10-digit mobile number.");
  if (role === "employee" && !db.emp.some(e => e.phone === phone)) fail(404, "This mobile is not registered by the admin.");
  if (otps.get(phone)?.sent > Date.now() - 30000) fail(429, "Wait 30 seconds before asking for another OTP.");
  const code = String(crypto.randomInt(100000, 1000000));
  otps.set(phone, { code, role, name: safe(req.body.name, 60), sent: Date.now(), n: 0 });
  if (env.SMS_WEBHOOK) {
    const r = await fetch(env.SMS_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, otp: code }) });
    if (!r.ok) fail(502, "The SMS could not be sent.");
  } else if (env.NODE_ENV !== "production") console.log(`OTP for ${phone}: ${code}`);
  else fail(503, "SMS is not set up.");
  res.json({ ok: true });
});

app.post("/api/auth/otp/verify", (req, res) => {
  const phone = str(req.body.phone), o = otps.get(phone);
  if (!o || Date.now() - o.sent > 3e5 || ++o.n > 5) fail(401, "OTP expired. Ask for a new one.");
  if (str(req.body.code) !== o.code) fail(401, "Wrong OTP.");
  otps.delete(phone);
  login(res, o.role, o.role === "employee" ? db.emp.find(e => e.phone === phone) : customer("phone", phone, o.name));
});

app.post("/api/auth/password", (req, res) => {
  const t = tries.get(req.ip) || { n: 0, at: Date.now() };
  if (Date.now() - t.at > 9e5) Object.assign(t, { n: 0, at: Date.now() });
  tries.set(req.ip, t);
  if (++t.n > 10) fail(429, "Too many attempts. Try again in 15 minutes.");
  const id = str(req.body.id), pass = str(req.body.password);
  if (req.body.role === "admin")
    return login(res, "admin", id === (env.ADMIN_ID || "HR-ADMIN") && pass === (env.ADMIN_PASS || "keshavvi2026") && { id, name: "Admin" });
  login(res, "employee", db.emp.find(e => e.id.toLowerCase() === id.toLowerCase() && same(pass, e.pass)));
});

// Verifies the Google ID token: signature, issuer, audience and expiry.
let certs = { keys: [], at: 0 };
async function google(token) {
  if (!env.GOOGLE_CLIENT_ID) fail(503, "Google sign-in is not set up.");
  const [h, p, sig] = str(token, 5000).split(".");
  if (!sig) fail(401, "Invalid Google token.");
  const dec = x => JSON.parse(Buffer.from(x, "base64url"));
  if (Date.now() - certs.at > 36e5) certs = { ...(await (await fetch("https://www.googleapis.com/oauth2/v3/certs")).json()), at: Date.now() };
  const head = dec(h), c = dec(p), jwk = certs.keys.find(k => k.kid === head.kid);
  const ok = jwk && head.alg === "RS256" && crypto.verify("RSA-SHA256", Buffer.from(h + "." + p), crypto.createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(sig, "base64url"));
  if (!ok || c.aud !== env.GOOGLE_CLIENT_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(c.iss) || c.exp * 1000 < Date.now() || !c.email_verified) fail(401, "Google sign-in failed.");
  return c;
}
app.post("/api/auth/google", async (req, res) => {
  const g = await google(req.body.credential), email = g.email.toLowerCase(), role = req.body.role;
  if (role === "admin") return login(res, "admin", email === (env.ADMIN_EMAIL || "").toLowerCase() && { id: email, name: "Admin" });
  if (role === "employee") return login(res, "employee", db.emp.find(e => e.email === email));
  login(res, "customer", customer("email", email, safe(g.name, 60)));
});

app.post("/api/auth/logout", (req, res) => {
  if (req.me) { log("out", req.me.name, req.me.role); save(); }
  sessions.delete(req.sid);
  res.clearCookie("sid").json({ ok: true });
});

// ---------- Data ----------
app.get("/api/state", (req, res) => {
  const me = req.me, a = me?.role === "admin";
  res.json({
    me: me ? { role: me.role, id: me.id, name: me.name } : null,
    st: db.st, no: db.no,
    pr: db.pr.map(p => a || me?.id === p.e ? p : { ...p, o: "" }),
    emp: db.emp.map(({ pass, email, ...e }) => a ? { ...e, email } : e),
    cus: a ? db.cus : [], lg: a ? db.lg : [], en: a ? db.en : [],
    ch: !me ? [] : a ? db.ch : db.ch.filter(c => (me.role === "customer" ? c.c : c.e) === me.id),
  });
});
const done = res => { save(); res.json({ ok: true }); };
const prop = id => db.pr.find(p => p.id === id) || fail(404, "Property not found.");
const own = (req, p) => req.me.role === "admin" || p.e === req.me.id || fail(403, "This is not your listing.");

app.post("/api/properties", staff, (req, res) => {
  const b = req.body, p = { id: uid("P"), ts: Date.now() };
  for (const k of ["t", "c", "p", "rd", "l", "d", "k", "a", "u", "f", "b", "fl", "n", "rg", "o", "m"]) p[k] = safe(b[k], k === "d" ? 2000 : 300);
  if (!p.t || !p.c || !p.p) fail(400, "Title, city and price are required.");
  p.r = Number(b.r) || 0; p.v = b.v ? 1 : 0;
  p.e = req.me.role === "admin" ? safe(b.e, 40) : req.me.id;
  p.im = (Array.isArray(b.im) ? b.im : []).filter(x => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x)).slice(0, 5);
  db.pr.push(p); done(res);
});
app.patch("/api/properties/:id/sold", staff, (req, res) => { const p = prop(req.params.id); own(req, p); p.s = p.s ? 0 : 1; done(res); });
app.delete("/api/properties/:id", staff, (req, res) => { own(req, prop(req.params.id)); db.pr = db.pr.filter(p => p.id !== req.params.id); done(res); });

app.post("/api/notices", staff, (req, res) => {
  const t = str(req.body.t, 500) || fail(400, "Write a message.");
  db.no.push({ id: uid("N"), t, by: req.me.name, uid: req.me.id, ts: Date.now() }); done(res);
});
app.delete("/api/notices/:id", staff, (req, res) => {
  const n = db.no.find(x => x.id === req.params.id);
  if (!n || (req.me.role !== "admin" && n.uid !== req.me.id)) fail(403, "You can only delete your own updates.");
  db.no = db.no.filter(x => x !== n); done(res);
});

app.post("/api/employees", admin, (req, res) => {
  const b = req.body, e = { id: safe(b.id, 30), name: safe(b.name, 60), phone: str(b.phone), email: safe(b.email, 80).toLowerCase(), role: safe(b.role, 40) };
  if (!e.id || !e.name || !/^\d{10}$/.test(e.phone) || !b.pass) fail(400, "Fill in all employee fields.");
  if (db.emp.some(x => x.id.toLowerCase() === e.id.toLowerCase() || x.email === e.email || x.phone === e.phone)) fail(409, "That ID, email or mobile already exists.");
  db.emp.push({ ...e, pass: hash(b.pass) }); done(res);
});
app.patch("/api/employees/:id/toggle", admin, (req, res) => {
  const e = db.emp.find(x => x.id === req.params.id) || fail(404, "Employee not found.");
  e.off = !e.off; done(res);
});
app.delete("/api/employees/:id", admin, (req, res) => { db.emp = db.emp.filter(x => x.id !== req.params.id); done(res); });
app.delete("/api/customers/:id", admin, (req, res) => { db.cus = db.cus.filter(x => x.id !== req.params.id); done(res); });
app.put("/api/settings", admin, (req, res) => {
  const b = req.body;
  Object.assign(db.st, { name: safe(b.name, 60), h1: str(b.h1), sub: str(b.sub, 600), phone: safe(b.phone, 20), ac: /^#[0-9a-f]{6}$/i.test(b.ac) ? b.ac : db.st.ac, chat: !!b.chat });
  done(res);
});

app.post("/api/enquiries", (req, res) => {
  const b = req.body;
  if (!str(b.n) || !/^\d{10}$/.test(str(b.p))) fail(400, "Enter your name and mobile number.");
  db.en.push({ n: str(b.n, 60), p: str(b.p), i: str(b.i, 30), m: str(b.m, 1000), ts: Date.now() });
  db.en = db.en.slice(-1000); done(res);
});
app.post("/api/chats", only("customer"), (req, res) => {
  if (!db.st.chat) fail(403, "Chat is switched off.");
  const p = prop(req.body.p);
  let t = db.ch.find(c => c.p === p.id && c.c === req.me.id);
  if (!t) { t = { id: uid("C"), p: p.id, c: req.me.id, cn: req.me.name, e: p.e, m: [] }; db.ch.push(t); save(); }
  res.json({ id: t.id });
});
app.post("/api/chats/:id/messages", only("customer", "employee"), (req, res) => {
  const t = db.ch.find(c => c.id === req.params.id && (req.me.role === "customer" ? c.c : c.e) === req.me.id) || fail(404, "Chat not found.");
  const text = str(req.body.t, 1000) || fail(400, "Type a message.");
  t.m.push({ f: req.me.role === "customer" ? "c" : "e", t: text, ts: Date.now() }); done(res);
});
app.post("/api/calls", only("customer", "employee", "admin"), (req, res) => {
  const p = prop(req.body.p);
  log("call", req.me.name, p.t); done(res);
});

app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.status ? err.message : "Server error." }));
app.listen(PORT, () => console.log(`Keshavvi Estate running on http://localhost:${PORT}`));

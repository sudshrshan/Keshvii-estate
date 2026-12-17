
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => {
  const t = $('#ts');
  t.textContent = m;
  t.style.display = 'block';
  clearTimeout(t.h);
  t.h = setTimeout(() => t.style.display = 'none', 2800)
};
const D = {
  emp: [],
  cus: [],
  pr: [],
  no: [],
  me: null,
  ch: [],
  en: [],
  lg: [],
  st: { name: '', h1: '', sub: '', phone: '', ac: '#c9a656' }
};
const S = D.st;
let cur = 0, cat = 'All';
const K = ['Residential Plot / Land', 'Apartment / Flat', 'Commercial Space', 'Independent House'], PL = K[0];
const hues = {
  Varanasi: '#0a4932,#1e6b4e',
  Mirzapur: '#12503a,#6b8f4e',
  Prayagraj: '#0d4a46,#2f7f78',
  Chandauli: '#2a4a1e,#7a8f3e',
  Lucknow: '#1c3f4d,#4f7d8f'
};
const scene = p => `img/card-${Math.max(0, D.pr.findIndex(x => x.id == p.id)) % 5 + 1}.jpg`;
const bgi = p => p.im && p.im[0] ? `url(${p.im[0]})` : `url(${scene(p)})`;
const emp = id => D.emp.find(e => e.id === id) || { name: 'Keshavvi Desk', phone: '9999999999' };
const dt = ts => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const staff = () => D.me && D.me.role !== 'customer';
let tab = 'props', city = 'All', q = '', pend = [];

function card(p, i) {
  const e = emp(p.e);
  return `<div class="card" style="--i:${i % 9}">
<div class="im" style="background-image:${bgi(p)}" onclick="show('${p.id}')"><span class="bg">${esc(p.c)}</span>${p.v ? '<span class="bg v">VDA approved</span>' : ''}${p.s ? '<b class="sold">SOLD</b>' : ''}</div>
<div class="bd">
<h3>${esc(p.t)}</h3>
<div class="pr">${esc(p.p)}</div>
<div class="mu" style="font-size:.88rem">${esc(p.k || p.rd)}</div>
<div style="margin-top:auto;display:flex;gap:6px;padding-top:8px;flex-wrap:wrap"><button class="btn sm" onclick="show('${p.id}')">Details</button><button class="btn sm au" onclick="callE('${p.id}')">Call</button><button class="btn sm wa" onclick="chat('${p.id}')">Chat</button>
</div>
</div>
</div>`
}
const svg = '<svg viewBox="0 0 1100 120" preserveAspectRatio="none"><path d="M0 120V80l60-10 40 14 70-30 50 20 90-34 60 22 80-26 70 18 90-30 60 22 80-14 70 20 90-26 60 12 80-8 50 14v66z" fill="#c9a656" opacity=".25"/><path d="M0 120V96l80-16 70 12 90-24 70 16 100-26 80 18 90-12 70 14 90-22 80 16 80-10 70 12 90-18 60 10v58z" fill="#faf8f4"/></svg>';

const V = {
  home() {
    const n = D.no.slice().sort((a, b) => b.ts - a.ts), cs = Object.keys(hues);
    return `<section class="hero"><i class="orb"></i>
<div class="w hg">
<div>
<h1>${esc(S.h1)}</h1>
<p>${esc(S.sub)}</p>
<form class="srch" onsubmit="hs(event)"><select id="hc"><option>All</option>${K.map(x => `<option>${x}`).join('')}</select><select id="hy"><option>All</option>${cs.map(x => `<option>${x}`).join('')}</select><input id="hq" placeholder="Area or keyword"><button class="btn au">Search</button>
</form>
</div>
<div class="stage"><i class="ring"></i><i class="ring r2"></i>
<div class="lgb"><i class="lg"></i>
</div>
</div>
</div>${svg}</section>
<div class="tick"><span>${n.slice(0, 4).map(x => '✦ ' + esc(x.t)).join('  ')}</span>
</div>
<section class="sec">
<div class="w">
<h2>Featured properties</h2>
<p class="mu">Handpicked by our advisors, newest first.</p>
<div class="grid">${D.pr.slice().sort((a, b) => b.ts - a.ts).slice(0, 6).map(card).join('')}</div>
<p style="margin-top:22px"><a class="btn" href="#properties">View all ${D.pr.length} listings</a>
</p>
</div>
</section>
<section class="sec" style="background:var(--cd)">
<div class="w">
<h2>Browse by category</h2>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${K.map(x => `<a class="cat" href="#properties" onclick="cat='${x}';city='All';q=''"><b>${D.pr.filter(p => (p.k || PL) == x).length}</b><span>${x}</span></a>`).join('')}</div>
</div>
</section>
<section class="sec">
<div class="w dg2">
<div>
<h2>Why families choose ${esc(S.name)}</h2>
<p class="mu">Buying land is a big decision. We keep it clear and unhurried.</p>
</div>
<div class="why">
<div>
<h3>Registry-first deals</h3><span class="mu">Selected projects offer registry at 50% down payment with a 2-year EMI plan.</span>
</div>
<div>
<h3>Your own advisor</h3><span class="mu">Every listing names the advisor who added it. Call or chat with them directly.</span>
</div>
<div>
<h3>Free site visits</h3><span class="mu">See the plot before you pay. Ask your advisor to book a slot.</span>
</div>
<div>
<h3>Approved projects</h3><span class="mu">Look for the VDA approved badge on listings.</span>
</div>
</div>
</div>
</section>
<section class="band">
<div class="w st">${[[D.pr.length, 'Properties listed'], [D.pr.filter(p => p.s).length, 'Properties sold'], [D.emp.length, 'Advisors'], [cs.length, 'Cities']].map(x => `<div><b class="cnt" data-n="${x[0]}">0</b>${x[1]}</div>`).join('')}</div>
</section>
<section class="sec">
<div class="w">
<h2>Our services</h2>
<div class="grid">${[['Buy a plot', 'Browse approved plots and meet your advisor on site.', 'properties', '#0a4932', '#1e6b4e'], ['Sell your property', 'List with us and reach buyers across five cities.', 'contact', '#12503a', '#6b8f4e'], ['Easy EMI plans', 'Plan your payments with our price and EMI tool below.', 'contact', '#1c3f4d', '#4f7d8f']].map(x => `<div class="svc" style="--c1:${x[3]};--c2:${x[4]}">
<h3>${x[0]}</h3><span>${x[1]}</span><a href="#${x[2]}">Learn more</a>
</div>`).join('')}</div>
</div>
</section>
<section class="sec" style="padding-top:0">
<div class="w dg2">
<div class="pan">
<h2>Plot price and EMI</h2>
<label>Project</label><select id="cp" onchange="calc()">${D.pr.map(p => `<option value="${p.r}">${esc(p.t)}, ${esc(p.c)}</option>`).join('')}</select>
<label>Plot area (sq.ft)</label><input id="ca" type="number" value="1000" oninput="calc()">
<div id="cr" class="pr" style="font-size:1.1rem">
</div>
</div>
<div class="pan">
<h2>Latest updates</h2>${n.slice(0, 3).map(nt).join('')}<p style="margin-top:14px"><a href="#notices" style="color:var(--hd);font-weight:600">All updates</a>
</p>
</div>
</div>
</section>
<section class="sec" style="padding-top:0">
<div class="w dg2">
<div>
<h2>Get in touch with us</h2>
<p class="mu">Tell us what you need and an advisor will call you back.</p>
<p style="margin-top:14px"><b>Call</b> ${esc(S.phone)}</p>
</div>${cform()}</div>
</section>`
  },
  contact() {
    return `<section class="sec">
<div class="w" style="max-width:640px">
<h2>Get in touch</h2>
<p class="mu" style="margin-bottom:14px">Tell us what you are looking for and an advisor will call you.</p>${cform()}</div>
</section>`
  },
  properties() {
    const cs = ['All', ...new Set(D.pr.map(p => p.c))], l = D.pr.filter(p => (city == 'All' || p.c == city) && (cat == 'All' || (p.k || PL) == cat) && (p.t + p.c).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.ts - a.ts);
    return `<section class="sec">
<div class="w">
<h2>Properties</h2>
<p class="mu">Sign in as a customer to call the advisor for any listing.</p><input id="sq" placeholder="Search by area or city" value="${esc(q)}" oninput="q=this.value;list()" style="max-width:360px;margin-top:14px"><select onchange="cat=this.value;render()" style="max-width:260px;margin:14px 0 0 8px">${['All', ...K].map(x => `<option ${x == cat ? 'selected' : ''}>${x}`).join('')}</select>
<div class="chips">${cs.map(c => `<button class="chip ${c == city ? 'on' : ''}" onclick="city='${c}';render()">${c}</button>`).join('')}</div>
<div class="grid" id="pl">${l.map(card).join('') || '<p class="mu">No listings match. Try another city.</p>'}</div>
</div>
</section>`
  },
  messages() {
    if (!D.me) return go('customer');
    const l = D.ch.filter(c => D.me.role == 'admin' || (D.me.role == 'customer' ? c.c == D.me.id : c.e == D.me.id));
    return `<section class="sec">
<div class="w" style="max-width:720px">
<h2>Messages</h2>
<p class="mu">${D.me.role == 'admin' ? 'All conversations (read only).' : 'Chats about properties.'}</p>${l.map(c => {
      const p = D.pr.find(x => x.id == c.p) || { t: 'Property' };
      return `<div class="nt" style="cursor:pointer" onclick="openC('${c.id}')"><b>${esc(p.t)}</b><br><small>${esc(c.cn)} with ${esc(emp(c.e).name)} · ${c.m.length} messages</small>
</div>`
    }).join('') || '<p class="mu">No conversations yet. Open a property and tap Chat.</p>'}</div>
</section>`
  },
  notices() {
    return `<section class="sec">
<div class="w" style="max-width:720px">
<h2>Updates and notices</h2>
<p class="mu">Posted by our admin and sales team.</p>${D.no.slice().sort((a, b) => b.ts - a.ts).map(nt).join('') || '<p class="mu">No updates yet.</p>'}</div>
</section>`
  },
  customer() {
    return D.me && D.me.role == 'customer' ? go('properties') : auth('customer')
  },
  employee() {
    return staff() ? go('dashboard') : auth('employee')
  },
  admin() {
    return staff() ? go('dashboard') : auth('admin')
  },
  dashboard() {
    if (!staff()) return go('employee');
    const a = D.me.role == 'admin', ts = [['props', 'Properties'], ['notes', 'Updates'], ...(a ? [['staff', 'Staff'], ['cus', 'Customers'], ['enq', 'Enquiries'], ['logs', 'Activity'], ['set', 'Settings']] : [])];
    if (!ts.some(t => t[0] == tab)) tab = 'props';
    const b = {
      props: () => dprops(a),
      notes: () => dnotes(a),
      staff: dstaff,
      cus: dcus,
      logs: dlogs,
      set: dset,
      enq: denq
    }[tab]();
    return `<section class="sec">
<div class="w">
<h2>${a ? 'Admin panel' : 'Employee panel'}</h2>
<p class="mu">Signed in as ${esc(D.me.name)}${a ? ' · full access' : ' · ' + esc(D.me.id)}</p>
<div class="tabs">${ts.map(t => `<button class="chip ${tab == t[0] ? 'on' : ''}" onclick="tab='${t[0]}';render()">${t[1]}</button>`).join('')}</div>${b}</div>
</section>`
  }
};
const nt = x => `<div class="nt"><b>${esc(x.t)}</b><br><small>${esc(x.by)} · ${dt(x.ts)}</small>
</div>`;

function auth(r) {
  const t = {
    customer: ['Customer login', 'Sign in to call or chat with your advisor.'],
    employee: ['Employee login', 'Use the mobile number or email the admin registered for you.'],
    admin: ['Admin login', 'Full control of staff, listings, chats and settings.']
  }[r], m = r == 'admin' ? (am == 'g' ? 'g' : 'pw') : (r == 'customer' && am == 'pw') ? 'otp' : am;
  const tb = (r == 'admin' ? [['pw', 'Password'], ['g', 'Google']] : [['otp', 'Mobile OTP'], ['g', 'Google'], ...(r == 'employee' ? [['pw', 'Password']] : [])]).map(x => `<button class="chip ${m == x[0] ? 'on' : ''}" onclick="am='${x[0]}';os=0;render()">${x[1]}</button>`).join('');
  let f;
  if (m == 'otp') f = os ? `<form onsubmit="otpV(event,'${r}')">
<label>Enter the 6-digit OTP sent to ${esc(os.p)}</label><input id="a2" inputmode="numeric" maxlength="6" required><button class="btn" style="width:100%">Verify and sign in</button>
</form>`: `<form onsubmit="otpS(event,'${r}')">${r == 'customer' ? '<label>Full name (new customers)</label><input id="a0">' : ''}<label>Mobile number</label><input id="a1" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required><button class="btn" style="width:100%">Send OTP</button>
</form>`;
  else if (m == 'g') {
    f = '<div id="gbtn"></div>';
    setTimeout(() => gBtn(r))
  }
  else f = `<form onsubmit="pwL(event,'${r}')">
<label>${r == 'admin' ? 'Admin ID' : 'Employee ID'}</label><input id="a1" required>
<label>Password</label><input id="a2" type="password" required><button class="btn" style="width:100%">Sign in</button>
</form>`;
  return `<div class="auth">
<div class="pan">
<h2>${t[0]}</h2>
<p class="mu">${t[1]}</p>
<div class="chips" style="margin:12px 0">${tb}</div>${f}</div>
</div>`
}

function dprops(a) {
  const l = D.pr.filter(p => a || p.e == D.me.id).sort((x, y) => y.ts - x.ts), op = (id, a) => `<select id="${id}">${a.map(x => `<option>${x}`).join('')}</select>`;
  return `<div class="dg2">
<div class="pan">
<h3>Add a property</h3>
<form onsubmit="addP(event)" style="margin-top:10px">
<label>Title</label><input id="f1" required>
<label>Category</label>${op('g1', ['Residential Plot / Land', 'Apartment / Flat', 'Commercial Space', 'Independent House'])}<label>City</label><input id="f2" list="cl" required><datalist id="cl">${Object.keys(hues).map(c => `<option>${c}`).join('')}</datalist>
<label>Price shown to customers</label><input id="f3" placeholder="₹2,500 / sq.ft" required>
<label>Rate per sq.ft (number, for EMI tool)</label><input id="f4" type="number" required>
<label>Total area</label>
<div style="display:flex;gap:8px"><input id="g2" type="number" step="any">${op('g3', ['Sq. Ft.', 'Sq. Yards (Gaj)', 'Bigha', 'Biswa'])}</div>
<label>Front road width</label><input id="f5" placeholder="30 ft">
<label>Facing</label>${op('g4', ['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West'])}<label>Apartment: BHK and floor</label>
<div style="display:flex;gap:8px"><input id="g5" placeholder="3 BHK"><input id="g6" placeholder="Floor">
</div>
<label>Negotiable range</label><input id="g7" placeholder="₹2,300 – ₹2,500 / sq.ft">
<label>Registry status</label>${op('g8', ['Registry ready', 'Registry pending', 'Agreement only'])}<label>Owner contact (only you and admin can see)</label><input id="g9">
<label>Map pin link (Google Maps)</label><input id="g10" type="url">
<label>Nearby landmarks</label><input id="f6">
<label>Description</label><textarea id="f7" rows="3"></textarea>${a ? `<label>Assign advisor</label><select id="g11">${D.emp.map(x => `<option value="${esc(x.id)}">${esc(x.name)}`).join('')}</select>` : ''}<label><input id="f8" type="checkbox" style="width:auto;margin-right:6px">VDA approved</label><br>
<label>Photos (up to 5)</label><input type="file" accept="image/*" multiple onchange="imgs(this.files)">
<div class="pv" id="pvw">
</div><button class="btn au" style="width:100%;margin-top:10px">Publish listing</button>
</form>
</div>
<div class="pan">
<h3>${a ? 'All listings' : 'My listings'} (${l.length})</h3>
<table>${l.map(p => `<tr><td>${esc(p.t)}${p.s ? ' <span class="bg" style="background:#8b1e1e;color:#fff">Sold</span>' : ''}<br><small class="mu">${esc(p.c)} · ${esc(emp(p.e).name)}</small></td><td style="white-space:nowrap"><button class="btn sm" onclick="sold('${p.id}')">${p.s ? 'Retrieve' : 'Mark sold'}</button> <button class="btn sm rd" onclick="del('pr','${p.id}',this)">Delete</button></td>
</tr>`).join('') || '<tr><td class="mu">No listings yet. Add your first one.</td></tr>'}</table>
</div>
</div>`
}

function imgs(fs) {
  [...fs].slice(0, 5).forEach(f => {
    const r = new FileReader();
    r.onload = () => {
      const i = new Image();
      i.onload = () => {
        const s = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = i.width * s;
        c.height = i.height * s;
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        pend.push(c.toDataURL('image/jpeg', .7));
        pend = pend.slice(0, 5);
        $('#pvw').innerHTML = pend.map(u => `<i style="background-image:url(${u})"></i>`).join('')
      };
      i.src = r.result
    };
    r.readAsDataURL(f)
  })
}

function dnotes(a) {
  const l = D.no.slice().sort((x, y) => y.ts - x.ts);
  return `<div class="dg2">
<div class="pan">
<h3>Post an update</h3>
<form onsubmit="addN(event)" style="margin-top:10px">
<label>Message</label><textarea id="n1" rows="4" required placeholder="New plots open at Manda this weekend."></textarea><button class="btn au" style="width:100%">Post update</button>
</form>
</div>
<div class="pan">
<h3>Posted updates</h3>${l.map(x => nt(x) + ((a || x.by == D.me.name) ? `<button class="btn sm rd" style="margin-top:6px" onclick="del('no','${x.id}',this)">Delete</button>` : '')).join('') || '<p class="mu">Nothing posted yet.</p>'}</div>
</div>`
}

function dstaff() {
  return `<div class="dg2">
<div class="pan">
<h3>Add an employee</h3>
<form onsubmit="addE(event)" style="margin-top:10px">
<label>Full name</label><input id="s1" required>
<label>Employee ID</label><input id="s2" value="EMP-${101 + D.emp.length}" required>
<label>Email (employee must sign in with this)</label><input id="s6" type="email" required>
<label>Mobile number (customers call this)</label><input id="s3" pattern="[0-9]{10}" maxlength="10" required>
<label>Role</label><select id="s4"><option>Sales Executive<option>Site Visit Officer<option>Telecaller<option>Team Leader</select>
<label>Password</label><input id="s5" required><button class="btn au" style="width:100%">Add employee</button>
</form>
</div>
<div class="pan">
<h3>Team (${D.emp.length})</h3>
<table>${D.emp.map(x => `<tr><td>${esc(x.name)}${x.off ? ' <span class="bg" style="background:#8b1e1e;color:#fff">Suspended</span>' : ''}<br><small class="mu">${esc(x.id)} · ${esc(x.role)} · ${esc(x.phone)}<br>${esc(x.email || 'no email')}</small></td><td style="white-space:nowrap"><button class="btn sm" onclick="tog('${esc(x.id)}')">${x.off ? 'Activate' : 'Suspend'}</button> <button class="btn sm rd" onclick="del('emp','${esc(x.id)}',this)">Delete</button></td>
</tr>`).join('')}</table>
</div>
</div>`
}

function dcus() {
  return `<div class="pan">
<h3>Customers (${D.cus.length})</h3>
<table>${D.cus.map(c => `<tr><td>${esc(c.name)}<br><small class="mu">${esc(c.phone || c.email)}</small></td><td><button class="btn sm rd" onclick="del('cus','${esc(c.id)}',this)">Delete</button></td>
</tr>`).join('') || '<tr><td class="mu">No customers have signed up yet.</td></tr>'}</table>
</div>`
}

function dlogs() {
  return `<div class="pan">
<h3>Activity log</h3>
<table>${D.lg.slice().reverse().slice(0, 60).map(x => `<tr><td>${new Date(x.ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${{ in: 'Signed in', out: 'Signed out', call: 'Call' }[x.t]}</td><td>${esc(x.u)}<br><small class="mu">${esc(x.x)}</small></td>
</tr>`).join('') || '<tr><td class="mu">No activity yet.</td></tr>'}</table>
</div>`
}

function dset() {
  return `<div class="pan" style="max-width:560px">
<h3>Website settings</h3>
<form onsubmit="saveS(event)" style="margin-top:10px">
<label>Company name</label><input id="t1" value="${esc(S.name)}" required>
<label>Homepage headline</label><input id="t2" value="${esc(S.h1)}">
<label>Homepage sub-text</label><textarea id="t3" rows="3">${esc(S.sub)}</textarea>
<label>Office phone</label><input id="t4" value="${esc(S.phone)}">
<label>Accent colour</label><input id="t5" type="color" value="${S.ac}" style="height:44px">
<label><input id="t6" type="checkbox" style="width:auto;margin-right:6px" ${S.chat ? 'checked' : ''}>Allow customer chat</label><br><button class="btn au" style="margin-top:12px">Save settings</button>
</form>
</div>`
}

function det(p) {
  const o = D.me && (D.me.role == 'admin' || D.me.id == p.e);
  return [p.k, p.a && p.a + ' ' + p.u, p.f && p.f + ' facing', p.b, p.fl && 'Floor ' + p.fl, p.n && 'Negotiable: ' + p.n, p.rg].filter(Boolean).map(esc).join(' · ') + (o && p.o ? '<br><b>Owner:</b> ' + esc(p.o) : '') + (p.m && /^https?:/.test(p.m) ? '<br><a href="' + esc(p.m) + '" target="_blank" rel="noopener">Open map pin</a>' : '')
}

function openC(id) {
  const t = D.ch.find(c => c.id == id), p = D.pr.find(x => x.id == t.p) || { t: 'Property' }, mine = D.me.role == 'customer' ? 'c' : 'e';
  cur = id;
  $('#md').innerHTML = `<div class="pan"><button class="btn sm" style="position:absolute;right:14px;top:14px" onclick="shut()">Close</button>
<h3>Chat: ${esc(p.t)}</h3>
<p class="mu" style="font-size:.85rem;margin-bottom:8px">${esc(t.cn)} with ${esc(emp(t.e).name)}</p>
<div class="cb" id="cb">${t.m.map(m => `<div class="msg ${m.f == mine ? 'me' : ''}">${esc(m.t)}<br><small>${dt(m.ts)}</small>
</div>`).join('') || '<p class="mu">Say hello and ask about this property.</p>'}</div>${D.me.role == 'admin' ? '' : `<form onsubmit="send(event)" style="display:flex;gap:8px;margin-top:10px"><input id="cm" placeholder="Type a message" required style="margin:0"><button class="btn au">Send</button>
</form>`}</div>`;
  $('#md').classList.add('on');
  const b = $('#cb');
  b.scrollTop = b.scrollHeight
}

function show(id) {
  const p = D.pr.find(x => x.id == id), e = emp(p.e), g = p.im.length ? p.im : [null];
  $('#md').innerHTML = `<div class="pan"><button class="btn sm" style="position:absolute;right:14px;top:14px;z-index:2" onclick="shut()">Close</button>
<div class="gal" id="gl" style="background-image:${bgi({ ...p, im: g[0] ? [g[0]] : [] })}">
</div>${g.length > 1 ? `<div class="th">${g.map(u => `<i style="background-image:url(${u})" onclick="$('#gl').style.backgroundImage='url(${u})'"></i>`).join('')}</div>` : ''}<h2 style="margin-top:14px">${esc(p.t)}</h2>
<div><span class="bg">${esc(p.c)}</span>${p.v ? '<span class="bg v">VDA approved</span>' : ''}</div>
<div class="pr" style="margin:8px 0">${esc(p.p)}</div>
<p><b>Road:</b> ${esc(p.rd || 'On request')}<br><b>Nearby:</b> ${esc(p.l || 'On request')}</p>
<p class="mu" style="margin-top:6px">${det(p)}</p>
<p style="margin-top:8px">${esc(p.d)}</p>
<div class="pan" style="margin-top:16px;background:var(--bg)"><b>Your advisor: ${esc(e.name)}</b><br><span class="mu">${esc(e.role || '')}</span>
<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn au" onclick="callE('${p.id}')">Call now</button><button class="btn wa" onclick="callE('${p.id}',1)">WhatsApp</button><button class="btn" onclick="chat('${p.id}')">Chat</button>
</div>
</div>
</div>`;
  $('#md').classList.add('on')
}

function shut() {
  $('#md').classList.remove('on')
}

function calc() {
  const t = +$('#cp').value * (+$('#ca').value || 0);
  $('#cr').innerHTML = `Total ₹${Math.round(t).toLocaleString('en-IN')}<br><span class="mu" style="font-size:.95rem;font-family:Jost">50% at registry ₹${Math.round(t / 2).toLocaleString('en-IN')} · EMI ₹${Math.round(t / 48).toLocaleString('en-IN')} / month for 24 months</span>`
}

function list() {
  const l = D.pr.filter(p => (city == 'All' || p.c == city) && (cat == 'All' || (p.k || PL) == cat) && (p.t + p.c).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.ts - a.ts);
  $('#pl').innerHTML = l.map(card).join('') || '<p class="mu">No listings match. Try another city.</p>'
}

function hs(e) {
  e.preventDefault();
  cat = $('#hc').value;
  city = $('#hy').value;
  q = $('#hq').value;
  go('properties')
}

function cform() {
  return `<form class="pan" onsubmit="sendEn(event)">
<label>Name</label><input id="e1" required>
<label>Mobile number</label><input id="e2" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required>
<label>I am interested in</label><select id="e3"><option>Purchase<option>Sale<option>Rent<option>Collaboration<option>Other</select>
<label>Message</label><textarea id="e4" rows="3"></textarea><button class="btn au" style="width:100%">Send enquiry</button>
</form>`
}

function denq() {
  return `<div class="pan">
<h3>Enquiries (${D.en.length})</h3>
<table>${D.en.slice().reverse().map(x => `<tr><td>${esc(x.n)}<br><small class="mu">${esc(x.p)} · ${esc(x.i)} · ${dt(x.ts)}</small><br>${esc(x.m)}</td>
</tr>`).join('') || '<tr><td class="mu">No enquiries yet.</td></tr>'}</table>
</div>`
}

function cnts() {
  document.querySelectorAll('.cnt').forEach(el => {
    const n = +el.dataset.n;
    if (!n || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      el.textContent = n;
      return
    }
    const io = new IntersectionObserver(en => {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      (function f(t) {
        const k = Math.min(1, (t - t0) / 1600);
        el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(f)
      })(t0)
    });
    io.observe(el)
  })
}

function go(h) {
  location.hash = h;
  if (location.hash.slice(1) == h) render()
}

function render() {
  let h = location.hash.slice(1) || 'home';
  if (!V[h]) h = 'home';
  const r = V[h]();
  if (r === undefined) return;
  $('#v').innerHTML = r;
  $('#nv').innerHTML = ['home:Home', 'properties:Properties', 'notices:Updates', 'contact:Contact'].map(x => {
    const [a, b] = x.split(':');
    return `<a href="#${a}" class="${h == a ? 'on' : ''}">${b}</a>`
  }).join('') + (D.me ? (staff() ? `<a href="#dashboard" class="${h == 'dashboard' ? 'on' : ''}">Dashboard</a>` : '') + `<a href="#messages" class="${h == 'messages' ? 'on' : ''}">Messages</a><button onclick="out()">Sign out (${esc(D.me.name.split(' ')[0])})</button>` : `<a href="#employee" class="${h == 'employee' ? 'on' : ''}">Staff</a><a href="#customer" class="gold">Customer login</a>`);
  if ($('#cp')) calc();
  cnts();
  $('#bn').textContent = S.name;
  $('#fp').textContent = 'Call ' + S.phone + ' · ';
  if (!staff()) $('#nv').insertAdjacentHTML('beforeend', '<a href="#admin" class="admin-link">Admin portal</a>');
  document.documentElement.style.setProperty('--au', S.ac)
}

async function api(u, m = 'GET', b) {
  const r = await fetch('/api' + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }), j = await r.json().catch(() => ({}));
  if (!r.ok) {
    toast(j.error || 'Request failed');
    throw Error(j.error)
  }
  return j
}

async function load() {
  const d = await api('/state');
  Object.assign(S, d.st);
  delete d.st;
  Object.assign(D, d)
}

async function act(u, m, b, msg) {
  await api(u, m, b);
  await load();
  if (msg) toast(msg);
  render()
}
const val = i => ($('#' + i) || { value: '' }).value.trim();

async function signed(r, u) {
  await load();
  toast('Welcome, ' + u.name);
  go(r == 'customer' ? 'properties' : 'dashboard')
}

async function otpS(e, r) {
  e.preventDefault();
  const p = val('a1');
  await api('/auth/otp/send', 'POST', { phone: p, role: r, name: val('a0') });
  os = { p };
  render()
}

async function otpV(e, r) {
  e.preventDefault();
  const u = await api('/auth/otp/verify', 'POST', { phone: os.p, code: val('a2') });
  os = 0;
  signed(r, u)
}

async function pwL(e, r) {
  e.preventDefault();
  signed(r, await api('/auth/password', 'POST', { role: r, id: val('a1'), password: $('#a2').value }))
}
let gid, gs;

async function gBtn(r) {
  gid = gid ?? (await api('/config')).googleClientId;
  const el = $('#gbtn');
  if (!el) return;
  if (!gid) {
    el.textContent = 'Google sign-in is not set up yet.';
    return
  }
  gs = gs || new Promise((ok, no) => {
    const x = document.createElement('script');
    x.src = 'https://accounts.google.com/gsi/client';
    x.onload = ok;
    x.onerror = no;
    document.head.appendChild(x)
  });
  await gs;
  google.accounts.id.initialize({
    client_id: gid,
    callback: async c => signed(r, await api('/auth/google', 'POST', { role: r, credential: c.credential }))
  });
  google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', width: 280 })
}

async function out() {
  await api('/auth/logout', 'POST');
  await load();
  toast('Signed out');
  go('home')
}

async function addP(e) {
  e.preventDefault();
  const b = { im: pend, v: $('#f8').checked };
  't c p r rd l d'.split(' ').forEach((k, i) => b[k] = val('f' + (i + 1)));
  'k a u f b fl n rg o m e'.split(' ').forEach((k, i) => b[k] = val('g' + (i + 1)));
  await api('/properties', 'POST', b);
  pend = [];
  await load();
  toast('Listing published');
  render()
}

function addN(e) {
  e.preventDefault();
  act('/notices', 'POST', { t: val('n1') }, 'Update posted')
}

function addE(e) {
  e.preventDefault();
  const b = {};
  'name id phone role pass email'.split(' ').forEach((k, i) => b[k] = val('s' + (i + 1)));
  act('/employees', 'POST', b, 'Employee added')
}

function tog(id) {
  act('/employees/' + encodeURIComponent(id) + '/toggle', 'PATCH')
}

function sold(id) {
  act('/properties/' + id + '/sold', 'PATCH', 0, 'Listing updated')
}

function saveS(e) {
  e.preventDefault();
  act('/settings', 'PUT', {
    name: val('t1'),
    h1: val('t2'),
    sub: val('t3'),
    phone: val('t4'),
    ac: val('t5'),
    chat: $('#t6').checked
  }, 'Settings saved')
}

function del(k, id, b) {
  if (!b.dataset.s) {
    b.dataset.s = 1;
    b.textContent = 'Tap to confirm';
    return setTimeout(() => {
      b.dataset.s = '';
      b.textContent = 'Delete'
    }, 3000)
  }
  act('/' + { pr: 'properties', no: 'notices', emp: 'employees', cus: 'customers' }[k] + '/' + encodeURIComponent(id), 'DELETE')
}

async function chat(id) {
  if (!D.me || D.me.role != 'customer') {
    shut();
    toast('Please sign in as a customer to chat.');
    return go('customer')
  }
  const t = await api('/chats', 'POST', { p: id });
  await load();
  openC(t.id)
}

async function send(e) {
  e.preventDefault();
  await api('/chats/' + cur + '/messages', 'POST', { t: val('cm') });
  await load();
  openC(cur)
}

function callE(id, w) {
  const p = D.pr.find(x => x.id == id), n = emp(p.e);
  if (p.s) return toast('This property is already sold.');
  if (!D.me) {
    shut();
    toast('Please sign in as a customer to call the advisor.');
    return go('customer')
  }
  if (w) window.open('https://wa.me/91' + n.phone + '?text=' + encodeURIComponent('Hi, I am interested in ' + p.t + ', ' + p.c), '_blank');
  api('/calls', 'POST', { p: id }).finally(() => {
    if (!w) location.href = 'tel:+91' + n.phone
  })
}

async function sendEn(e) {
  e.preventDefault();
  const f = e.target;
  await api('/enquiries', 'POST', { n: val('e1'), p: val('e2'), i: val('e3'), m: val('e4') });
  f.reset();
  toast('Thanks. An advisor will call you soon.')
}
window.am = 'otp';
window.os = 0;
addEventListener('hashchange', () => {
  shut();
  os = 0;
  render();
  scrollTo(0, 0)
});
load().then(render);

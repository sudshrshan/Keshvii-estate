import { useEffect, useState } from "react";
import { api, run } from "./api.js";
import Home from "./pages/Home.jsx";
import Properties from "./pages/Properties.jsx";
import Login from "./pages/Login.jsx";
import Contact from "./pages/Contact.jsx";
import Details from "./components/Details.jsx";

export default function App() {
  const [data, setData] = useState(null);
  const [route, setRoute] = useState(location.hash.slice(1) || "home");
  const [selected, setSelected] = useState(null);

  const [filter, setFilter] = useState({ search: "", city: "All", category: "All" });
  const search = (values) => {
    setFilter({ search: "", city: "All", category: "All", ...values });
    location.hash = "properties";
  };

  const reload = () => run(async () => setData(await api("/state")));

  useEffect(() => {
    reload();
    const onHashChange = () => {
      setRoute(location.hash.slice(1) || "home");
      setSelected(null);
      scrollTo(0, 0);
    };
    addEventListener("hashchange", onHashChange);
    return () => removeEventListener("hashchange", onHashChange);
  }, []);

  if (!data) return <p className="w">Loading…</p>;

  const { me, st: settings } = data;
  document.documentElement.style.setProperty("--au", settings.ac);
  const isStaff = me && me.role !== "customer";
  const logout = () =>
    run(async () => {
      await api("/auth/logout", "POST");
      await reload();
      location.hash = "home";
    });

  const shared = { data, onSelect: setSelected };
  const pages = {
    home: <Home {...shared} onSearch={search} />,
    properties: <Properties {...shared} filter={filter} />,
    notices: <Home {...shared} noticesOnly />,
    contact: <Contact />,
  };
  const isLogin = ["customer", "employee", "admin"].includes(route);

  return (
    <>
      <header>
        <div className="w">
          <a className="br" href="#home">
            <i className="lg" style={{ width: 30, height: 36 }} />
            <span>{settings.name}</span>
          </a>
          <button className="menu" aria-label="Menu">☰</button>
          <nav>
            <a href="#home" className={route === "home" ? "on" : ""}>Home</a>
            <a href="#properties" className={route === "properties" ? "on" : ""}>Properties</a>
            <a href="#notices" className={route === "notices" ? "on" : ""}>Updates</a>
            <a href="#contact" className={route === "contact" ? "on" : ""}>Contact</a>
            {!isStaff && <a href="#admin" className="admin-link">Admin portal</a>}
            {isStaff && <a href="/classic.html#dashboard">Dashboard</a>}
            {me ? (
              <>
                <a href="/classic.html#messages">Messages</a>
                <button onClick={logout}>Sign out</button>
              </>
            ) : (
              <>
                <a href="#employee">Staff</a>
                <a href="#customer" className="gold">Customer login</a>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {isLogin ? <Login key={route} role={route} reload={reload} /> : pages[route] || pages.home}
      </main>

      <footer>
        <div className="w">
          <i className="lg" style={{ display: "inline-block", width: 34, height: 40, verticalAlign: "middle", marginRight: 10 }} />
          <b style={{ color: "var(--au)" }}>Trust · Growth · Future</b>
          <br />
          Varanasi · Mirzapur · Prayagraj · Chandauli · Lucknow
          <br />
          Call {settings.phone} · <a href="#admin">Admin login</a>
        </div>
      </footer>

      <div id="ts" role="status" />
      {selected && <Details property={selected} data={data} onClose={() => setSelected(null)} />}
    </>
  );
}

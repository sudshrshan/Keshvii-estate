import { useEffect, useRef, useState } from "react";
import { api, fields, run } from "../api.js";

function GoogleButton({ role, onDone }) {
  const box = useRef(null);

  useEffect(() => {
    run(async () => {
      const { googleClientId } = await api("/config");
      if (!googleClientId) return (box.current.textContent = "Google sign-in is not set up yet.");

      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.onload = () => {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: ({ credential }) =>
            run(async () => {
              await api("/auth/google", "POST", { role, credential });
              onDone();
            }),
        });
        window.google.accounts.id.renderButton(box.current, { theme: "outline", size: "large" });
      };
      document.head.appendChild(script);
    });
  }, [role]);

  return <div ref={box} />;
}

export default function Login({ role, reload }) {
  const [phone, setPhone] = useState("");

  const done = async () => {
    await reload();
    if (role === "customer") location.hash = "properties";
    else location.href = "/classic.html#dashboard";
  };

  // One handler for every login form.
  const submit = (path, after) => (event) => {
    const values = fields(event);
    run(async () => {
      await api(path, "POST", { role, phone, ...values });
      await after(values);
      event.target.reset();
    });
  };

  return (
    <div className="auth">
      <div className="pan">
        <h2>{role[0].toUpperCase() + role.slice(1)} login</h2>

        {role !== "admin" && !phone && (
          <form onSubmit={submit("/auth/otp/send", (v) => setPhone(v.phone))}>
            {role === "customer" && (
              <>
                <label>Full name (new customers)</label>
                <input name="name" />
              </>
            )}
            <label>Mobile number</label>
            <input name="phone" pattern="[0-9]{10}" maxLength={10} required />
            <button className="btn">Send OTP</button>
          </form>
        )}

        {phone && (
          <form onSubmit={submit("/auth/otp/verify", done)}>
            <label>OTP sent to {phone}</label>
            <input name="code" maxLength={6} required />
            <button className="btn">Verify and sign in</button>
          </form>
        )}

        {role !== "customer" && (
          <form onSubmit={submit("/auth/password", done)}>
            <label>{role === "admin" ? "Admin ID" : "Employee ID"}</label>
            <input name="id" required />
            <label>Password</label>
            <input name="password" type="password" required />
            <button className="btn">Sign in with password</button>
          </form>
        )}

        <GoogleButton role={role} onDone={done} />
      </div>
    </div>
  );
}

import { api, run } from "./api.js";
import { toast } from "./toast.js";

export const advisorFor = (property, data) =>
  data.emp.find((e) => e.id === property.e) || { name: "Keshavvi Desk", phone: data.st.phone };

const signIn = (message) => {
  toast(message);
  location.hash = "customer";
};

export const call = (property, data, whatsapp) =>
  run(async () => {
    if (property.s) return toast("This property is already sold.");
    if (!data.me) return signIn("Please sign in as a customer to call the advisor.");
    const { phone } = advisorFor(property, data);
    await api("/calls", "POST", { p: property.id });
    location.href = whatsapp ? `https://wa.me/91${phone}` : `tel:+91${phone}`;
  });

export const chat = (property, data) =>
  run(async () => {
    if (data.me?.role !== "customer") return signIn("Please sign in as a customer to chat.");
    await api("/chats", "POST", { p: property.id });
    location.href = "/classic.html#messages";
  });

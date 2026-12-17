import { toast } from "./toast.js";
export async function api(url, method = "GET", body) {
  const response = await fetch("/api" + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Show the server's message if a request fails.
export const run = (task) => task().catch((error) => toast(error.message));

// Collect a form's named fields into an object.
export const fields = (event) => {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.target));
};

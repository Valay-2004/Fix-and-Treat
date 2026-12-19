const DEVICE_KEY = "fix_and_treat_device_id";

export function getDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function generateTicketId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `FT-${num}`;
}

export function generateSecretToken() {
  return Math.random().toString(36).slice(2, 10);
}

export const CATEGORIES = [
  "Wi-Fi / Network",
  "Hardware",
  "Software / Access",
  "Account / Email",
  "Other",
];

export const TREATS = [
  { id: "biryani", label: "Biryani", emoji: "🍗" },
  { id: "samosa", label: "Hot Samosa", emoji: "🥟" },
  { id: "chai", label: "Cutting Chai", emoji: "☕" },
  { id: "hotchocolate", label: "Hot Chocolate", emoji: "🧋" },
  { id: "pizza", label: "Pizza Slice", emoji: "🍕" },
  { id: "highfive", label: "Legend High-Five", emoji: "🙌" },
];

export function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

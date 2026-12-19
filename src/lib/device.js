const DEVICE_KEY = "fix_and_treat_device_id";
const ID_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const TOKEN_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

let memoryDeviceId = null;

function randomChars(length, alphabet) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

function createUuid() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = createUuid();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    if (!memoryDeviceId) {
      memoryDeviceId = createUuid();
    }
    return memoryDeviceId;
  }
}

export function generateTicketId() {
  return `FT-${randomChars(6, ID_ALPHABET)}`;
}

export function generateSecretToken() {
  return randomChars(8, TOKEN_ALPHABET);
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
  if (!iso) return "";
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

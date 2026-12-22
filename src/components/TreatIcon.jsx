import { Coffee, Gift, Hand, Pizza } from "lucide-react";

export function TreatIcon({ id, className = "h-6 w-6" }) {
  switch (id) {
    case "biryani":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M9 2.2c.6.8-.6 1.6 0 2.4" />
          <path d="M12 1.8c.6.8-.6 1.6 0 2.4" />
          <path d="M15 2.2c.6.8-.6 1.6 0 2.4" />
          <path d="M5.5 12c1-2.8 3.5-4.8 6.5-4.8s5.5 2 6.5 4.8" />
          <path d="M3.5 12h17" />
          <path d="M5 12c0 4.3 2.3 7.2 4 8.5h6c1.7-1.3 4-4.2 4-8.5" />
          <path d="M7.5 20.5h9" />
        </svg>
      );
    case "samosa":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M12 4.2 3.8 18.2a1.8 1.8 0 0 0 1.55 2.7h13.3a1.8 1.8 0 0 0 1.55-2.7L12 4.2Z" />
          <path d="M6 17.5c2.2 1 4 1 6 0s3.8-1 6 0" />
        </svg>
      );
    case "chai":
      return <Coffee className={className} strokeWidth={1.75} />;
    case "hotchocolate":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M5.5 10.5c-1.2-1.1-.4-3.3 1.8-3.3.5-2.3 2-3.7 3.2-3.7s2.7 1.4 3.2 3.7c2.2 0 3 2.2 1.8 3.3" />
          <path d="M7.2 8.7c1.8-.9 4.8-.9 6.6 0" />
          <path d="M5 10.5h11v6.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-6.5Z" />
          <path d="M16 12h1.5a2.5 2.5 0 0 1 0 5H16" />
        </svg>
      );
    case "pizza":
      return <Pizza className={className} strokeWidth={1.75} />;
    case "highfive":
      return <Hand className={className} strokeWidth={1.75} />;
    default:
      return <Gift className={className} strokeWidth={1.75} />;
  }
}

export function SadCupSvg({ className = "h-28 w-28" }) {
  return (
    <svg
      viewBox="0 0 120 110"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M47 29c-3-5 3-10 0-15"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="animate-steam opacity-30"
      />
      <path
        d="M64 27c3-4-2-9 1-13"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="animate-steam opacity-25"
        style={{ animationDelay: "0.7s" }}
      />
      <ellipse
        cx="56"
        cy="96"
        rx="34"
        ry="5"
        stroke="currentColor"
        strokeWidth="2.5"
        className="opacity-30"
      />
      <path
        d="M84 49h6c9 0 14 5 14 12s-5 12-14 12h-7"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-75"
      />
      <path
        d="M28 42h56v24c0 17-12 28-28 28S28 83 28 66V42Z"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
        className="opacity-85"
      />
      <ellipse
        cx="56"
        cy="42"
        rx="28"
        ry="6"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-75"
      />
      <path
        d="M39 54l9-3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M73 54l-9-3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="45"
        cy="61"
        r="2.8"
        fill="currentColor"
        className="animate-blink"
      />
      <circle
        cx="67"
        cy="61"
        r="2.8"
        fill="currentColor"
        className="animate-blink"
      />
      <path
        d="M47 77c4-5 14-5 18 0"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M67 65c0 0-3.2 4.2-3.2 6.4a3.2 3.2 0 1 0 6.4 0C70.2 69.2 67 65 67 65Z"
        fill="#38BDF8"
        className="animate-tear"
      />
    </svg>
  );
}

export function RainDropSvg({ className = "h-3.5 w-2.5" }) {
  return (
    <svg
      viewBox="0 0 10 14"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 0.5C5 0.5 0.8 5.8 0.8 9a4.2 4.2 0 0 0 8.4 0C9.2 5.8 5 0.5 5 0.5Z" />
    </svg>
  );
}

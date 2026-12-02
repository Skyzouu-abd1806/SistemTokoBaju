import type { Product } from "@/types";

interface ProductIconProps {
  type?: Product["iconType"];
  className?: string;
}

export function ProductIcon({
  type = "shirt",
  className = "h-7 w-7",
}: ProductIconProps) {
  if (type === "dress") {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M24 8H40L39 20L49 56H15L25 20L24 8Z"
          fill="#8B2435"
          stroke="#6F1B29"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "hijab") {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M32 7C19.5 7 12 16.5 12 30.5C12 43.5 18 55 32 57C46 55 52 43.5 52 30.5C52 16.5 44.5 7 32 7Z"
          fill="#8E6345"
          stroke="#755037"
          strokeWidth="1.2"
        />
        <ellipse cx="32" cy="28" rx="10" ry="12" fill="#FBEBD3" />
      </svg>
    );
  }

  if (type === "pants") {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M19 8H45L48 56H35.5L32 30L28.5 56H16L19 8Z"
          fill="#3E74AC"
          stroke="#2F5B88"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "jacket") {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M21 10L32 15L43 10L54 20L48 29L44 25V55H20V25L16 29L10 20L21 10Z"
          fill="#304E73"
          stroke="#223955"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M32 15V55" stroke="#1E324B" strokeWidth="1.4" />
      </svg>
    );
  }

  if (type === "tshirt") {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 11C25.5 15.5 38.5 15.5 42 11L54 18.5L48.5 29L43.5 25.5V54H20.5V25.5L15.5 29L10 18.5L22 11Z"
          fill="#2B2927"
          stroke="#1C1A19"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M23 9L32 16.5L41 9L54 19L47.5 28.5L43.5 25V55H20.5V25L16.5 28.5L10 19L23 9Z"
        fill="#F6F3EE"
        stroke="#C9C0B5"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M32 16.5V55" stroke="#D5CCC0" strokeWidth="1.2" />
      <circle cx="32" cy="24" r="1.5" fill="#231407" />
      <circle cx="32" cy="33" r="1.5" fill="#231407" />
      <circle cx="32" cy="42" r="1.5" fill="#231407" />
    </svg>
  );
}

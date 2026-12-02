import type { Product } from "@/types";

interface ProductIconProps {
  type?: Product["iconType"];
}

export function ProductIcon({ type = "shirt" }: ProductIconProps) {
  if (type === "dress") {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M13 6L15 11H21L23 6L26 8L23 14L27 30H9L13 14L10 8L13 6Z"
          fill="#8B2233"
        />
      </svg>
    );
  }

  if (type === "hijab") {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18 5C11.5 5 8 10 8 17C8 23.5 11 29.5 18 31C25 29.5 28 23.5 28 17C28 10 24.5 5 18 5Z"
          fill="#8D6346"
        />
        <ellipse cx="18" cy="16" rx="5.5" ry="6.5" fill="#F5EFE6" />
      </svg>
    );
  }

  if (type === "pants") {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M11 6H25L27 30H20L18 17L16 30H9L11 6Z"
          fill="#346596"
        />
      </svg>
    );
  }

  if (type === "jacket") {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 6L18 9L24 6L30 12L27 17L25 15V30H11V15L9 17L6 12L12 6Z"
          fill="#2F4E73"
        />
      </svg>
    );
  }

  if (type === "tshirt") {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 7C14 9.5 22 9.5 24 7L30 11L27 17L24 15V29H12V15L9 17L6 11L12 7Z"
          fill="#2D2A28"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      className="h-7 w-7"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M13 6L18 10L23 6L29 11L27 17L24 15V30H12V15L9 17L7 11L13 6Z"
        fill="#FFFFFF"
        stroke="#D4C9BA"
        strokeWidth="1.2"
      />
      <path d="M18 10V29" stroke="#E0D6C8" strokeWidth="1.2" />
    </svg>
  );
}

export function SajiloLogo({ size = 36 }: { size?: number }) {
  return (
    <span className="sajilo-brand">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="11" fill="#134E3A" />
        <path
          d="M20 8.5L11.5 12V19.2C11.5 24.7 15.1 29.7 20 31.5C24.9 29.7 28.5 24.7 28.5 19.2V12L20 8.5Z"
          stroke="#A3E635"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M16.2 20.2L18.9 22.8L24.2 17.3"
          stroke="#A3E635"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sajilo-wordmark">sajilo</span>
    </span>
  );
}

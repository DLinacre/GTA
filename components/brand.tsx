export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a
      href="#home"
      className={`brand ${footer ? "brand-footer" : ""}`}
      aria-label="VICE CITY home"
    >
      <svg
        className="brand-symbol"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={footer ? "brand-footer-gradient" : "brand-gradient"}
            x1="4"
            y1="4"
            x2="44"
            y2="44"
          >
            <stop stopColor="#ff65af" />
            <stop offset="1" stopColor="#a15bff" />
          </linearGradient>
        </defs>
        <circle
          cx="24"
          cy="24"
          r="21"
          stroke={
            footer ? "url(#brand-footer-gradient)" : "url(#brand-gradient)"
          }
          strokeWidth="2"
        />
        <path
          d="M24 36c2-8 3-15 1-22M25 15C18 7 10 10 7 18c6-4 10-4 18-3ZM25 15C29 6 38 7 42 13c-6-1-11 0-17 2ZM25 15C18 13 13 17 13 24c5-5 8-7 12-9ZM25 15c8-2 13 1 15 7-5-4-9-5-15-7ZM25 15c1-7-3-11-7-12 3 4 5 8 7 12Z"
          fill={footer ? "url(#brand-footer-gradient)" : "url(#brand-gradient)"}
        />
        <path
          d="M9 35h30M12 39h24M17 43h14"
          stroke="#ff5ca9"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="brand-type">
        <span className="brand-name">
          VICE <span>CITY</span>
          <i>✦</i>
        </span>
        <span className="brand-caption">THE GTA VI RESOURCE HUB</span>
      </span>
    </a>
  );
}

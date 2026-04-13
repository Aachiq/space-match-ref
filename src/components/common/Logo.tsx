export default function Logo({ className = "h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 40"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="SpaceMatch.ae"
    >
      <text
        x="140"
        y="30"
        textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, serif"
        fontSize="32"
        fontWeight="600"
        letterSpacing="0.5"
      >
        <tspan fill="#1a1a1a">Space</tspan>
        <tspan fill="#d6ac60">Match</tspan>
        <tspan fill="#1a1a1a">.ae</tspan>
      </text>
    </svg>
  );
}

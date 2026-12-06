import "./brand-logo.css";

// Logo Bệnh viện Quốc tế DAB: chữ DAB trên nền xanh navy, vạch nhịp tim màu cam
export default function BrandLogo({ size = 46 }: { size?: number }) {
  return (
    <svg
      className="brand-logo"
      width={size}
      height={size}
      viewBox="0 0 300 300"
      role="img"
      aria-label="Logo Bệnh viện Quốc tế DAB"
    >
      <rect x="8" y="8" width="284" height="284" rx="64" fill="#0c2a5c" />
      <text
        x="150"
        y="168"
        textAnchor="middle"
        fontFamily="Arial Black, Arial, Helvetica, sans-serif"
        fontWeight="900"
        fontSize="100"
        fill="#ffffff"
        letterSpacing="4"
      >
        DAB
      </text>
      <path
        d="M46 226 H104 L118 196 L134 248 L152 206 L166 226 H254"
        fill="none"
        stroke="#f58220"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
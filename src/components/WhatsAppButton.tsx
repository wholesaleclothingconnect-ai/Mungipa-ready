export function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/919471688888?text=Hi%2C%20I%20am%20interested%20in%20placing%20a%20bulk%20wholesale%20order.%20Please%20share%20more%20details."
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      style={{
        position: "fixed",
        bottom: "28px",
        right: "28px",
        zIndex: 999,
        width: "58px",
        height: "58px",
        borderRadius: "50%",
        background: "#25D366",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 20px rgba(37,211,102,0.45)",
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLAnchorElement).style.transform = "scale(1.1)";
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 6px 28px rgba(37,211,102,0.6)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLAnchorElement).style.transform = "scale(1)";
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 4px 20px rgba(37,211,102,0.45)";
      }}
    >
      {/* WhatsApp SVG icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        width="30"
        height="30"
        fill="white"
        aria-hidden="true"
      >
        <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.469 2.027 7.77L0 32l8.525-2.236A15.93 15.93 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.773-1.853l-.485-.288-5.059 1.327 1.349-4.927-.317-.507A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.265-9.878c-.397-.199-2.349-1.159-2.713-1.291-.364-.133-.629-.199-.894.199-.265.397-1.027 1.291-1.259 1.557-.232.265-.464.298-.861.1-.397-.199-1.676-.618-3.192-1.97-1.18-1.053-1.977-2.353-2.209-2.75-.232-.397-.025-.612.174-.81.179-.178.397-.464.596-.696.199-.232.265-.397.397-.662.133-.265.066-.497-.033-.696-.1-.199-.894-2.154-1.225-2.95-.322-.773-.65-.668-.894-.68l-.762-.013c-.265 0-.696.1-1.061.497-.364.397-1.39 1.357-1.39 3.311s1.423 3.84 1.621 4.105c.199.265 2.8 4.274 6.783 5.993.948.41 1.688.654 2.265.838.951.303 1.817.26 2.501.158.763-.114 2.349-.959 2.68-1.886.332-.927.332-1.722.232-1.886-.099-.165-.364-.265-.762-.464z" />
      </svg>

      {/* Pulse ring */}
      <span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: "2px solid #25D366",
          animation: "wa-pulse 2s ease-out infinite",
          pointerEvents: "none",
        }}
      />

      <style>{`
        @keyframes wa-pulse {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(1.7); opacity: 0; }
        }
      `}</style>
    </a>
  );
}

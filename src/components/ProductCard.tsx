import { useState, useEffect } from "react";
import { MessageCircle, X } from "lucide-react";
import type { Product } from "@/lib/supabase";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [lightbox, setLightbox] = useState(false);

  const handleEnquiry = () => {
    const text = encodeURIComponent(
      `Hi, I am interested in ordering: ${product.name}\n\nPlease share wholesale pricing and minimum order quantity.`
    );
    window.open(`https://wa.me/919471688888?text=${text}`, "_blank");
  };

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <>
      <div
        className="group bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1"
        style={{ border: "1px solid #E0D9CE", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
        onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)"; }}
      >
        {/* Image — click to preview, NOT WhatsApp */}
        <div
          className="relative overflow-hidden"
          style={{ height: "280px", background: "#D4C9B5", cursor: "zoom-in" }}
          onClick={() => setLightbox(true)}
        >
          <img
            src={product.image_url || "https://placehold.co/400x280/D4C9B5/2D3B2D?text=No+Image"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/400x280/D4C9B5/2D3B2D?text=No+Image"; }}
          />
          <div className="absolute inset-0 bg-[#1A1A1A]/0 group-hover:bg-[#1A1A1A]/20 transition-colors duration-500" />

          {/* Wholesale badge */}
          <div className="absolute top-3 left-3">
            <span
              className="text-white"
              style={{
                background: "#2D3B2D", fontSize: "11px", fontFamily: "Inter, sans-serif",
                fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", padding: "4px 10px",
              }}
            >
              Wholesale
            </span>
          </div>

          {/* Hover: WhatsApp enquiry button */}
          <button
            onClick={e => { e.stopPropagation(); handleEnquiry(); }}
            className="absolute bottom-3 left-3 right-3 bg-white py-2.5 text-[11px] font-medium uppercase tracking-wider opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2"
            style={{ color: "#2D3B2D", fontFamily: "Inter, sans-serif" }}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Enquire on WhatsApp
          </button>
        </div>

        <div className="p-5">
          <h3
            className="font-serif font-bold mb-1 line-clamp-1"
            style={{ fontSize: "20px", color: "#1A1A1A", fontFamily: "Cormorant Garamond, serif" }}
          >
            {product.name}
          </h3>
          {product.description && (
            <p
              className="leading-relaxed line-clamp-2 mb-3"
              style={{ fontSize: "14px", color: "#555555", fontFamily: "Inter, sans-serif" }}
            >
              {product.description}
            </p>
          )}
          <button
            onClick={handleEnquiry}
            className="hover:underline transition-all"
            style={{ fontSize: "13px", color: "#2D3B2D", fontFamily: "Inter, sans-serif", fontWeight: 500 }}
          >
            Get Wholesale Price →
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 9999,
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
            animation: "lb-in 0.18s ease",
          }}
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            style={{
              position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,0.15)",
              border: "none", color: "#fff", width: 40, height: 40, borderRadius: "50%",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18,
            }}
          >
            <X size={18} />
          </button>
          <img
            src={product.image_url || "https://placehold.co/800x600/D4C9B5/2D3B2D?text=No+Image"}
            alt={product.name}
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: "min(92vw, 860px)", maxHeight: "85vh",
              objectFit: "contain", boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
              animation: "lb-scale 0.2s ease",
            }}
          />
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)",
              color: "#fff", fontSize: 15, fontFamily: "Cormorant Garamond, serif",
              fontWeight: 600, textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)",
              pointerEvents: "none",
            }}
          >
            {product.name}
          </div>
          <style>{`
            @keyframes lb-in { from { opacity: 0 } to { opacity: 1 } }
            @keyframes lb-scale { from { transform: scale(0.92) } to { transform: scale(1) } }
          `}</style>
        </div>
      )}
    </>
  );
}

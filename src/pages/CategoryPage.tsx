import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ProductCard } from "@/components/ProductCard";
import { Phone, MessageCircle, ChevronRight, Loader2 } from "lucide-react";
import { SUPABASE_URL, SUPABASE_KEY, PRODUCTS_TABLE, trackVisit, type Product } from "@/lib/supabase";

interface CategoryPageProps {
  category: string;
  slug: string;
}

const HERO_IMAGES: Record<string, string> = {
  "Fancy Salwar Suit":   "https://i.ibb.co/KpZM3FXL/Chat-GPT-Image-Jun-13-2026-11-30-04-AM.png",
  "Ready Made Kurti":    "https://i.ibb.co/GQTfxxrK/Chat-GPT-Image-Jun-13-2026-11-48-56-AM.png",
  "Nighty Collection":   "https://i.ibb.co/LDBGnTtP/Chat-GPT-Image-Jun-13-2026-12-02-49-PM.png",
  "Dupatta Collection":  "https://i.ibb.co/1GWrx5DF/Chat-GPT-Image-Jun-13-2026-12-01-07-PM.png",
  "Stole Collection":    "https://i.ibb.co/wZDRx8kf/Chat-GPT-Image-Jun-13-2026-12-02-59-PM.png",
};

const HERO_DESC: Record<string, string> = {
  "Fancy Salwar Suit":   "Exquisite ethnic silhouettes in vibrant prints and premium fabrics — curated for bulk wholesale buyers.",
  "Ready Made Kurti":    "Contemporary kurties blending tradition with modern sensibility — crafted for boutiques and resellers.",
  "Nighty Collection":   "Comfortable, elegant nightwear in breathable fabrics — a trusted wholesale staple for retailers.",
  "Dupatta Collection":  "Handpicked dupattas in chiffon, georgette, and embroidered weaves — premium wholesale quality.",
  "Stole Collection":    "Premium stoles in rich textures and heritage prints — ideal for fashion-forward retail buyers.",
};

export default function CategoryPage({ category }: CategoryPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true); setError(null);
    trackVisit(category);
    fetch(
      `${SUPABASE_URL}/rest/v1/${PRODUCTS_TABLE}?category=eq.${encodeURIComponent(category)}&is_active=eq.true&order=created_at.desc`,
      { headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` } }
    )
      .then(r => r.json())
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setError("Unable to load products. Please try again later."))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>
      <Navbar />

      {/* HERO */}
      <section className="pt-20 relative">
        <div className="relative overflow-hidden" style={{ 
          height: "300px",
          backgroundImage: `url("${HERO_IMAGES[category] || ''}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}>
          <div className="absolute inset-0" style={{ background: "rgba(0, 0, 0, 0.25)" }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <div className="flex items-center gap-2 text-white/50 text-[11px] mb-4 uppercase tracking-[0.2em]" style={{ fontFamily: "Inter, sans-serif" }}>
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/#collections" className="hover:text-white transition-colors">Collections</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">{category}</span>
            </div>
            <h1 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(32px,5vw,48px)" }}>{category}</h1>
            <p className="max-w-xl text-sm md:text-base" style={{ color: "rgba(255,255,255,0.75)", fontFamily: "Inter, sans-serif" }}>
              {HERO_DESC[category]}
            </p>
          </div>
        </div>
      </section>

      {/* PRODUCT GRID */}
      <section className="py-20" style={{ background: "#F5F0E8" }}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between mb-10">
            <h2 className="font-serif font-bold" style={{ fontSize: "26px", color: "#1A1A1A" }}>
              {loading ? "Loading products…" : error ? "Collection" : `${products.length} Product${products.length !== 1 ? "s" : ""} Available`}
            </h2>
            <span style={{ fontSize: "11px", color: "#555555", fontFamily: "Inter, sans-serif", letterSpacing: "0.15em", textTransform: "uppercase", border: "1px solid #E0D9CE", padding: "6px 16px" }}>
              B2B Wholesale
            </span>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: "#2D3B2D" }} />
              <p style={{ color: "#555555", fontSize: "14px", fontFamily: "Inter, sans-serif" }}>Loading collection…</p>
            </div>
          )}

          {!loading && error && (
            <div className="text-center py-32">
              <p className="text-sm mb-6" style={{ color: "#C84B31", fontFamily: "Inter, sans-serif" }}>{error}</p>
              <button onClick={() => window.location.reload()}
                className="transition-colors"
                style={{ border: "1px solid #E0D9CE", color: "#1A1A1A", padding: "10px 24px", fontSize: "14px", fontFamily: "Inter, sans-serif" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#2D3B2D"; (e.currentTarget as HTMLButtonElement).style.color = "#2D3B2D"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#E0D9CE"; (e.currentTarget as HTMLButtonElement).style.color = "#1A1A1A"; }}>
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="text-center py-32">
              <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center" style={{ background: "#E0D9CE" }}>
                <span className="text-3xl">🧵</span>
              </div>
              <h3 className="font-serif font-bold mb-3" style={{ fontSize: "26px", color: "#1A1A1A" }}>Coming Soon</h3>
              <p style={{ color: "#555555", fontSize: "14px", fontFamily: "Inter, sans-serif", maxWidth: "320px", margin: "0 auto" }}>
                No products available yet in this category. Check back soon — new arrivals are added regularly.
              </p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ENQUIRY CTA */}
      <section style={{ background: "#1A1A1A" }} className="py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#C4A882", fontWeight: 500, textTransform: "uppercase" }}>
              B2B Wholesale Enquiry
            </span>
            <h2 className="font-serif font-bold text-white mt-3 mb-4" style={{ fontSize: "clamp(28px,4vw,38px)" }}>
              Interested in Bulk Orders?
            </h2>
            <p className="mb-8 text-sm leading-relaxed max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.55)", fontFamily: "Inter, sans-serif" }}>
              Contact our team directly to discuss bulk pricing, minimum quantities, and delivery to your location. We serve retailers across Bihar, Jharkhand, and Uttar Pradesh.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="tel:+919471688888"
                className="flex items-center justify-center gap-2 text-white px-10 py-4 text-sm font-medium tracking-wide hover:opacity-90 transition-opacity"
                style={{ background: "#2D3B2D", fontFamily: "Inter, sans-serif" }}>
                <Phone className="w-4 h-4" /> Call +91 9471688888
              </a>
              <a href={`https://wa.me/919471688888?text=${encodeURIComponent(`Hi, I am interested in bulk orders for ${category}. Please share more details.`)}`}
                target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 text-white px-10 py-4 text-sm font-medium tracking-wide hover:opacity-90 transition-opacity"
                style={{ background: "#25D366", fontFamily: "Inter, sans-serif" }}>
                <MessageCircle className="w-4 h-4" /> WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}

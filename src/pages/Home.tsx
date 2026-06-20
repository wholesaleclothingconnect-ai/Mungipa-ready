import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ImageCarousel } from "@/components/ImageCarousel";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { trackVisit, type CategoryImage, SUPABASE_URL, SUPABASE_KEY } from "@/lib/supabase";
import {
  ArrowRight, Phone, MessageCircle, CheckCircle, Award, Truck,
  Users, Package, Star, MapPin, Clock, ChevronRight, Building2,
  Scissors, ShoppingBag, Play
} from "lucide-react";

/* ─── Scroll reveal hook ─────────────────────────────── */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useScrollReveal();
  return (
    <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}>
      {children}
    </div>
  );
}

/* ─── Data ───────────────────────────────────────────── */
const CAROUSEL_IMAGES = [
  { url: "https://i.ibb.co/69DcRcJ/unnamed.webp", title: "Store Exterior" },
  { url: "https://i.ibb.co/9HNH33LB/unnamed-1.webp", title: "Store Interior" },
  { url: "https://i.ibb.co/vx5VzbT8/unnamed-2.webp", title: "Warehouse" },
  { url: "https://i.ibb.co/20j1Kg80/unnamed-3.webp", title: "Bulk Inventory" },
  { url: "https://i.ibb.co/qYdgf64G/unnamed-4.jpg", title: "Packaging" },
  { url: "https://i.ibb.co/mVjHNKtc/unnamed-4.webp", title: "Customer Visit" },
];

const COLLECTIONS = [
  { title: "Fancy Salwar Suit",   href: "/fancy-salwar", desc: "Exquisite ethnic silhouettes in vibrant prints and premium fabrics for the discerning retailer.", img: "https://placehold.co/400x280/D4C9B5/2D3B2D?text=Fancy+Salwar+Suit" },
  { title: "Ready Made Kurti",    href: "/kurti",         desc: "Contemporary kurties blending tradition with modern sensibility — for boutiques and resellers.",  img: "https://placehold.co/400x280/C8BDA8/2D3B2D?text=Ready+Made+Kurti" },
  { title: "Nighty Collection",   href: "/nighty",        desc: "Comfortable, elegant nightwear crafted in breathable fabrics. A trusted wholesale staple.",       img: "https://placehold.co/400x280/BEB5A2/2D3B2D?text=Nighty+Collection" },
  { title: "Dupatta Collection",  href: "/dupatta",       desc: "Handpicked dupattas in chiffon, georgette, and embroidered weaves — wholesale quality.",          img: "https://placehold.co/400x280/D0C5B0/2D3B2D?text=Dupatta+Collection" },
  { title: "Stole Collection",    href: "/stole",         desc: "Premium stoles in rich textures and heritage prints for fashion-forward retail buyers.",           img: "https://placehold.co/400x280/C4BAA6/2D3B2D?text=Stole+Collection" },
];

const SERVICES = [
  { icon: Package,   title: "Wholesale Fabric Supply",       desc: "Direct-to-retailer bulk supply with consistent quality standards across every order." },
  { icon: Truck,     title: "Same Day Dispatch",              desc: "Swift order processing and same-day dispatch keeping your business moving." },
  { icon: Scissors,  title: "Bulk Order Customization",       desc: "Custom colour, size, and print requirements accommodated for large wholesale buyers." },
  { icon: Building2, title: "Walk-In & Direct Buying",        desc: "Visit our Patna showroom directly — see, touch, and select products before buying." },
  { icon: MapPin,    title: "Pan Bihar Supply Network",        desc: "Extensive distribution covering Bihar, Jharkhand, and select regions of Uttar Pradesh." },
  { icon: Users,     title: "Trusted B2B Support",            desc: "Dedicated support for retailers, boutiques, and resellers with 40+ years of experience." },
];

const TESTIMONIALS = [
  { name: "Rajesh Sharma",   business: "Sharma Boutique, Muzaffarpur", rating: 5, text: "We have been sourcing from Mungipa Textile for over 12 years. The quality is unmatched at wholesale prices. Sunil ji personally ensures every batch meets our requirements. Absolutely reliable." },
  { name: "Priya Gupta",     business: "Fashion Hub, Ranchi",          rating: 5, text: "As a boutique owner in Jharkhand, finding a trusted wholesale supplier was a challenge until we found Mungipa. Their Fancy Salwar Suit collection moves out of our store within days of arrival." },
  { name: "Mohammed Raza",   business: "Raza Garment Store, Darbhanga",rating: 5, text: "Best B2B wholesale supplier in Bihar without doubt. Same-day dispatch has transformed how we manage our inventory. Their Kurti collection is exceptional quality at wholesale rates." },
];

const WHY_US = [
  { icon: Award,       title: "40+ Years Experience",   desc: "Established in 1984, we bring four decades of textile expertise to every wholesale partnership." },
  { icon: CheckCircle, title: "1000+ Retail Partners",  desc: "Over 1000 retail partners across Bihar and Jharkhand trust us with their core inventory sourcing." },
  { icon: ShoppingBag, title: "Direct Factory Sourcing", desc: "We source directly from manufacturers, cutting costs and ensuring premium quality at every level." },
  { icon: Package,     title: "Bulk Order Support",      desc: "Minimum quantity flexibility and bulk pricing tailored for retailers of every scale." },
  { icon: Truck,       title: "Same Day Dispatch",       desc: "Order today, receive tomorrow. Our logistics network ensures rapid fulfilment across the region." },
  { icon: Users,       title: "Personalized Assistance", desc: "Sunil Kumar Agarwal and team provide direct, no-middleman assistance to every B2B buyer." },
];

/* ─── Inline contact form ────────────────────────────── */
function ContactForm() {
  const [form, setForm] = useState({ name: "", business: "", phone: "", city: "", requirement: "", message: "" });
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(
      `https://wa.me/919471688888?text=${encodeURIComponent(`New Enquiry\nName: ${form.name}\nBusiness: ${form.business}\nPhone: ${form.phone}\nCity: ${form.city}\nRequirement: ${form.requirement}\nMessage: ${form.message}`)}`,
      "_blank"
    );
  };
  const inp = "w-full px-4 py-3 text-sm bg-white text-[#1A1A1A] placeholder-[#AAAAAA] focus:outline-none transition-colors";
  const lbl = "block text-[11px] font-medium uppercase tracking-[0.13em] text-[#1A1A1A] mb-2";
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Your Name *</label>
          <input name="name" value={form.name} onChange={onChange} required placeholder="Sunil Sharma" className={inp} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Business Name *</label>
          <input name="business" value={form.business} onChange={onChange} required placeholder="Your Store Name" className={inp} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Phone Number *</label>
          <input name="phone" value={form.phone} onChange={onChange} required placeholder="+91 XXXXX XXXXX" className={inp} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Your City *</label>
          <input name="city" value={form.city} onChange={onChange} required placeholder="Patna, Ranchi…" className={inp} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      </div>
      <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Requirement</label>
        <select name="requirement" value={form.requirement} onChange={onChange} className={inp} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
          onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }}>
          <option value="">Select a category</option>
          <option>Fancy Salwar Suit</option><option>Ready Made Kurti</option><option>Nighty Collection</option>
          <option>Dupatta Collection</option><option>Stole Collection</option><option>Other</option>
        </select></div>
      <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Your Message</label>
        <textarea name="message" value={form.message} onChange={onChange} rows={4} placeholder="Tell us about your bulk order requirements…"
          className={`${inp} resize-none`} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
          onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      <button type="submit"
        className="w-full text-white font-semibold py-4 text-sm flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
        style={{ background: "#25D366", fontFamily: "Inter, sans-serif" }}>
        <MessageCircle className="w-5 h-5" /> Send Enquiry on WhatsApp
      </button>
    </form>
  );
}

/* ─── Main component ─────────────────────────────────── */
export default function Home() {
  const [categoryImages, setCategoryImages] = useState<Record<string, string>>({});

  useEffect(() => {
    trackVisit("Home");

    const fetchCategoryImages = async () => {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/category_images?select=*`,
        {
          headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`
          }
        }
      );
      const data = await res.json();
      return data;
    };

    fetchCategoryImages()
      .then((data) => {
        const map: Record<string, string> = {};
        if (Array.isArray(data)) {
          data.forEach(x => {
            if (x.category_name && x.image_url) {
              map[x.category_name] = x.image_url;
            }
          });
        }
        setCategoryImages(map);
      })
      .catch(err => {
        console.error("Error fetching homepage category images:", err);
      });
  }, []);

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>
      <Navbar />

      {/* ── HERO ─────────────────────────────────────── */}
      <section id="home" className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden" style={{ background: "#F5F0E8" }}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-12 lg:gap-16 items-center">
            {/* Text side */}
            <div className="order-2 lg:order-1">
              {/* Filled badge */}
              <div className="inline-flex items-center gap-3 mb-8 px-4 py-2 text-white" style={{ background: "#2D3B2D" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", fontWeight: 500 }} className="uppercase">
                  Wholesale Partner Since 1984
                </span>
              </div>

              <h1 className="font-serif font-bold leading-[1.05] mb-6" style={{ fontSize: "clamp(42px,6vw,64px)", color: "#1A1A1A" }}>
                Premium Wholesale<br />
                <em style={{ fontStyle: "italic", color: "#2D3B2D", fontFamily: "Cormorant Garamond, serif" }}>Fashion</em>
                {" "}Collection
              </h1>

              <p className="text-base leading-relaxed mb-8 max-w-xl" style={{ color: "#2C2C2C", fontSize: "16px" }}>
                Serving retailers, boutiques, and resellers with trusted wholesale fashion products since 1984. Bihar's most respected B2B clothing supplier.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <span 
                  onClick={() => document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-2 text-white px-8 py-[14px] text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
                  style={{ background: "#2D3B2D", fontFamily: "Inter, sans-serif" }}
                >
                  View Collections <ArrowRight className="w-4 h-4" />
                </span>
                <Link href="/contact">
                  <span className="inline-flex items-center gap-2 px-8 py-[13px] text-sm font-medium cursor-pointer hover:bg-[#2D3B2D] hover:text-white transition-all"
                    style={{ border: "1.5px solid #2D3B2D", color: "#2D3B2D", fontFamily: "Inter, sans-serif" }}>
                    Contact Us
                  </span>
                </Link>
              </div>

              <div className="flex flex-wrap gap-6">
                {["Since 1984", "B2B Wholesale Only", "Pan Bihar Supply", "Same Day Dispatch"].map(b => (
                  <div key={b} className="flex items-center gap-2 text-sm" style={{ color: "#1A1A1A" }}>
                    <CheckCircle className="w-4 h-4 shrink-0" style={{ color: "#2D3B2D" }} />
                    {b}
                  </div>
                ))}
              </div>
            </div>

            {/* Image side */}
            <div className="order-1 lg:order-2 relative">
              <div className="relative">
                <img src="https://i.ibb.co/gZ1kxZP4/unnamed.jpg"
                  alt="Mungipa Textile Premium Collection" className="w-full h-full object-cover" loading="lazy" style={{ objectFit: "cover" }} />
                <div className="absolute inset-0 bg-[#C4A882]/10 pointer-events-none" />
                <div className="absolute -bottom-6 -left-6 text-white p-5 hidden sm:block" style={{ background: "#2D3B2D" }}>
                  <p className="font-serif font-bold" style={{ fontSize: "30px", color: "#FFFFFF" }}>40+</p>
                  <p className="text-xs font-medium opacity-80 mt-1" style={{ fontFamily: "Inter, sans-serif" }}>Years of Trust</p>
                </div>
                <div className="absolute top-6 -right-6 text-white p-4 hidden sm:block" style={{ background: "#1A1A1A" }}>
                  <p className="font-serif font-bold" style={{ fontSize: "26px", color: "#FFFFFF" }}>1000+</p>
                  <p className="text-xs font-medium opacity-70 mt-1" style={{ fontFamily: "Inter, sans-serif" }}>Retail Partners</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ──────────────────────────────── */}
      <section style={{ background: "#1A1A1A" }} className="py-12">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5">
            {[
              { value: "1984", label: "Established" },
              { value: "40+",  label: "Years Experience" },
              { value: "1000+",label: "Retail Partners" },
              { value: "3+",   label: "States Supplied" },
              { value: "B2B",  label: "Wholesale Only" },
            ].map((stat, i) => (
              <div key={stat.label} className="text-center px-4 py-3"
                style={{ borderRight: i < 4 ? "1px solid #333333" : "none" }}>
                <p className="font-serif font-bold mb-1" style={{ fontSize: "36px", color: "#FFFFFF", fontFamily: "Cormorant Garamond, serif" }}>
                  {stat.value}
                </p>
                <p style={{ fontSize: "12px", color: "#AAAAAA", fontFamily: "Inter, sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ────────────────────────────────────── */}
      <section id="about" style={{ background: "#F5F0E8" }} className="py-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <div className="relative">
                <img src="https://i.ibb.co/m5Wg1Q3z/njnd.jpg"
                  alt="Mungipa Textile Store" className="w-full h-full object-cover" loading="lazy" style={{ objectFit: "cover" }} />
                <div className="absolute top-6 left-6 text-white px-5 py-4 text-center" style={{ background: "#1A1A1A" }}>
                  <p className="font-serif font-bold" style={{ fontSize: "22px", color: "#C4A882" }}>Est.</p>
                  <p className="font-serif font-bold" style={{ fontSize: "32px", color: "#FFFFFF" }}>1984</p>
                </div>
              </div>
            </Reveal>
            <Reveal>
              <div className="space-y-6">
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
                  Our Story
                </span>
                <h2 className="font-serif font-bold leading-tight" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>
                  A Wholesale Supplier Built On Trust &{" "}
                  <em style={{ fontStyle: "italic", color: "#2D3B2D" }}>Quality.</em>
                </h2>
                <p className="leading-relaxed" style={{ color: "#2C2C2C", fontSize: "15px" }}>
                  Founded in 1984 by Sunil Kumar Agarwal, Mungipa Textile has grown from a modest storefront in Patna into Bihar's most trusted B2B wholesale clothing supplier. Located at the prestigious Khetan Super Market on Birla Mandir Road, we have spent four decades building relationships with over 1,000 retailers across Bihar, Jharkhand, and Uttar Pradesh.
                </p>
                <p className="leading-relaxed" style={{ color: "#2C2C2C", fontSize: "15px" }}>
                  Our philosophy is simple: deliver exceptional quality at true wholesale prices, backed by reliable service and personal attention.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  {[
                    { icon: Award,       title: "Since 1984",      desc: "Four decades of excellence" },
                    { icon: Package,     title: "Bulk Orders",      desc: "B2B wholesale model only" },
                    { icon: CheckCircle, title: "Premium Quality",  desc: "Curated, consistent stock" },
                    { icon: MapPin,      title: "Pan Bihar Supply", desc: "3+ states distribution" },
                  ].map(item => (
                    <div key={item.title} className="flex items-start gap-3 p-4 bg-white"
                      style={{ borderLeft: "3px solid #2D3B2D" }}>
                      <item.icon className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#2D3B2D" }} />
                      <div>
                        <p className="font-semibold text-sm" style={{ color: "#1A1A1A", fontFamily: "Inter, sans-serif" }}>{item.title}</p>
                        <p className="text-xs mt-0.5" style={{ color: "#555555", fontFamily: "Inter, sans-serif" }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── COLLECTIONS ──────────────────────────────── */}
      <section id="collections" className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-16">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
              Wholesale Catalogue
            </span>
            <h2 className="font-serif font-bold mt-3 mb-4" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>Our Collections</h2>
            <p style={{ color: "#2C2C2C", fontSize: "15px", maxWidth: "520px", margin: "0 auto" }}>
              Curated wholesale selections crafted for retailers, boutiques, and resellers who demand quality without compromise.
            </p>
          </Reveal>

          {/* 5 equal cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {COLLECTIONS.map(col => (
              <Reveal key={col.title}>
                <Link href={col.href}>
                  <div className="group cursor-pointer bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 rounded-lg"
                    style={{ border: "1px solid #E0D9CE", borderRadius: "8px" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}>
                    <div className="relative overflow-hidden" style={{ height: "250px", background: "#D4C9B5", borderTopLeftRadius: "8px", borderTopRightRadius: "8px" }}>
                      <img src={categoryImages[col.title] || col.img} alt={col.title} loading="lazy"
                        className="w-full h-[250px] object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        style={{ width: "100%", height: "250px", objectFit: "cover", objectPosition: "center", borderTopLeftRadius: "8px", borderTopRightRadius: "8px" }} />
                      <div className="absolute inset-0 bg-[#1A1A1A]/0 group-hover:bg-[#1A1A1A]/20 transition-colors duration-500" />
                      <div className="absolute top-3 left-3">
                        <span className="text-white" style={{
                          background: "#2D3B2D", fontSize: "11px", fontFamily: "Inter, sans-serif",
                          fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", padding: "4px 10px"
                        }}>Wholesale</span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif font-bold mb-2" style={{ fontSize: "20px", color: "#1A1A1A" }}>{col.title}</h3>
                      <p className="mb-3 line-clamp-2" style={{ fontSize: "14px", color: "#555555", fontFamily: "Inter, sans-serif" }}>{col.desc}</p>
                      <span className="flex items-center gap-1 hover:underline" style={{ fontSize: "13px", color: "#2D3B2D", fontFamily: "Inter, sans-serif", fontWeight: 500 }}>
                        View Collection <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ─────────────────────────────────── */}
      <section id="services" className="py-24 bg-white border-t" style={{ borderColor: "#E0D9CE" }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-16">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
              What We Offer
            </span>
            <h2 className="font-serif font-bold mt-3 mb-4" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>Our Services</h2>
            <p style={{ color: "#2C2C2C", fontSize: "15px", maxWidth: "520px", margin: "0 auto" }}>
              Everything a wholesale buyer needs, built on four decades of supply chain expertise and personal service.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map(svc => (
              <Reveal key={svc.title}>
                <div className="group p-8 bg-white transition-all duration-300 hover:-translate-y-1"
                  style={{ border: "1px solid #E0D9CE" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#2D3B2D"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.10)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#E0D9CE"; (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}>
                  <div className="w-12 h-12 flex items-center justify-center mb-5 group-hover:bg-[#2D3B2D] transition-colors duration-300"
                    style={{ background: "rgba(45,59,45,0.08)" }}>
                    <svc.icon className="w-6 h-6 group-hover:text-white transition-colors duration-300" style={{ color: "#2D3B2D" }} />
                  </div>
                  <h3 className="font-serif font-bold mb-3" style={{ fontSize: "18px", color: "#1A1A1A" }}>{svc.title}</h3>
                  <p style={{ fontSize: "14px", color: "#555555", fontFamily: "Inter, sans-serif", lineHeight: "1.65" }}>{svc.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── STORE SHOWCASE ───────────────────────────── */}
      <section id="store" style={{ background: "#1A1A1A" }} className="py-24 overflow-hidden">
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-12">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#C4A882", fontWeight: 500, textTransform: "uppercase" }}>
              Behind The Scenes
            </span>
            <h2 className="font-serif font-bold mt-3 mb-2 text-white" style={{ fontSize: "clamp(30px,4vw,42px)" }}>
              Take a quick look{" "}
              <em style={{ fontStyle: "italic", color: "#C4A882" }}>inside</em>{" "}
              our store
            </h2>
          </Reveal>

          <Reveal className="mb-12">
            <div className="relative max-w-3xl mx-auto w-full h-[250px] sm:h-[380px] md:h-[450px] overflow-hidden"
              style={{ background: "#111111", border: "1px solid #333333", borderRadius: "12px" }}>
              <iframe
                id="store-tour-video"
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/NVWzdAoQ09I?rel=0&modestbranding=1"
                title="Mungipa Textile Store Tour"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', height: '100%', borderRadius: '12px' }}
              />
            </div>
          </Reveal>

          <Reveal>
            <ImageCarousel images={CAROUSEL_IMAGES} accentColor="#C4A882" />
          </Reveal>
        </div>
      </section>

      {/* ── WHY CHOOSE US ────────────────────────────── */}
      <section style={{ background: "#F5F0E8" }} className="py-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
                Why Retailers Choose Us
              </span>
              <h2 className="font-serif font-bold leading-tight mt-3 mb-6" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>
                Four Decades of Uncompromising{" "}
                <em style={{ fontStyle: "italic", color: "#2D3B2D" }}>Wholesale Excellence</em>
              </h2>
              <p className="leading-relaxed mb-8" style={{ color: "#2C2C2C", fontSize: "15px" }}>
                When retailers across Bihar and Jharkhand need a supplier they can count on, they come to Mungipa Textile. Our reputation was built one reliable order at a time, over 40 years.
              </p>
              <Link href="/contact">
                <span className="inline-flex items-center gap-2 text-white px-8 py-4 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
                  style={{ background: "#2D3B2D", fontFamily: "Inter, sans-serif" }}>
                  Become a Wholesale Partner <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WHY_US.map(item => (
                <Reveal key={item.title}>
                  <div className="flex items-start gap-4 p-5 bg-white transition-all duration-300"
                    style={{ border: "1px solid #E0D9CE" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#2D3B2D"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#E0D9CE"; }}>
                    <div className="w-10 h-10 flex items-center justify-center shrink-0" style={{ background: "rgba(45,59,45,0.08)" }}>
                      <item.icon className="w-5 h-5" style={{ color: "#2D3B2D" }} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm mb-1" style={{ color: "#1A1A1A", fontFamily: "Inter, sans-serif" }}>{item.title}</p>
                      <p className="text-xs leading-relaxed" style={{ color: "#555555", fontFamily: "Inter, sans-serif" }}>{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-16">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
              What Our Partners Say
            </span>
            <h2 className="font-serif font-bold mt-3 mb-4" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>
              Trusted by 1000+ Retailers
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <Reveal key={t.name}>
                <div className="p-8 bg-white" style={{ border: "1px solid #E0D9CE" }}>
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4" style={{ fill: "#C4A882", color: "#C4A882" }} />
                    ))}
                  </div>
                  <p className="font-serif leading-relaxed mb-6" style={{ fontSize: "16px", color: "#2C2C2C", fontStyle: "italic" }}>
                    "{t.text}"
                  </p>
                  <div style={{ borderTop: "1px solid #E0D9CE" }} className="pt-4">
                    <p className="font-semibold" style={{ color: "#1A1A1A", fontFamily: "Inter, sans-serif", fontSize: "14px" }}>{t.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: "#555555", fontFamily: "Inter, sans-serif" }}>{t.business}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT FORM ─────────────────────────────── */}
      <section id="contact" style={{ background: "#F5F0E8", borderTop: "1px solid #E0D9CE" }} className="py-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <Reveal>
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
                Get In Touch
              </span>
              <h2 className="font-serif font-bold leading-tight mt-3 mb-6" style={{ fontSize: "clamp(32px,4vw,42px)", color: "#1A1A1A" }}>
                Start Your Wholesale Partnership Today
              </h2>
              <p className="leading-relaxed mb-8" style={{ color: "#2C2C2C", fontSize: "15px" }}>
                Fill in the form and we will get in touch within 24 hours. Alternatively, call or WhatsApp us directly for immediate assistance.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Phone, label: "+91 9471688888", href: "tel:+919471688888" },
                  { icon: MapPin, label: "Khetan Super Market, Birla Mandir Road, Patna", href: "#" },
                  { icon: Clock, label: "10:30 AM – 8:30 PM Daily", href: "#" },
                ].map(item => (
                  <a key={item.label} href={item.href} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 flex items-center justify-center transition-colors" style={{ background: "rgba(45,59,45,0.08)" }}>
                      <item.icon className="w-4 h-4 transition-colors" style={{ color: "#2D3B2D" }} />
                    </div>
                    <span className="text-sm" style={{ color: "#2C2C2C", fontFamily: "Inter, sans-serif" }}>{item.label}</span>
                  </a>
                ))}
              </div>
            </Reveal>
            <Reveal>
              <div className="bg-white p-8 md:p-10" style={{ border: "1px solid #E0D9CE" }}>
                <ContactForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}

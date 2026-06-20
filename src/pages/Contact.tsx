import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Phone, MessageCircle, MapPin, Clock, Users, ChevronDown, ChevronUp } from "lucide-react";
import { trackVisit } from "@/lib/supabase";

const FAQS = [
  { q: "What is the minimum order quantity for wholesale purchases?", a: "We cater exclusively to B2B buyers. Minimum order quantities vary by category — typically starting from 12–24 pieces per design. Contact us to discuss your specific requirements." },
  { q: "Which regions do you supply to?", a: "We supply across Pan Bihar, Jharkhand, and selected regions of Uttar Pradesh. For other regions, please contact us to discuss delivery arrangements." },
  { q: "What are your payment terms for bulk orders?", a: "We accept advance payments for new buyers. Established retail partners with a history of orders may be eligible for credit terms. Please contact Sunil Kumar Agarwal directly to discuss terms." },
  { q: "Do you offer same-day dispatch?", a: "Yes. Orders confirmed and paid before 12 PM are typically dispatched the same day. Our logistics network ensures timely delivery to major cities in our supply region." },
  { q: "Can I visit your store to select products in person?", a: "Absolutely. Walk-in buying is welcomed at our Patna showroom: Khetan Super Market, 6th Floor, Birla Mandir Road, Patna. We are open 10:30 AM to 8:30 PM daily." },
  { q: "Do you provide custom orders — specific colours, sizes, or prints?", a: "Yes, bulk order customization is available for established partners. Minimum quantities apply for custom runs. Please connect with us directly to discuss your requirements." },
  { q: "Are you open on Sundays and public holidays?", a: "Our store operates 10:30 AM to 8:30 PM daily, including most public holidays. We recommend calling ahead on major festival days to confirm availability." },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid #E0D9CE" }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left gap-4 hover:opacity-80 transition-opacity">
        <span className="font-medium" style={{ color: "#1A1A1A", fontFamily: "Inter, sans-serif", fontSize: "15px" }}>{q}</span>
        {open
          ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#2D3B2D" }} />
          : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#555555" }} />}
      </button>
      {open && (
        <div className="pb-5" style={{ color: "#555555", fontFamily: "Inter, sans-serif", fontSize: "14px", lineHeight: "1.65" }}>
          {a}
        </div>
      )}
    </div>
  );
}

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
          <input name="name" value={form.name} onChange={onChange} required placeholder="Sunil Sharma" className={inp}
            style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Business Name *</label>
          <input name="business" value={form.business} onChange={onChange} required placeholder="Your Store Name" className={inp}
            style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Phone Number *</label>
          <input name="phone" value={form.phone} onChange={onChange} required placeholder="+91 XXXXX XXXXX" className={inp}
            style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
        <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Your City *</label>
          <input name="city" value={form.city} onChange={onChange} required placeholder="Patna, Ranchi…" className={inp}
            style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
            onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      </div>
      <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Requirement</label>
        <select name="requirement" value={form.requirement} onChange={onChange} className={inp}
          style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
          onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }}>
          <option value="">Select a category</option>
          <option>Fancy Salwar Suit</option><option>Ready Made Kurti</option><option>Nighty Collection</option>
          <option>Dupatta Collection</option><option>Stole Collection</option><option>Other</option>
        </select></div>
      <div><label className={lbl} style={{ fontFamily: "Inter, sans-serif" }}>Your Message</label>
        <textarea name="message" value={form.message} onChange={onChange} rows={5}
          placeholder="Tell us about your bulk order requirements, quantities, preferred delivery schedule…"
          className={`${inp} resize-none`} style={{ border: "1px solid #D0C9BE", fontFamily: "Inter, sans-serif" }}
          onFocus={e => { e.currentTarget.style.borderColor = "#2D3B2D"; }} onBlur={e => { e.currentTarget.style.borderColor = "#D0C9BE"; }} /></div>
      <button type="submit"
        className="w-full text-white font-semibold py-4 text-sm flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
        style={{ background: "#2D3B2D", fontFamily: "Inter, sans-serif" }}>
        <MessageCircle className="w-5 h-5" /> Send Enquiry on WhatsApp
      </button>
    </form>
  );
}

export default function Contact() {
  const [, navigate] = useLocation();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");

  useEffect(() => { trackVisit("Contact"); }, []);

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>
      <Navbar />

      {/* HEADER */}
      <section style={{ background: "#F5F0E8" }} className="pt-36 pb-12">
        <div className="container mx-auto px-4 md:px-8 text-center">
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
            Get In Touch
          </span>
          <h1 className="font-serif font-bold mt-3 mb-4" style={{ fontSize: "clamp(40px,6vw,60px)", color: "#1A1A1A" }}>Contact Us</h1>
          <p className="max-w-xl mx-auto leading-relaxed" style={{ color: "#2C2C2C", fontSize: "16px" }}>
            Ready to place a bulk order or discuss wholesale pricing? Reach out through any channel below or visit our showroom in Patna.
          </p>
        </div>
      </section>

      {/* SPLIT LAYOUT */}
      <section style={{ background: "#F5F0E8" }} className="pb-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2" style={{ border: "1px solid #E0D9CE" }}>

            {/* LEFT: dark olive panel */}
            <div className="p-10 md:p-14 space-y-10 text-white" style={{ background: "#2D3B2D" }}>
              <div>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#C4A882", fontWeight: 500, textTransform: "uppercase" }}>
                  Our Location
                </span>
                <h2 className="font-serif font-bold text-white mt-3 mb-6" style={{ fontSize: "32px" }}>Find Us</h2>
              </div>

              <div className="space-y-6">
                {[
                  { icon: MapPin, label: "Address", value: "Khetan Super Market 104–109, 6th Floor, Birla Mandir Road, Patna, Bihar – 800004" },
                  { icon: Phone, label: "Phone / WhatsApp", value: "+91 9471688888" },
                  { icon: Clock, label: "Hours", value: "10:30 AM – 8:30 PM (Daily)" },
                  { icon: Users, label: "Contact Person", value: "Sunil Kumar Agarwal (Owner)" },
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div className="w-9 h-9 flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(255,255,255,0.1)" }}>
                      <item.icon className="w-4 h-4" style={{ color: "#C4A882" }} />
                    </div>
                    <div>
                      <p style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#C4A882", marginBottom: "4px" }}>
                        {item.label}
                      </p>
                      <p style={{ color: "rgba(255,255,255,0.90)", fontSize: "14px", fontFamily: "Inter, sans-serif", lineHeight: "1.5" }}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <a href="tel:+919471688888"
                  className="flex items-center justify-center gap-2 text-[#2D3B2D] text-sm font-semibold py-3 hover:opacity-90 transition-opacity"
                  style={{ background: "#FFFFFF", fontFamily: "Inter, sans-serif" }}>
                  <Phone className="w-4 h-4" /> Call Now
                </a>
                <a href="https://wa.me/919471688888" target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 text-white text-sm font-semibold py-3 hover:opacity-90 transition-opacity"
                  style={{ background: "#25D366", fontFamily: "Inter, sans-serif" }}>
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
              </div>

              <div style={{ height: "200px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3598.5!2d85.137!3d25.604!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed58d7a1f5afff%3A0x0!2zMjXCsDM2JzE0LjQiTiA4NcKwMDgnMTMuMiJF!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                  width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade" title="Mungipa Textile Location"
                />
              </div>
            </div>

            {/* RIGHT: white form */}
            <div className="bg-white p-10 md:p-14">
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
                Wholesale Enquiry
              </span>
              <h2 className="font-serif font-bold mt-3 mb-8" style={{ fontSize: "32px", color: "#1A1A1A" }}>
                Send a Bulk Order Enquiry
              </h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20" style={{ background: "#FFFFFF", borderTop: "1px solid #E0D9CE" }}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", letterSpacing: "0.15em", color: "#2D3B2D", fontWeight: 500, textTransform: "uppercase" }}>
              Common Questions
            </span>
            <h2 className="font-serif font-bold mt-3 mb-4" style={{ fontSize: "clamp(28px,4vw,38px)", color: "#1A1A1A" }}>
              Frequently Asked Questions
            </h2>
            <p style={{ color: "#2C2C2C", fontSize: "14px", fontFamily: "Inter, sans-serif", maxWidth: "520px", margin: "0 auto" }}>
              Everything you need to know before placing your first wholesale order with Mungipa Textile.
            </p>
          </div>
          <div className="max-w-3xl mx-auto bg-white p-8 md:p-12" style={{ border: "1px solid #E0D9CE" }}>
            {FAQS.map(faq => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />

      {/* Style Override to avoid WhatsApp Button overlapping with Admin Panel Button on Contact Page */}
      <style>{`
        a[aria-label="Chat on WhatsApp"] {
          bottom: 96px !important;
        }
      `}</style>

      {/* ⚙ Admin Panel Button */}
      <button
        id="admin-panel-btn"
        onClick={() => {
          setShowAdminModal(true);
          setAdminPassword("");
          setAdminError("");
        }}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          fontSize: "13px",
          color: "#2D3B2D",
          backgroundColor: "#f0f0f0",
          border: "1px solid #2D3B2D",
          borderRadius: "6px",
          padding: "6px 12px",
          opacity: 0.7,
          zIndex: 999,
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          cursor: "pointer",
          transition: "all 0.2s ease-in-out",
          fontFamily: "Inter, sans-serif"
        }}
        onMouseEnter={e => {
          e.currentTarget.style.opacity = "1";
          e.currentTarget.style.backgroundColor = "#2D3B2D";
          e.currentTarget.style.color = "white";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.opacity = "0.7";
          e.currentTarget.style.backgroundColor = "#f0f0f0";
          e.currentTarget.style.color = "#2D3B2D";
        }}
      >
        ⚙ Admin Panel
      </button>

      {/* Centered Popup Admin Modal */}
      {showAdminModal && (
        <div
          id="admin-modal-overlay"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "16px",
          }}
        >
          <div
            id="admin-modal-card"
            style={{
              backgroundColor: "white",
              width: "100%",
              maxWidth: "380px",
              borderRadius: "8px",
              position: "relative",
              padding: "36px 24px 32px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Close button */}
            <button
              id="admin-modal-close"
              onClick={() => setShowAdminModal(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "none",
                border: "none",
                fontSize: "24px",
                fontWeight: 300,
                color: "#9CA3AF",
                cursor: "pointer",
                lineHeight: 1,
              }}
              onMouseEnter={e => (e.currentTarget.style.color = "#1F2937")}
              onMouseLeave={e => (e.currentTarget.style.color = "#9CA3AF")}
            >
              ×
            </button>

            {/* Heading */}
            <h3
              id="admin-modal-title"
              style={{
                fontFamily: "Cormorant Garamond, Georgia, serif",
                fontSize: "26px",
                fontWeight: 700,
                color: "#111827",
                textAlign: "center",
                marginBottom: "4px",
              }}
            >
              Mungipa Textile
            </h3>

            {/* Subheading */}
            <p
              id="admin-modal-subtitle"
              style={{
                fontSize: "14px",
                color: "#6B7280",
                textAlign: "center",
                marginBottom: "24px",
                fontFamily: "Inter, sans-serif"
              }}
            >
              Admin Access
            </p>

            {/* Error Message */}
            {adminError && (
              <p
                id="admin-modal-error"
                style={{
                  color: "#DC2626",
                  fontSize: "13px",
                  textAlign: "center",
                  margin: "0 0 16px",
                  fontFamily: "Inter, sans-serif"
                }}
              >
                {adminError}
              </p>
            )}

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (adminPassword === "Mungipa@2024") {
                  sessionStorage.setItem("adminLoggedIn", "true");
                  setShowAdminModal(false);
                  navigate("/admin");
                } else {
                  setAdminError("Incorrect password. Please try again.");
                }
              }}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <div>
                <input
                  id="admin-password-input"
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  autoFocus
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    fontSize: "14px",
                    border: "1px solid #D1D5DB",
                    borderRadius: "6px",
                    outline: "none",
                    color: "#1F2937",
                    fontFamily: "Inter, sans-serif",
                    boxSizing: "border-box"
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#2D3B2D";
                    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(45, 59, 45, 0.15)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#D1D5DB";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              </div>

              <button
                id="admin-login-submit"
                type="submit"
                style={{
                  width: "100%",
                  backgroundColor: "#2D3B2D",
                  color: "white",
                  padding: "12px",
                  fontSize: "14px",
                  fontWeight: 600,
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  transition: "background-color 0.2s",
                  fontFamily: "Inter, sans-serif"
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#1E291E")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#2D3B2D")}
              >
                Login
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

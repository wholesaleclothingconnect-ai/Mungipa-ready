import { Link } from "wouter";
import { MapPin, Phone, Clock, ChevronRight } from "lucide-react";

export function Footer() {
  return (
    <footer style={{ backgroundColor: "#1A1A1A" }} className="text-white pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16 mb-12">

          <div className="space-y-5">
            <Link href="/">
              <span className="font-serif text-3xl font-bold text-white cursor-pointer inline-block" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                Mungipa Textile
              </span>
            </Link>
            <p className="text-[#CCCCCC] text-sm leading-relaxed" style={{ fontFamily: "Inter, sans-serif" }}>
              Premium Wholesale Clothing Partner Since 1984. Serving retailers, boutiques, and resellers across Bihar, Jharkhand and beyond.
            </p>
            <div className="inline-block border border-[#2D3B2D] px-4 py-2 text-[11px] text-[#AAAAAA] uppercase tracking-[0.15em]" style={{ fontFamily: "Inter, sans-serif" }}>
              B2B Wholesale Only
            </div>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-xl font-bold text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Contact</h4>
            <ul className="space-y-4 text-sm text-[#CCCCCC]" style={{ fontFamily: "Inter, sans-serif" }}>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C4A882] shrink-0 mt-0.5" />
                <span>Khetan Super Market 104–109, 6th Floor, Birla Mandir Road, Patna, Bihar – 800004</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C4A882] shrink-0" />
                <a href="tel:+919471688888" className="hover:text-white transition-colors">+91 9471688888</a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#C4A882] shrink-0" />
                <span>10:30 AM – 8:30 PM (Daily)</span>
              </li>
            </ul>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-xl font-bold text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Collections</h4>
            <ul className="space-y-3 text-sm text-[#CCCCCC]" style={{ fontFamily: "Inter, sans-serif" }}>
              {[
                { label: "Fancy Salwar Suit", href: "/fancy-salwar" },
                { label: "Ready Made Kurti", href: "/kurti" },
                { label: "Nighty Collection", href: "/nighty" },
                { label: "Dupatta Collection", href: "/dupatta" },
                { label: "Stole Collection", href: "/stole" },
              ].map(item => (
                <li key={item.label}>
                  <Link href={item.href} className="flex items-center gap-2 hover:text-white transition-colors">
                    <ChevronRight className="w-3 h-3 text-[#C4A882]" /> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-xl font-bold text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Information</h4>
            <ul className="space-y-3 text-sm text-[#CCCCCC]" style={{ fontFamily: "Inter, sans-serif" }}>
              {[
                { label: "Bulk Order Enquiry", href: "/contact" },
                { label: "About Us", href: "/#about" },
                { label: "Our Services", href: "/#services" },
                { label: "Pan Bihar Supply", href: "/" },
                { label: "Same Day Dispatch", href: "/" },
              ].map(item => (
                <li key={item.label}>
                  <Link href={item.href} className="flex items-center gap-2 hover:text-white transition-colors">
                    <ChevronRight className="w-3 h-3 text-[#C4A882]" /> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-[#333333] flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#666666]" style={{ fontFamily: "Inter, sans-serif" }}>
          <p>© {new Date().getFullYear()} Mungipa Textile. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p>Established 1984 · Patna, Bihar</p>
            <a href="/admin" style={{ color: "#444444", fontSize: "11px", textDecoration: "none", opacity: 0.4 }}
              onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.opacity = "1"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.opacity = "0.4"; }}>
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

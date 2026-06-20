import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Menu, X, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { name: "Home",        href: "#home",        page: false },
  { name: "Collections", href: "#collections", page: false },
  { name: "Services",    href: "#services",    page: false },
  { name: "About",       href: "#about",       page: false },
  { name: "Contact",     href: "/contact",     page: true  },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isHidden, setIsHidden] = useState(false);
  const [location, navigate] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 50);
      setIsHidden(y > lastScrollY && y > 250);
      setLastScrollY(y);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string, page: boolean) => {
      e.preventDefault();
      setMobileMenuOpen(false);

      if (page) {
        navigate(href);
        return;
      }

      const scrollToId = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };

      const sectionId = href.replace("#", "");

      if (location !== "/") {
        navigate("/");
        setTimeout(() => scrollToId(sectionId), 300);
      } else {
        scrollToId(sectionId);
      }
    },
    [location, navigate]
  );

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled ? "bg-white py-4" : "bg-[#F5F0E8] py-6",
        isScrolled && "shadow-[0_2px_20px_rgba(0,0,0,0.08)]",
        isHidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">
        <a
          href="#home"
          onClick={e => handleNavClick(e, "#home")}
          className="z-50"
        >
          <span
            className="font-serif text-[22px] font-bold tracking-tight text-[#1A1A1A] cursor-pointer"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Mungipa Textile
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(link => (
            <a
              key={link.name}
              href={link.href}
              onClick={e => handleNavClick(e, link.href, link.page)}
              className="text-[14px] font-medium text-[#1A1A1A] hover:text-[#2D3B2D] transition-colors cursor-pointer"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {link.name}
            </a>
          ))}
        </nav>

        <a
          href="tel:+919471688888"
          className="hidden md:flex items-center gap-2 bg-[#2D3B2D] text-white px-5 py-2.5 text-[13px] font-medium hover:bg-[#3a4a3a] transition-colors"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          <Phone className="w-4 h-4" />
          +91 9471688888
        </a>

        <button
          className="md:hidden z-50 p-2 text-[#1A1A1A]"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-[#F5F0E8] z-40 flex flex-col items-center justify-center gap-8">
            <nav className="flex flex-col items-center gap-7">
              {NAV_LINKS.map(link => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={e => handleNavClick(e, link.href, link.page)}
                  className="text-3xl font-serif font-bold text-[#1A1A1A] hover:text-[#2D3B2D] transition-colors cursor-pointer"
                  style={{ fontFamily: "Cormorant Garamond, serif" }}
                >
                  {link.name}
                </a>
              ))}
            </nav>
            <a
              href="tel:+919471688888"
              className="flex items-center gap-2 bg-[#2D3B2D] text-white px-8 py-4 font-medium mt-4"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              <Phone className="w-5 h-5" />
              Call +91 9471688888
            </a>
          </div>
        )}
      </div>
    </header>
  );
}

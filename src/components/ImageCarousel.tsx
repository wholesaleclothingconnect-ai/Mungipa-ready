import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageCarouselProps {
  images: { url: string; title: string }[];
  accentColor?: string;
}

export function ImageCarousel({ images, accentColor = "#C4A882" }: ImageCarouselProps) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = () => setCurrent(c => (c + 1) % images.length);
  const prev = () => setCurrent(c => (c - 1 + images.length) % images.length);

  useEffect(() => {
    timerRef.current = setInterval(next, 4000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const visible = [0, 1, 2].map(offset => images[(current + offset) % images.length]);

  return (
    <div className="relative w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {visible.map((img, idx) => (
          <div key={`${img.title}-${idx}`} className="relative aspect-[4/3] overflow-hidden group rounded-lg" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
            <img
              src={img.url}
              alt={img.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            {/* Subtle dark gradient overlay always visible at bottom for text contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
            {/* White text overlay always visible at bottom */}
            <div className="absolute bottom-4 left-4 right-4 text-white font-semibold text-sm transition-transform duration-300"
              style={{ fontFamily: "Inter, sans-serif", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>
              {img.title}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 mt-6">
        <button onClick={prev}
          className="w-10 h-10 flex items-center justify-center text-white transition-colors hover:opacity-80"
          style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}
          aria-label="Previous">
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex gap-2 items-center">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === current % images.length ? "24px" : "8px",
                height: "8px",
                background: i === current % images.length ? accentColor : "rgba(255,255,255,0.3)",
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <button onClick={next}
          className="w-10 h-10 flex items-center justify-center text-white transition-colors hover:opacity-80"
          style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}
          aria-label="Next">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

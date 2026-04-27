import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-scroll";

// Load all frames
const images = import.meta.glob("../../assets/Animate/*.{jpg,jpeg,png,gif}", {
  eager: true,
  import: "default",
});

export default function Hero() {
  const imageList = Object.values(images);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);
  const containerRef = useRef(null);

  // 🎬 Video-like frame animation
  useEffect(() => {
    if (imageList.length === 0 || !isLoaded) return;

    const fps = 24; // Cinematic 24fps feel
    let animationId;
    let lastTimestamp = 0;
    const frameInterval = 1000 / fps;

    const animate = (timestamp) => {
      if (!lastTimestamp) {
        lastTimestamp = timestamp;
        animationId = requestAnimationFrame(animate);
        return;
      }

      const elapsed = timestamp - lastTimestamp;
      
      if (elapsed >= frameInterval) {
        setCurrentFrame((prev) => (prev + 1) % imageList.length);
        lastTimestamp = timestamp;
      }
      
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [imageList.length, isLoaded]);

  // Preload images
  useEffect(() => {
    if (imageList.length === 0) return;

    let loaded = 0;
    imageList.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === imageList.length) {
          setIsLoaded(true);
        }
      };
      img.src = src;
    });
  }, [imageList]);

  if (imageList.length === 0) return null;

  // Show loading state
  if (!isLoaded) {
    const progress = (loadedCount / imageList.length) * 100;
    return (
      <section className="relative w-full h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-amber-500 border-r-amber-500/40 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-2 border-white/10 rounded-full animate-pulse"></div>
          </div>
          <p className="text-white/80 font-light tracking-wider text-sm uppercase">Loading cinematic experience</p>
          <div className="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden mt-4 mx-auto">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-white/40 text-xs mt-3 font-mono">{Math.round(progress)}%</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative w-full h-screen overflow-hidden bg-black">
      
      {/* VIDEO FRAME SEQUENCE */}
      <div className="absolute inset-0 w-full h-full">
        <img
          src={imageList[currentFrame]}
          alt="cinematic-sequence"
          className="w-full h-full object-cover will-change-transform animate-ken-burns"
          style={{ transform: "scale(1.08)" }}
        />
        
        {/* Dynamic Gradient Overlay - More dramatic */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20"></div>
        
        {/* Vignette Effect */}
        <div className="absolute inset-0 pointer-events-none" style={{
          boxShadow: "inset 0 0 180px rgba(0,0,0,0.6), inset 0 0 30px rgba(0,0,0,0.4)",
        }}></div>

        {/* Animated Grain Texture */}
        <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay">
          <div className="w-full h-full bg-noise animate-grain"></div>
        </div>
      </div>

      {/* MINIMALIST OVERLAY CONTENT */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4">
        
        {/* Decorative Line - Top */}
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 w-24 h-px bg-gradient-to-r from-transparent via-amber-500 to-transparent animate-expand-width"></div>

        {/* Animated Title */}
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-black tracking-tighter">
            <span className="block animate-fade-up">
              <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent drop-shadow-2xl">
                WELCOME TO
              </span>
            </span>
            <span className="block mt-2 md:mt-4 animate-fade-up animation-delay-200">
              <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 bg-clip-text text-transparent animate-text-shine drop-shadow-2xl">
                RESTAURANT
              </span>
            </span>
          </h1>

          {/* Decorative Element */}
          <div className="flex items-center justify-center gap-3 my-6 md:my-8 animate-fade-up animation-delay-400">
            <div className="w-12 h-px bg-amber-500/60"></div>
            <div className="w-2 h-2 rounded-full bg-amber-500 shadow-glow"></div>
            <div className="w-12 h-px bg-amber-500/60"></div>
          </div>

          {/* Subtitle with Typewriter Effect */}
          <p className="text-base md:text-xl lg:text-2xl text-white/90 font-light tracking-wide max-w-2xl mx-auto animate-fade-up animation-delay-600 leading-relaxed">
            Where every frame tells a story of <span className="text-amber-400 font-medium">culinary excellence</span>
          </p>

          {/* CTA Button */}
          <Link
            to="menu"
            smooth={true}
            duration={500}
            offset={-70}
            className="cursor-pointer"
          >
            <button className="group relative mt-10 md:mt-12 px-8 md:px-10 py-3 md:py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-full hover:shadow-2xl hover:shadow-amber-500/25 transform hover:scale-105 transition-all duration-500 animate-fade-up animation-delay-800 overflow-hidden">
              <span className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-white/20 to-transparent transform -skew-x-45 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
              <span className="relative flex items-center gap-2">
                EXPLORE MENU
                <svg className="w-5 h-5 group-hover:translate-x-1.5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </button>
          </Link>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
          <span className="text-white/40 text-xs tracking-wider uppercase text-center font-light">Scroll</span>
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-2.5 bg-white/60 rounded-full mt-2 animate-scroll-down"></div>
          </div>
        </div>
      </div>

      {/* Custom Animations via Global Styles */}
      <style>{`
        @keyframes fade-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes expand-width {
          from {
            width: 0;
            opacity: 0;
          }
          to {
            width: 96px;
            opacity: 1;
          }
        }

        @keyframes text-shine {
          0%, 100% {
            background-size: 200% 200%;
            background-position: left center;
          }
          50% {
            background-size: 200% 200%;
            background-position: right center;
          }
        }

        @keyframes scroll-down {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(8px);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(-50%);
          }
          50% {
            transform: translateY(-10px) translateX(-50%);
          }
        }

        @keyframes ken-burns {
          0%, 100% {
            transform: scale(1.08);
          }
          50% {
            transform: scale(1.12);
          }
        }

        @keyframes grain {
          0%, 100% {
            transform: translate(0, 0);
          }
          10% {
            transform: translate(-2%, -1%);
          }
          20% {
            transform: translate(1%, -2%);
          }
          30% {
            transform: translate(-1%, 2%);
          }
          40% {
            transform: translate(2%, 1%);
          }
          50% {
            transform: translate(-2%, -1%);
          }
          60% {
            transform: translate(1%, 2%);
          }
          70% {
            transform: translate(-1%, -2%);
          }
          80% {
            transform: translate(2%, -1%);
          }
          90% {
            transform: translate(-2%, 1%);
          }
        }

        .animate-fade-up {
          animation: fade-up 0.8s cubic-bezier(0.2, 0.9, 0.4, 1.1) forwards;
          opacity: 0;
        }

        .animate-expand-width {
          animation: expand-width 1s ease-out forwards;
        }

        .animate-text-shine {
          animation: text-shine 3s ease infinite;
          background-size: 200% 200%;
        }

        .animate-scroll-down {
          animation: scroll-down 1.8s ease-in-out infinite;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-ken-burns {
          animation: ken-burns 25s ease-in-out infinite;
        }

        .animate-grain {
          animation: grain 8s steps(10) infinite;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
        }

        .animation-delay-600 {
          animation-delay: 0.6s;
        }

        .animation-delay-800 {
          animation-delay: 0.8s;
        }

        .shadow-glow {
          box-shadow: 0 0 8px rgba(245, 158, 11, 0.6);
        }

        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-repeat: repeat;
          background-size: 150px;
        }
      `}</style>
    </section>
  );
}
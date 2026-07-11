import React from "react";

interface ProductBrandCardProps {
  brand: string;
  name: string;
  className?: string;
}

export function ProductBrandCard({ brand, name, className = "" }: ProductBrandCardProps) {
  const brandLower = brand?.toLowerCase() || "";
  
  // Decide visual styling of the card based on the brand
  let cardBg = "bg-gradient-to-br from-slate-50 to-slate-100 dark:from-zinc-900 dark:to-zinc-800";
  let textColor = "text-slate-800 dark:text-zinc-100";
  let subtitleColor = "text-slate-400 dark:text-zinc-500";
  let brandLogo = null;
  
  if (brandLower.includes("apple")) {
    cardBg = "bg-gradient-to-br from-slate-50 to-slate-100 dark:from-zinc-900 dark:to-zinc-950 border-slate-200/50 dark:border-zinc-800/80";
    brandLogo = (
      <svg className="w-10 h-10 fill-current text-slate-800 dark:text-slate-100" viewBox="0 0 170 170">
        <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.13-1.92-14.37-6.15-3.56-2.85-7.46-7.55-11.72-14.09-8.08-12.24-14.31-26.48-18.7-42.72-4.39-16.24-4.8-31.13-1.23-44.66 3.56-13.53 10.15-24.16 19.75-31.89 9.6-7.73 20.3-11.66 32.1-11.78 6.13 0 12.87 1.63 20.21 4.9 7.34 3.27 11.48 4.9 12.43 4.9 1.23 0 5.48-1.72 12.73-5.18 7.25-3.46 13.54-5.07 18.88-4.83 14.43.64 25.87 6.06 34.34 16.27-11.13 6.77-16.58 16.08-16.33 27.93.25 9.77 4.02 17.82 11.33 24.16 7.31 6.33 15.82 9.73 25.53 10.18-2.55 7.42-5.73 14.54-9.53 21.36zM119.22 16.23c0-7.39 2.58-14.28 7.74-20.67 5.16-6.39 11.65-10.28 19.48-11.67.13 1 .19 1.94.19 2.84 0 7.22-2.73 14.15-8.2 20.78-5.47 6.63-12.01 10.55-19.62 11.77-.38-1.04-.59-2.06-.59-3.05z" />
      </svg>
    );
  } else if (brandLower.includes("sony")) {
    cardBg = "bg-gradient-to-br from-slate-900 to-indigo-950 border-indigo-500/10 dark:from-zinc-950 dark:to-slate-900";
    textColor = "text-white";
    subtitleColor = "text-indigo-400";
    brandLogo = (
      <span className="font-serif tracking-[0.25em] font-extrabold text-2xl text-white">SONY</span>
    );
  } else if (brandLower.includes("samsung")) {
    cardBg = "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100 dark:from-zinc-900 dark:to-indigo-950/20 dark:border-blue-900/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-[#034EA2] dark:text-sky-400";
    brandLogo = (
      <span className="font-sans tracking-widest font-black text-2xl text-[#034EA2] dark:text-sky-400">SAMSUNG</span>
    );
  } else if (brandLower.includes("oneplus")) {
    cardBg = "bg-gradient-to-br from-[#EB0029]/5 to-zinc-50 border-[#EB0029]/10 dark:from-zinc-950 dark:to-[#EB0029]/10 dark:border-[#EB0029]/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-[#EB0029]";
    brandLogo = (
      <div className="flex items-center gap-1.5 bg-red-500/5 px-3 py-1.5 rounded-xl border border-red-500/10">
        <div className="w-6 h-6 bg-[#EB0029] text-white font-black text-sm flex items-center justify-center rounded">1</div>
        <span className="font-extrabold text-[#EB0029] text-xl leading-none">+</span>
      </div>
    );
  } else if (brandLower.includes("bose")) {
    cardBg = "bg-gradient-to-br from-zinc-800 to-zinc-950 border-zinc-700/50 dark:from-zinc-950 dark:to-black";
    textColor = "text-white";
    subtitleColor = "text-zinc-400";
    brandLogo = (
      <span className="font-serif italic tracking-widest font-extrabold text-2xl text-white">BOSE</span>
    );
  } else if (brandLower.includes("dyson")) {
    cardBg = "bg-gradient-to-br from-purple-950/10 to-zinc-50 border-purple-500/10 dark:from-zinc-950 dark:to-zinc-900 dark:border-purple-500/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-purple-600 dark:text-purple-300";
    brandLogo = (
      <span className="font-sans tracking-wide font-light text-2xl text-purple-600 dark:text-purple-300">dyson</span>
    );
  } else if (brandLower.includes("canon")) {
    cardBg = "bg-gradient-to-br from-red-500/5 to-zinc-50 border-red-500/10 dark:from-zinc-900 dark:to-zinc-950 dark:border-red-950/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-red-500";
    brandLogo = (
      <span className="font-serif italic tracking-wide font-extrabold text-2xl text-[#E31B23]">Canon</span>
    );
  } else if (brandLower.includes("amazon") || brandLower.includes("kindle")) {
    cardBg = "bg-gradient-to-br from-amber-500/5 to-zinc-50 border-amber-500/10 dark:from-zinc-900 dark:to-zinc-950 dark:border-amber-950/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-amber-600 dark:text-amber-500";
    brandLogo = (
      <div className="flex flex-col items-center">
        <span className="font-black text-slate-800 dark:text-white text-lg tracking-tight">amazon</span>
        <svg className="w-12 h-3 fill-[#FF9900]" viewBox="0 0 42 12">
          <path d="M2 3 Q 21 11 40 3" stroke="#FF9900" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    );
  } else if (brandLower.includes("asus")) {
    cardBg = "bg-gradient-to-br from-slate-900 to-zinc-950 border-zinc-800";
    textColor = "text-white";
    subtitleColor = "text-red-500";
    brandLogo = (
      <span className="font-sans font-black tracking-widest text-2xl text-red-500">ASUS</span>
    );
  } else if (brandLower.includes("razer")) {
    cardBg = "bg-gradient-to-br from-zinc-900 to-black border-zinc-800";
    textColor = "text-white";
    subtitleColor = "text-[#00FF00]";
    brandLogo = (
      <span className="font-mono font-black tracking-widest text-2xl text-[#00FF00]">RAZER</span>
    );
  } else if (brandLower.includes("logitech") || brandLower.includes("logi")) {
    cardBg = "bg-gradient-to-br from-teal-500/5 to-zinc-50 border-teal-500/10 dark:from-zinc-900 dark:to-zinc-950 dark:border-teal-950/20";
    textColor = "text-slate-800 dark:text-zinc-100";
    subtitleColor = "text-teal-600 dark:text-teal-400";
    brandLogo = (
      <span className="font-sans font-extrabold tracking-wide text-xl text-teal-600 dark:text-teal-400">logitech</span>
    );
  } else {
    // Elegant generic card fallback
    brandLogo = (
      <span className="font-display font-black tracking-wide text-xl uppercase text-slate-600 dark:text-zinc-300">{brand || "BRAND"}</span>
    );
  }

  return (
    <div className={`relative overflow-hidden w-full h-full flex flex-col items-center justify-between p-6 ${cardBg} border transition-all duration-300 ${className}`}>
      {/* Brand logo container */}
      <div className="flex-1 flex items-center justify-center min-h-[50px] z-10">
        <div className="transform group-hover:scale-110 transition duration-300">
          {brandLogo}
        </div>
      </div>
      
      {/* Product Name label */}
      <div className="w-full text-center mt-2 shrink-0 z-10">
        <p className={`text-xs font-bold font-sans tracking-tight line-clamp-2 ${textColor} opacity-95`}>
          {name}
        </p>
        <span className={`text-[9px] uppercase tracking-wider font-extrabold ${subtitleColor} block mt-0.5 opacity-80`}>
          OFFICIAL HARDWARE
        </span>
      </div>
    </div>
  );
}

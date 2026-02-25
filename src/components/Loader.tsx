"use client";

import Image from "next/image";

export default function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#091428] relative overflow-hidden">

      {/* Glow background */}
      <div className="absolute w-[400px] h-[400px] bg-yellow-500 opacity-20 blur-[120px] rounded-full animate-pulse"></div>

      {/* Logo animation */}
      <div className="relative z-10 animate-bounce">
        <Image
          src="/logo.png"
          alt="Vishkaraa Logo"
          width={120}
          height={120}
          className="rounded-full shadow-2xl shadow-yellow-500/30"
        />
      </div>

    </div>
  );
}
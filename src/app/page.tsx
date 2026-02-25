"use client";
import { useState, useEffect, useRef } from 'react';
import Navbar from "@/components/Navbar";

export default function Home() {
  const [plans, setPlans] = useState<any[]>([]);
  // const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetchPlans();

    // const handleMouseMove = (e: MouseEvent) => {
    //   setMousePos({ x: e.clientX, y: e.clientY });
    // };

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    // window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);

    // Intersection Observer for scroll reveal
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section');
            if (id) setVisibleSections((prev) => new Set([...prev, id]));
          }
        });
      },
      { threshold: 0.1 }
    );

    setTimeout(() => {
      const sections = document.querySelectorAll('[data-section]');
      sections.forEach((el) => observer.observe(el));
    }, 100);

    return () => {
      // window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/pricing_plans?select=*`, {
        headers: {
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!}`
        }
      });
      const data = await response.json();
      setPlans(data);
    } catch (error) {
      console.error('Plans fetch error:', error);
      setPlans([]);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const parallaxY = scrollY * 0.3;

  const isVisible = (section: string) => visibleSections.has(section);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        body {
          font-family: 'Outfit', sans-serif;
          background: #020408;
          overflow-x: hidden; 
          margin: 0;
        }

        // .cursor-dot {
        //   width: 10px; height: 10px;
        //   background: #f5c518;
        //   border-radius: 50%;
        //   position: fixed;
        //   pointer-events: none;
        //   z-index: 99999;
        //   mix-blend-mode: difference;
        //   transform: translate(-50%, -50%);
        //   transition: transform 0.08s ease;
        // }

        // .cursor-ring {
        //   width: 38px; height: 38px;
        //   border: 1.5px solid rgba(245,197,24,0.6);
        //   border-radius: 50%;
        //   position: fixed;
        //   pointer-events: none;
        //   z-index: 99998;
        //   transform: translate(-50%, -50%);
        //   transition: all 0.18s ease;
        // }

        .display { font-family: 'Bebas Neue', sans-serif; }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.025) 1px, transparent 1px);
          background-size: 80px 80px;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }

        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -40px) scale(1.1); }
          66% { transform: translate(-30px, 20px) scale(0.9); }
        }

        @keyframes drift2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-40px, 30px) scale(1.05); }
          66% { transform: translate(30px, -20px) scale(0.95); }
        }

        .drift { animation: drift 14s ease-in-out infinite; }
        .drift2 { animation: drift2 18s ease-in-out infinite; }

        @keyframes spin-slow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }

        .ring-spin {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(245,197,24,0.06);
          top: 50%; left: 50%;
          animation: spin-slow 40s linear infinite;
        }

        .ring-spin-rev {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(245,197,24,0.04);
          top: 50%; left: 50%;
          animation: spin-slow 28s linear infinite reverse;
        }

        @keyframes shimmer-text {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }

        .gold-shimmer {
          background: linear-gradient(90deg, #f5c518, #ffd700, #ff9500, #f5c518);
          background-size: 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer-text 3s linear infinite;
        }

        .glow {
          text-shadow: 0 0 60px rgba(245,197,24,0.35), 0 0 120px rgba(245,197,24,0.15);
        }

        @keyframes glitch-anim {
          0%, 89%, 100% { clip-path: none; transform: none; opacity: 0; }
          90% { clip-path: polygon(0 15%, 100% 15%, 100% 30%, 0 30%); transform: translate(-4px); opacity: 0.65; }
          92% { clip-path: polygon(0 60%, 100% 60%, 100% 75%, 0 75%); transform: translate(4px); opacity: 0.65; }
          94% { clip-path: polygon(0 40%, 100% 40%, 100% 55%, 0 55%); transform: translate(-2px); opacity: 0.65; }
          96% { transform: none; opacity: 0; }
        }

        .glitch-wrap { position: relative; display: inline-block; }
        .glitch-wrap::before {
          content: attr(data-text);
          position: absolute; inset: 0;
          color: #ff006e;
          animation: glitch-anim 5s infinite;
          pointer-events: none;
        }
        .glitch-wrap::after {
          content: attr(data-text);
          position: absolute; inset: 0;
          color: #00f5ff;
          animation: glitch-anim 5s infinite 0.1s;
          pointer-events: none;
        }

        .pulse-dot {
          width: 8px; height: 8px;
          background: #22c55e;
          border-radius: 50%;
          position: relative;
          display: inline-block;
          flex-shrink: 0;
        }
        .pulse-dot::after {
          content: '';
          position: absolute; inset: 0;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse-ring 1.5s ease-out infinite;
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.8); opacity: 0; }
        }

        .stat-num {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(52px, 6vw, 80px);
          line-height: 1;
          background: linear-gradient(135deg, #f5c518, #ff9500);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .btn-gold {
          position: relative;
          overflow: hidden;
          background: #f5c518;
          color: #020408;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          font-size: 12px;
          padding: 16px 36px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.3s ease;
        }
        .btn-gold::before {
          content: '';
          position: absolute;
          top: 0; left: -100%; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
          transition: left 0.4s ease;
        }
        .btn-gold:hover::before { left: 100%; }
        .btn-gold:hover { transform: translateY(-3px); box-shadow: 0 20px 50px rgba(245,197,24,0.45); }

        .btn-wire {
          position: relative;
          overflow: hidden;
          background: transparent;
          color: #f5c518;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          font-size: 12px;
          padding: 15px 36px;
          border-radius: 4px;
          border: 1px solid rgba(245,197,24,0.45);
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.3s ease;
          z-index: 0;
        }
        .btn-wire::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #f5c518;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
          z-index: -1;
        }
        .btn-wire:hover::before { transform: scaleX(1); }
        .btn-wire:hover { color: #020408; transform: translateY(-3px); }

        .section-label {
          display: inline-block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #f5c518;
          padding: 5px 14px;
          border: 1px solid rgba(245,197,24,0.3);
          border-radius: 2px;
          margin-bottom: 20px;
        }

        .reveal {
          opacity: 0;
          transform: translateY(36px);
          transition: opacity 0.75s ease, transform 0.75s ease;
        }
        .reveal.show { opacity: 1; transform: none; }

        .reveal-l {
          opacity: 0;
          transform: translateX(-50px);
          transition: opacity 0.75s ease, transform 0.75s ease;
        }
        .reveal-l.show { opacity: 1; transform: none; }

        .reveal-r {
          opacity: 0;
          transform: translateX(50px);
          transition: opacity 0.75s ease, transform 0.75s ease;
        }
        .reveal-r.show { opacity: 1; transform: none; }

        .d1 { transition-delay: 0.05s; }
        .d2 { transition-delay: 0.15s; }
        .d3 { transition-delay: 0.25s; }
        .d4 { transition-delay: 0.35s; }
        .d5 { transition-delay: 0.45s; }
        .d6 { transition-delay: 0.55s; }

        .svc-card {
          position: relative;
          background: linear-gradient(135deg, rgba(245,197,24,0.03), rgba(255,255,255,0.01));
          border: 1px solid rgba(245,197,24,0.07);
          border-radius: 14px;
          padding: 38px 30px;
          overflow: hidden;
          transition: all 0.4s ease;
        }
        .svc-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 100%; height: 3px;
          background: linear-gradient(90deg, #f5c518, transparent);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }
        .svc-card:hover {
          border-color: rgba(245,197,24,0.28);
          background: linear-gradient(135deg, rgba(245,197,24,0.06), rgba(255,255,255,0.02));
          transform: translateY(-10px);
          box-shadow: 0 32px 60px rgba(0,0,0,0.45), 0 0 40px rgba(245,197,24,0.07);
        }
        .svc-card:hover::before { transform: scaleX(1); }

        .price-card {
          position: relative;
          background: linear-gradient(145deg, #0d1117, #10161f);
          border: 1px solid rgba(245,197,24,0.1);
          border-radius: 18px;
          padding: 48px 36px;
          overflow: hidden;
          transition: all 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .price-card::after {
          content: '';
          position: absolute;
          bottom: -60%;
          left: -50%;
          width: 200%; height: 200%;
          background: radial-gradient(circle, rgba(245,197,24,0.05), transparent 60%);
          opacity: 0;
          transition: opacity 0.4s;
        }
        .price-card:hover {
          border-color: rgba(245,197,24,0.4);
          transform: translateY(-18px) scale(1.02);
          box-shadow: 0 50px 90px rgba(0,0,0,0.55), 0 0 70px rgba(245,197,24,0.1);
        }
        .price-card:hover::after { opacity: 1; }
        .price-card.featured {
          border-color: rgba(245,197,24,0.4);
          background: linear-gradient(145deg, #121b27, #0d1117);
        }
        .price-card.featured::before {
          content: 'POPULAR';
          position: absolute;
          top: 18px; right: -28px;
          background: #f5c518;
          color: #020408;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.12em;
          padding: 4px 36px;
          transform: rotate(45deg);
        }

        .input-f {
          width: 100%;
          padding: 15px 18px;
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(245,197,24,0.1);
          border-radius: 8px;
          color: white;
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          outline: none;
          transition: all 0.3s ease;
        }
        .input-f:focus {
          border-color: rgba(245,197,24,0.45);
          background: rgba(245,197,24,0.025);
          box-shadow: 0 0 0 3px rgba(245,197,24,0.07);
        }
        .input-f::placeholder { color: rgba(255,255,255,0.2); }

        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ticker-inner { animation: ticker 22s linear infinite; }

        @keyframes scan-line {
          0% { top: -4px; }
          100% { top: 100%; }
        }
        .scan-wrap { position: relative; overflow: hidden; }
        .scan-wrap::after {
          content: '';
          position: absolute;
          left: 0; width: 100%; height: 2px;
          background: linear-gradient(90deg, transparent, rgba(245,197,24,0.25), transparent);
          animation: scan-line 5s linear infinite;
          pointer-events: none;
        }

        .about-card {
          background: linear-gradient(135deg, rgba(245,197,24,0.04), rgba(255,255,255,0.01));
          border: 1px solid rgba(245,197,24,0.09);
          border-radius: 14px;
          padding: 26px;
          transition: all 0.35s ease;
        }
        .about-card:hover {
          border-color: rgba(245,197,24,0.28);
          transform: translateX(8px) translateY(-4px);
          box-shadow: 0 20px 50px rgba(0,0,0,0.4), 0 0 30px rgba(245,197,24,0.07);
        }

        .footer-link {
          background: none; border: none; cursor: pointer;
          color: rgba(255,255,255,0.28);
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.18em; text-transform: uppercase;
          font-family: 'Outfit', sans-serif;
          transition: color 0.2s;
          padding: 0;
        }
        .footer-link:hover { color: #f5c518; }

        @media (max-width: 640px) {
          .hide-mobile { display: none; }
        }
      `}</style>

      {/* Custom cursor */}
      {/* <div className="cursor-dot" style={{ left: mousePos.x, top: mousePos.y }} />
      <div className="cursor-ring" style={{ left: mousePos.x, top: mousePos.y }} /> */}

      <Navbar />

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section id="home" ref={heroRef} className="relative min-h-screen grid-bg flex items-center justify-center overflow-hidden pt-20"
        style={{ background: '#020408' }}>

        {/* Ambient orbs */}
        <div className="orb drift" style={{ width: 700, height: 700, background: '#f5c518', opacity: 0.07, top: '-20%', left: '-15%' }} />
        <div className="orb drift2" style={{ width: 550, height: 550, background: '#3b82f6', opacity: 0.07, bottom: '-20%', right: '-10%' }} />
        <div className="orb drift" style={{ width: 250, height: 250, background: '#a855f7', opacity: 0.1, top: '45%', left: '55%' }} />

        {/* Rotating rings */}
        <div className="ring-spin" style={{ width: 600, height: 600 }} />
        <div className="ring-spin-rev" style={{ width: 950, height: 950 }} />
        <div className="ring-spin" style={{ width: 1300, height: 1300, animationDuration: '60s' }} />

        {/* Big BG letter */}
        <div className="display hide-mobile" style={{
          position: 'absolute', right: '-2%', top: '50%',
          transform: `translateY(calc(-50% + ${parallaxY * 0.2}px))`,
          fontSize: 'clamp(200px, 25vw, 320px)',
          lineHeight: 0.85, color: 'transparent',
          WebkitTextStroke: '1px rgba(245,197,24,0.07)',
          pointerEvents: 'none', userSelect: 'none',
          zIndex: 0,
        }}>V</div>

        <div className="relative text-center px-6 max-w-5xl mx-auto" style={{ zIndex: 1 }}>

          {/* Status badge */}
          <div className="flex items-center justify-center gap-3 mb-10">
            <span className="pulse-dot" />
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 600 }}>
              Available for new projects
            </span>
          </div>

          {/* Headline */}
          <div>
            <h1
              className="display glow glitch-wrap"
              data-text="ENGINEERING"
              style={{ fontSize: 'clamp(52px, 11vw, 140px)', lineHeight: 0.88, color: 'white', letterSpacing: '-0.02em', display: 'block' }}
            >
              ENGINEERING
            </h1>
            <h1 className="display gold-shimmer" style={{ fontSize: 'clamp(52px, 11vw, 140px)', lineHeight: 0.88, letterSpacing: '-0.02em', display: 'block' }}>
              DIGITAL GROWTH
            </h1>
          </div>

          <p style={{ marginTop: 36, fontSize: 'clamp(14px, 1.8vw, 18px)', color: 'rgba(255,255,255,0.38)', maxWidth: 520, margin: '36px auto 0', lineHeight: 1.8, fontWeight: 300 }}>
            Custom Web & Mobile Applications built for growing businesses. Transforming ideas into scalable digital systems.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center" style={{ marginTop: 48 }}>
            <button className="btn-gold" onClick={() => scrollToSection('contact')}>
              Start Your Project →
            </button>
            <button className="btn-wire" onClick={() => scrollToSection('services')}>
              View Services
            </button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-10 sm:gap-16" style={{ marginTop: 80 }}>
            {[['50+', 'Projects Delivered'], ['5★', 'Client Rating'], ['3+', 'Years Experience'], ['100%', 'Satisfaction']].map(([num, label]) => (
              <div key={label} className="text-center">
                <div className="stat-num">{num}</div>
                <div style={{ fontSize: 10, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', marginTop: 4, fontWeight: 700 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" style={{ opacity: 0.35 }}>
          <span style={{ fontSize: 9, letterSpacing: '0.22em', color: 'white', textTransform: 'uppercase', fontWeight: 700 }}>Scroll</span>
          <div style={{ width: 1, height: 56, background: 'linear-gradient(to bottom, #f5c518, transparent)' }} />
        </div>
      </section>

      {/* ══════════════════════════════════════
          TICKER
      ══════════════════════════════════════ */}
      <div style={{ overflow: 'hidden', background: '#f5c518', padding: '11px 0' }}>
        <div className="ticker-inner flex whitespace-nowrap" style={{ width: 'max-content', gap: 0 }}>
          {[0, 1].map((i) => (
            <span key={i} className="flex">
              {['Web Applications', 'Mobile Apps', 'Admin Panels', 'CRM Systems', 'Booking Platforms', 'Business Automation', 'API Integration', 'Custom ERP'].map((t) => (
                <span key={`${i}-${t}`} className="inline-flex items-center" style={{ padding: '0 28px', fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', color: '#020408', textTransform: 'uppercase', gap: 20 }}>
                  {t} <span style={{ fontSize: 5, opacity: 0.5 }}>◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════
          ABOUT
      ══════════════════════════════════════ */}
      <section id="about" className="relative py-32 px-6 overflow-hidden" style={{ background: '#020408' }}
        data-section="about">
        <div className="orb" style={{ width: 350, height: 350, background: '#f5c518', opacity: 0.05, top: '5%', right: '-5%' }} />

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20 items-center">

            <div className={`reveal-l ${isVisible('about') ? 'show' : ''}`}>
              <span className="section-label">About Us</span>
              <h2 className="display" style={{ fontSize: 'clamp(44px, 7vw, 90px)', lineHeight: 0.88, color: 'white', letterSpacing: '-0.02em', marginBottom: 28 }}>
                WE BUILD<br />
                <span style={{ color: '#f5c518' }}>SYSTEMS</span><br />
                THAT SCALE
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.85, fontSize: 15, marginBottom: 20 }}>
                VISHKARAA engineers powerful digital systems that help businesses operate smarter and grow faster. We design custom web and mobile applications tailored to your exact needs.
              </p>
              <p style={{ color: 'rgba(255,255,255,0.25)', lineHeight: 1.85, fontSize: 14 }}>
                From idea to deployment — we handle architecture, design, development, and ongoing support so you can focus on growing your business.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {[
                { icon: '📅', title: 'Booking Systems', desc: 'Appointment scheduling, service booking, automated reminders, and seamless customer management.', delay: 'd1' },
                { icon: '📊', title: 'Business Dashboards', desc: 'Real-time analytics, admin panels, performance insights, and smart reporting systems.', delay: 'd2' },
                { icon: '🗂️', title: 'CRM & Inventory', desc: 'Customer management, billing platforms, inventory tracking, and complete business automation.', delay: 'd3' },
              ].map((item) => (
                <div key={item.title} className={`about-card reveal-r ${item.delay} ${isVisible('about') ? 'show' : ''}`}>
                  <div className="flex items-start gap-4">
                    <div style={{ width: 46, height: 46, borderRadius: 10, background: 'rgba(245,197,24,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                      {item.icon}
                    </div>
                    <div>
                      <h3 style={{ color: 'white', fontWeight: 600, fontSize: 15, marginBottom: 5 }}>{item.title}</h3>
                      <p style={{ color: 'rgba(255,255,255,0.32)', fontSize: 13, lineHeight: 1.65 }}>{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SERVICES
      ══════════════════════════════════════ */}
      <section id="services" className="relative py-32 px-6 overflow-hidden grid-bg" style={{ background: '#07090f' }}
        data-section="services">

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <span className={`section-label reveal ${isVisible('services') ? 'show' : ''}`}>What We Build</span>
            <h2 className={`display reveal d1 ${isVisible('services') ? 'show' : ''}`}
              style={{ fontSize: 'clamp(44px, 8vw, 105px)', lineHeight: 0.88, color: 'white', letterSpacing: '-0.02em' }}>
              OUR<br /><span style={{ color: '#f5c518' }}>SERVICES</span>
            </h2>
            <p className={`reveal d2 ${isVisible('services') ? 'show' : ''}`}
              style={{ marginTop: 18, color: 'rgba(255,255,255,0.3)', fontSize: 15, maxWidth: 480, margin: '18px auto 0' }}>
              Scalable digital systems that improve efficiency, increase revenue, and transform operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '⚡', num: '01', title: 'Custom Web Applications', desc: 'Fully customized web apps tailored to your business model with secure auth and scalable architecture.', delay: 'd1' },
              { icon: '🏢', num: '02', title: 'Business Management Systems', desc: 'Admin dashboards, analytics panels, workflow automation, and intelligent data management.', delay: 'd2' },
              { icon: '📅', num: '03', title: 'Booking & Scheduling', desc: 'Appointment systems, automated reminders, payment integrations, and real-time availability.', delay: 'd3' },
              { icon: '📊', num: '04', title: 'Dashboards & Admin Panels', desc: 'Advanced reporting with role-based access control and beautiful data visualization tools.', delay: 'd4' },
              { icon: '📱', num: '05', title: 'Mobile-Optimized Apps', desc: 'Mobile-first responsive systems ensuring seamless performance across all devices.', delay: 'd5' },
              { icon: '🔧', num: '06', title: 'Enterprise Solutions', desc: 'Enterprise-grade platforms designed for growth, automation, and long-term scalability.', delay: 'd6' },
            ].map((s) => (
              <div key={s.num} className={`svc-card reveal ${s.delay} ${isVisible('services') ? 'show' : ''}`}>
                <div style={{ fontSize: 9, letterSpacing: '0.22em', color: 'rgba(245,197,24,0.35)', marginBottom: 18, fontWeight: 800 }}>{s.num}</div>
                <div style={{ fontSize: 26, marginBottom: 14 }}>{s.icon}</div>
                <h3 style={{ color: 'white', fontWeight: 600, fontSize: 16, marginBottom: 10, lineHeight: 1.3 }}>{s.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, lineHeight: 1.75 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          PRICING
      ══════════════════════════════════════ */}
      <section id="pricing" className="relative py-32 px-6 overflow-hidden" style={{ background: '#020408' }}
        data-section="pricing">
        <div className="orb drift2" style={{ width: 500, height: 500, background: '#f5c518', opacity: 0.05, top: '20%', left: '-10%' }} />

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <span className={`section-label reveal ${isVisible('pricing') ? 'show' : ''}`}>Transparent Pricing</span>
            <h2 className={`display reveal d1 ${isVisible('pricing') ? 'show' : ''}`}
              style={{ fontSize: 'clamp(44px, 8vw, 105px)', lineHeight: 0.88, color: 'white', letterSpacing: '-0.02em' }}>
              PRICING<br /><span style={{ color: '#f5c518' }}>PLANS</span>
            </h2>
            <p className={`reveal d2 ${isVisible('pricing') ? 'show' : ''}`}
              style={{ marginTop: 18, color: 'rgba(255,255,255,0.3)', fontSize: 15, maxWidth: 480, margin: '18px auto 0' }}>
              Flexible plans for startups, growing businesses, and enterprise-level organizations.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {plans.length > 0 ? (
              plans.map((plan, idx) => (
                <div key={plan.id} className={`price-card ${idx === 1 ? 'featured' : ''} reveal d${idx + 1} ${isVisible('pricing') ? 'show' : ''}`}>
                  <div style={{ fontSize: 10, letterSpacing: '0.18em', color: 'rgba(245,197,24,0.45)', textTransform: 'uppercase', marginBottom: 14, fontWeight: 700 }}>{plan.name}</div>
                  <div className="display" style={{ fontSize: 'clamp(36px, 5vw, 56px)', color: 'white', lineHeight: 1, marginBottom: 10 }}>{plan.price}</div>
                  <div style={{ width: 36, height: 2, background: '#f5c518', marginBottom: 28 }} />
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {plan.features.split(",").map((feature: string, index: number) => (
                      <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'rgba(255,255,255,0.48)', fontSize: 13, lineHeight: 1.5 }}>
                        <span style={{ width: 15, height: 15, borderRadius: '50%', background: 'rgba(245,197,24,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: '#f5c518', flexShrink: 0, marginTop: 1 }}>✓</span>
                        {feature.trim()}
                      </li>
                    ))}
                  </ul>
                  <button className="btn-gold" style={{ width: '100%' }} onClick={() => scrollToSection('contact')}>
                    Request Quote →
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center" style={{ color: 'rgba(255,255,255,0.18)', fontSize: 13, padding: '80px 0' }}>
                Loading pricing plans...
              </div>
            )}
          </div>

          <div className="text-center" style={{ marginTop: 56 }}>
            <button className="btn-wire" onClick={() => scrollToSection('contact')}>
              Need a custom quote? Let&apos;s talk →
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CONTACT
      ══════════════════════════════════════ */}
      <section id="contact" className="relative py-32 px-6 overflow-hidden grid-bg" style={{ background: '#07090f' }}
        data-section="contact">

        <div className="relative max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className={`section-label reveal ${isVisible('contact') ? 'show' : ''}`}>Get In Touch</span>
            <h2 className={`display reveal d1 ${isVisible('contact') ? 'show' : ''}`}
              style={{ fontSize: 'clamp(44px, 8vw, 105px)', lineHeight: 0.88, color: 'white', letterSpacing: '-0.02em' }}>
              START YOUR<br /><span style={{ color: '#f5c518' }}>PROJECT</span>
            </h2>
            <p className={`reveal d2 ${isVisible('contact') ? 'show' : ''}`}
              style={{ marginTop: 18, color: 'rgba(255,255,255,0.3)', fontSize: 15 }}>
              Tell us about your business. We'll respond within 24 hours.
            </p>
          </div>

          <div className={`scan-wrap reveal d2 ${isVisible('contact') ? 'show' : ''}`} style={{
            background: 'linear-gradient(135deg, rgba(245,197,24,0.035), rgba(255,255,255,0.01))',
            border: '1px solid rgba(245,197,24,0.09)',
            borderRadius: 20,
            padding: 'clamp(28px, 5vw, 52px)',
          }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const formData = new FormData(form);
                const data = {
                  name: formData.get("name"),
                  email: formData.get("email"),
                  phone: formData.get("phone"),
                  business_type: formData.get("business_type"),
                  budget_range: formData.get("budget_range"),
                  description: formData.get("description"),
                };
                const res = await fetch("/api/contact", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(data),
                });
                const successMessage = document.getElementById("success-message");
                if (res.ok) {
                  if (successMessage) successMessage.classList.remove("hidden");
                  form.reset();
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              <div className="grid md:grid-cols-2 gap-5">
                {[
                  { name: 'name', label: 'Full Name', placeholder: 'Hari Krishna Reddy', type: 'text' },
                  { name: 'email', label: 'Email Address', placeholder: 'Enter your mail', type: 'email' },
                  { name: 'phone', label: 'Phone Number', placeholder: '+91 9XXX XXXXXX', type: 'text' },
                  { name: 'business_type', label: 'Business Type', placeholder: 'Retail, Healthcare...', type: 'text' },
                ].map((f) => (
                  <div key={f.name}>
                    <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase', marginBottom: 8, fontWeight: 700 }}>{f.label}</label>
                    <input name={f.name} type={f.type} placeholder={f.placeholder} required className="input-f" />
                  </div>
                ))}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase', marginBottom: 8, fontWeight: 700 }}>Budget Range (₹)</label>
                <input name="budget_range" placeholder="E.g. ₹50,000 – ₹2,00,000" required className="input-f" />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase', marginBottom: 8, fontWeight: 700 }}>Project Description</label>
                <textarea name="description" placeholder="Tell us your project goals, key features, and timeline..." rows={5} required className="input-f" style={{ resize: 'vertical' }} />
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button type="submit" className="btn-gold" style={{ flex: 1 }}>
                  Submit Inquiry →
                </button>
                <a
                  href="https://wa.me/919502008950"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '16px 28px',
                    background: 'rgba(34,197,94,0.08)',
                    border: '1px solid rgba(34,197,94,0.25)',
                    borderRadius: 4,
                    color: '#22c55e',
                    fontWeight: 700, fontSize: 12,
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    transition: 'all 0.3s ease',
                    textDecoration: 'none',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#22c55e'; e.currentTarget.style.color = '#020408'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(34,197,94,0.08)'; e.currentTarget.style.color = '#22c55e'; }}
                >
                  💬 WhatsApp Us
                </a>
              </div>

              <p id="success-message" className="hidden" style={{
                color: '#22c55e', fontSize: 14, textAlign: 'center',
                padding: 14, background: 'rgba(34,197,94,0.07)',
                border: '1px solid rgba(34,197,94,0.18)', borderRadius: 10,
              }}>
                ✅ Inquiry submitted successfully! We will contact you shortly.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer style={{ background: '#020408', borderTop: '1px solid rgba(245,197,24,0.07)', padding: '36px 24px' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="display" style={{ fontSize: 26, color: 'white', letterSpacing: '0.05em' }}>
            VISH<span style={{ color: '#f5c518' }}>KARAA</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            {['home', 'about', 'services', 'pricing', 'contact'].map((s) => (
              <button key={s} className="footer-link" onClick={() => scrollToSection(s)}>
                {s}
              </button>
            ))}
          </div>
          <p style={{ color: 'rgba(255,255,255,0.14)', fontSize: 11 }}>
            © {new Date().getFullYear()} VISHKARAA. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
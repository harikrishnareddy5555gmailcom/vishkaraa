"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string>("user");
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const fetchUserRole = async (u: any) => {
    if (!u) { setRole("user"); return; }
    try {
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", u.id)
        .maybeSingle();
      setRole(data?.role || "user");
    } catch {
      setRole("user");
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      fetchUserRole(user).then(() => setLoading(false));
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      fetchUserRole(u).then(() => setLoading(false));
    });

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    if (isHome) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@400;600;700;800&display=swap');

        .nav-root {
          position: fixed; top: 0; left: 0; right: 0;
          z-index: 1000;
          font-family: 'Outfit', sans-serif;
          transition: all 0.3s ease;
        }

        .nav-root.scrolled {
          background: rgba(2,4,8,0.92);
          backdrop-filter: blur(24px);
          border-bottom: 1px solid rgba(245,197,24,0.08);
          box-shadow: 0 8px 40px rgba(0,0,0,0.4);
        }

        .nav-root.top {
          background: rgba(2,4,8,0.5);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(245,197,24,0.04);
        }

        .nav-inner {
          max-width: 1280px; margin: 0 auto;
          padding: 0 32px; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 24px;
        }

        @media (max-width: 768px) { .nav-inner { padding: 0 16px; } }

        /* BRAND */
        .nav-brand {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none; flex-shrink: 0;
          transition: opacity 0.2s;
        }
        .nav-brand:hover { opacity: 0.85; }

        .brand-logo {
          width: 38px; height: 38px;
          border-radius: 8px;
          border: 1px solid rgba(245,197,24,0.2);
          overflow: hidden; flex-shrink: 0;
        }

        .brand-text { display: flex; flex-direction: column; }
        .brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px; line-height: 1;
          color: white; letter-spacing: 0.05em;
        }
        .brand-name span { color: #f5c518; }
        .brand-sub {
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: rgba(255,255,255,0.2); margin-top: 1px;
        }

        /* DESKTOP LINKS */
        .nav-links {
          display: flex; align-items: center; gap: 2px;
          flex: 1; justify-content: center;
        }

        @media (max-width: 1024px) { .nav-links { display: none; } }

        .nav-link {
          position: relative;
          padding: 8px 14px; border-radius: 6px;
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: rgba(255,255,255,0.45);
          text-decoration: none;
          background: none; border: none; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .nav-link:hover { color: white; background: rgba(255,255,255,0.04); }
        .nav-link.active { color: #f5c518; }
        .nav-link::after {
          content: '';
          position: absolute; bottom: 4px; left: 50%; right: 50%;
          height: 1px; background: #f5c518;
          transition: all 0.3s ease;
        }
        .nav-link:hover::after, .nav-link.active::after { left: 14px; right: 14px; }

        /* AUTH BUTTONS */
        .nav-auth {
          display: flex; align-items: center; gap: 8px;
          flex-shrink: 0;
        }

        @media (max-width: 1024px) { .nav-auth { display: none; } }

        .btn-login {
          padding: 8px 18px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: rgba(255,255,255,0.45);
          background: none;
          border: 1px solid rgba(255,255,255,0.1);
          text-decoration: none; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .btn-login:hover { color: white; border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.04); }

        .btn-register {
          padding: 9px 20px; border-radius: 6px;
          font-size: 11px; font-weight: 800;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #020408; background: #f5c518;
          border: none; text-decoration: none; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.3s; position: relative; overflow: hidden;
        }
        .btn-register::before {
          content: ''; position: absolute;
          top: 0; left: -100%; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.4s;
        }
        .btn-register:hover::before { left: 100%; }
        .btn-register:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(245,197,24,0.4); }

        .btn-dashboard {
          padding: 8px 16px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #22c55e;
          background: rgba(34,197,94,0.08);
          border: 1px solid rgba(34,197,94,0.2);
          text-decoration: none;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .btn-dashboard:hover { background: rgba(34,197,94,0.16); }

        .btn-admin {
          padding: 8px 16px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #a78bfa;
          background: rgba(167,139,250,0.08);
          border: 1px solid rgba(167,139,250,0.2);
          text-decoration: none;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .btn-admin:hover { background: rgba(167,139,250,0.16); }

        .btn-logout {
          padding: 8px 16px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #f87171;
          background: rgba(239,68,68,0.07);
          border: 1px solid rgba(239,68,68,0.18);
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .btn-logout:hover { background: rgba(239,68,68,0.15); }

        /* HAMBURGER */
        .hamburger {
          display: none;
          width: 40px; height: 40px; border-radius: 8px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.6);
          font-size: 16px; cursor: pointer;
          align-items: center; justify-content: center;
          transition: all 0.2s; flex-shrink: 0;
        }
        .hamburger:hover { background: rgba(245,197,24,0.08); border-color: rgba(245,197,24,0.2); color: #f5c518; }
        @media (max-width: 1024px) { .hamburger { display: flex; } }

        /* MOBILE MENU */
        .mobile-menu {
          display: none;
          background: rgba(5,8,14,0.98);
          backdrop-filter: blur(24px);
          border-top: 1px solid rgba(245,197,24,0.07);
          padding: 20px 16px 28px;
          animation: slidedown 0.25s ease;
        }
        @media (max-width: 1024px) { .mobile-menu.open { display: block; } }
        @keyframes slidedown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }

        .mob-nav-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 8px; margin-bottom: 20px;
        }

        .mob-nav-link {
          display: flex; align-items: center; gap: 8px;
          padding: 12px 14px; border-radius: 8px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: rgba(255,255,255,0.45);
          text-decoration: none; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
          background: none; width: 100%; text-align: left;
        }
        .mob-nav-link:hover { color: #f5c518; border-color: rgba(245,197,24,0.2); background: rgba(245,197,24,0.04); }

        .mob-divider {
          height: 1px; background: rgba(245,197,24,0.07);
          margin-bottom: 16px;
        }

        .mob-auth { display: flex; flex-direction: column; gap: 8px; }

        .mob-btn {
          display: block; width: 100%; padding: 13px 20px;
          border-radius: 8px; text-align: center;
          font-family: 'Outfit', sans-serif;
          font-size: 12px; font-weight: 800;
          letter-spacing: 0.12em; text-transform: uppercase;
          text-decoration: none; border: 1px solid;
          cursor: pointer; transition: all 0.2s;
        }
      `}</style>

      <nav className={`nav-root ${scrolled ? "scrolled" : "top"}`}>
        <div className="nav-inner">

          {/* BRAND */}
          <Link href="/" className="nav-brand">
            <div className="brand-logo">
              <Image src="/logo.png" alt="Vishkaraa" width={38} height={38} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="brand-text">
              <span className="brand-name">VISH<span>KARAA</span></span>
              <span className="brand-sub">Web Services</span>
            </div>
          </Link>

          {/* DESKTOP NAV LINKS */}
          <div className="nav-links">
            {isHome ? (
              <>
                <button className="nav-link" onClick={() => scrollTo("home")}>Home</button>
                <button className="nav-link" onClick={() => scrollTo("about")}>About</button>
                <button className="nav-link" onClick={() => scrollTo("services")}>Services</button>
                <button className="nav-link" onClick={() => scrollTo("pricing")}>Pricing</button>
              </>
            ) : (
              <>
                <Link href="/" className="nav-link">Home</Link>
                <Link href="/#services" className="nav-link">Services</Link>
                <Link href="/#pricing" className="nav-link">Pricing</Link>
              </>
            )}
            <Link href="/blog" className={`nav-link ${pathname.startsWith("/blog") ? "active" : ""}`}>Blog</Link>
            {isHome
              ? <button className="nav-link" onClick={() => scrollTo("contact")}>Contact</button>
              : <Link href="/#contact" className="nav-link">Contact</Link>
            }
          </div>

          {/* DESKTOP AUTH */}
          <div className="nav-auth">
            {user ? (
              <>
                <Link href="/dashboard" className="btn-dashboard">Dashboard</Link>
                {(role === "admin" || role === "super_admin") && (
                  <Link href="/admin" className="btn-admin">Admin</Link>
                )}
                <button onClick={handleLogout} className="btn-logout">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-login">Login</Link>
                <Link href="/register" className="btn-register">Get Started →</Link>
              </>
            )}
          </div>

          {/* HAMBURGER */}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* MOBILE MENU */}
        <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>

          {/* Nav links grid */}
          <div className="mob-nav-grid">
            {[
              { label: "Home", id: "home", href: "/" },
              { label: "About", id: "about", href: "/#about" },
              { label: "Services", id: "services", href: "/#services" },
              { label: "Pricing", id: "pricing", href: "/#pricing" },
              { label: "Blog", id: null, href: "/blog" },
              { label: "Contact", id: "contact", href: "/#contact" },
            ].map(item => (
              isHome && item.id ? (
                <button key={item.label} className="mob-nav-link" onClick={() => scrollTo(item.id!)}>
                  {item.label}
                </button>
              ) : (
                <Link key={item.label} href={item.href} className="mob-nav-link" onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              )
            ))}
          </div>

          <div className="mob-divider" />

          {/* Auth */}
          <div className="mob-auth">
            {user ? (
              <>
                <Link href="/dashboard" className="mob-btn" style={{ color: '#22c55e', background: 'rgba(34,197,94,0.07)', borderColor: 'rgba(34,197,94,0.2)' }} onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
                {(role === "admin" || role === "super_admin") && (
                  <Link href="/admin" className="mob-btn" style={{ color: '#a78bfa', background: 'rgba(167,139,250,0.07)', borderColor: 'rgba(167,139,250,0.2)' }} onClick={() => setMenuOpen(false)}>
                    Admin Panel
                  </Link>
                )}
                <button className="mob-btn" style={{ color: '#f87171', background: 'rgba(239,68,68,0.07)', borderColor: 'rgba(239,68,68,0.18)' }} onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="mob-btn" style={{ color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }} onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link href="/register" className="mob-btn" style={{ color: '#020408', background: '#f5c518', borderColor: '#f5c518' }} onClick={() => setMenuOpen(false)}>
                  Get Started →
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
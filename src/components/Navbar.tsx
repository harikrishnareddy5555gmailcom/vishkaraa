"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { usePathname } from "next/navigation";

export default function Navbar() {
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
  };

  const scrollTo = (id: string) => {
    if (isHome) {
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({
          top: top,
          behavior: "smooth"
        });
      }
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
          max-width: 100%; margin: 0 auto;
          padding: 0 48px; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 24px;
        }

        @media (max-width: 768px) {
          .nav-inner {
            display: grid;
            grid-template-columns: 1fr auto;
            grid-template-areas:
              "brand auth"
              "links links";
            gap: 12px;
            padding: 12px 16px;
            height: auto;
          }
          .nav-brand {
            grid-area: brand;
            justify-self: start;
            align-self: center;
          }
          .nav-auth-container {
            grid-area: auth;
            justify-self: end;
            align-self: center;
          }
          .nav-links-scroll {
            grid-area: links;
            width: 100%;
          }
        }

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

        /* NAVIGATION SCROLL LIST */
        .nav-links-scroll {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        @media (max-width: 768px) {
          .nav-links-scroll {
            width: 100%;
            overflow-x: auto;
            scroll-behavior: smooth;
            -webkit-overflow-scrolling: touch;
            padding-bottom: 4px;
            margin-top: 2px;
            scrollbar-width: none;
          }
          .nav-links-scroll::-webkit-scrollbar {
            display: none;
          }
        }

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
        .nav-auth-container {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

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
          white-space: nowrap;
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
          white-space: nowrap;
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
          white-space: nowrap;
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
          white-space: nowrap;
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
          white-space: nowrap;
        }
        .btn-logout:hover { background: rgba(239,68,68,0.15); }

        @media (max-width: 480px) {
          .btn-register, .btn-login, .btn-dashboard, .btn-admin, .btn-logout {
            padding: 6px 10px !important;
            font-size: 9px !important;
          }
          .nav-link {
            padding: 6px 10px !important;
            font-size: 11px !important;
          }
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

          {/* DYNAMIC SCROLLING NAV LINKS */}
          <div className="nav-links-scroll">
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
            {isHome ? (
              <button className="nav-link" onClick={() => scrollTo("contact")}>Contact</button>
            ) : (
              <Link href="/#contact" className="nav-link">Contact</Link>
            )}
          </div>

          {/* AUTH BUTTONS */}
          <div className="nav-auth-container">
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
        </div>
      </nav>
    </>
  );
}
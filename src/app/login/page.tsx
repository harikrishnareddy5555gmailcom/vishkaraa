"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InlineMessage from "@/components/InlineMessage";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "warning">("success");
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (error) {
      setMessageType("error");
      setMessage("Invalid email or password");
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessageType("error");
      setMessage("User session error");
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {

      setMessageType("error");
      setMessage("Profile not found");
      setLoading(false);
      return;
    }

    if (profile.role === "admin" || profile.role === "super_admin") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }

    if (profile?.role === "admin" || profile?.role === "super_admin") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }

    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-body {
          font-family: 'Outfit', sans-serif;
          min-height: 100vh;
          background: #020408;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 24px;
        }

        .display { font-family: 'Bebas Neue', sans-serif; }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }

        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -30px) scale(1.08); }
        }
        @keyframes drift2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 25px) scale(0.95); }
        }
        .drift { animation: drift 12s ease-in-out infinite; }
        .drift2 { animation: drift2 16s ease-in-out infinite; }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.025) 1px, transparent 1px);
          background-size: 70px 70px;
          position: absolute;
          inset: 0;
        }

        @keyframes fade-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .card {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 440px;
          background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(10,14,20,0.98));
          border: 1px solid rgba(245,197,24,0.12);
          border-radius: 20px;
          padding: 48px 44px;
          backdrop-filter: blur(20px);
          animation: fade-up 0.6s ease forwards;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(245,197,24,0.04);
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0; left: 10%; right: 10%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(245,197,24,0.4), transparent);
          border-radius: 50%;
        }

        .brand {
          text-align: center;
          margin-bottom: 36px;
        }

        .brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 32px;
          color: white;
          letter-spacing: 0.06em;
        }

        .brand-name span { color: #f5c518; }

        .brand-sub {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          margin-top: 4px;
        }

        .title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 44px;
          color: white;
          letter-spacing: -0.01em;
          line-height: 1;
          margin-bottom: 6px;
        }

        .title span { color: #f5c518; }

        .subtitle {
          font-size: 13px;
          color: rgba(255,255,255,0.28);
          margin-bottom: 32px;
          font-weight: 400;
        }

        .divider {
          width: 36px;
          height: 2px;
          background: #f5c518;
          margin-bottom: 32px;
        }

        .field {
          margin-bottom: 18px;
        }

        .field label {
          display: block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.3);
          margin-bottom: 8px;
        }

        .field-wrap {
          position: relative;
        }

        .field-wrap input {
          width: 100%;
          padding: 14px 18px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(245,197,24,0.1);
          border-radius: 8px;
          color: white;
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          outline: none;
          transition: all 0.3s ease;
        }

        .field-wrap input:focus {
          border-color: rgba(245,197,24,0.45);
          background: rgba(245,197,24,0.025);
          box-shadow: 0 0 0 3px rgba(245,197,24,0.07);
        }

        .field-wrap input::placeholder { color: rgba(255,255,255,0.18); }

        .eye-btn {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: rgba(255,255,255,0.25);
          font-size: 16px;
          padding: 4px;
          transition: color 0.2s;
          font-family: 'Outfit', sans-serif;
        }
        .eye-btn:hover { color: #f5c518; }

        .btn-submit {
          width: 100%;
          padding: 16px;
          background: #f5c518;
          color: #020408;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 12px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          margin-top: 8px;
        }

        .btn-submit::before {
          content: '';
          position: absolute;
          top: 0; left: -100%; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.4s ease;
        }

        .btn-submit:hover::before { left: 100%; }
        .btn-submit:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(245,197,24,0.4); }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .bottom-link {
          text-align: center;
          margin-top: 24px;
          font-size: 13px;
          color: rgba(255,255,255,0.25);
        }

        .bottom-link a {
          color: #f5c518;
          text-decoration: none;
          font-weight: 600;
          transition: opacity 0.2s;
        }

        .bottom-link a:hover { opacity: 0.7; }

        .spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(2,4,8,0.3);
          border-top-color: #020408;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          margin-right: 8px;
          vertical-align: middle;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .pulse-dot {
          width: 7px; height: 7px;
          background: #22c55e;
          border-radius: 50%;
          display: inline-block;
          position: relative;
          margin-right: 6px;
          vertical-align: middle;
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
        @media (max-width: 480px) {
          .card { padding: 36px 24px; }
        }
      `}</style>

      <div className="login-body">
        <div className="grid-bg" />

        {/* Orbs */}
        <div className="orb drift" style={{ width: 500, height: 500, background: '#f5c518', opacity: 0.06, top: '-20%', left: '-15%' }} />
        <div className="orb drift2" style={{ width: 400, height: 400, background: '#3b82f6', opacity: 0.06, bottom: '-15%', right: '-10%' }} />

        <div className="card">
          <Link href="/" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: "rgba(255,255,255,0.35)",
            textDecoration: "none",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            marginBottom: 28,
            transition: "color 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = "#f5c518"}
          onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}
          >
            ← Back to website
          </Link>
          {/* Brand */}
          <div className="brand">
            <div className="brand-name">VISH<span>KARAA</span></div>
            <div className="brand-sub">Client Portal</div>
          </div>

          {/* Title */}
          <div className="title">WELCOME<br /><span>BACK</span></div>
          <div className="subtitle">Sign in to your account to continue</div>
          <div className="divider" />
          {message && (
            <InlineMessage
              type={messageType}
              message={message}
              onClose={() => setMessage("")}
            />
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email Address</label>
              <div className="field-wrap">
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div className="field-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  required
                  onChange={handleChange}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <><span className="spinner" />Signing In...</>
              ) : (
                "Sign In →"
              )}
            </button>
          </form>

          <div className="bottom-link">
            Don&apos;t have an account?{" "}
            <Link href="/register">Create one</Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: 'rgba(255,255,255,0.12)' }}>
            <span className="pulse-dot" />
            Secured by VISHKARAA
          </div>
        </div>
      </div>
    </>
  );
}
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InlineMessage from "@/components/InlineMessage";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "warning">("success");

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    if (form.password !== form.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match");
      setLoading(false);
      return;
    }

    const { data: existingPhone } = await supabase
      .from("profiles")
      .select("phone")
      .eq("phone", form.phone)
      .maybeSingle();

    if (existingPhone) {
      setMessageType("error");
      setMessage("Phone number already registered");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    if (data.user?.identities?.length === 0) {
      setMessageType("error");
      setMessage("Email already registered");
      setLoading(false);
      return;
    }

    if (!data.user) {
      setMessageType("error");
      setMessage("Registration failed");
      setLoading(false);
      return;
    }

    if (data.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: data.user.id,
          name: form.name,
          phone: form.phone,
          email: form.email,
          role: "user",
        });

      if (profileError) {
        console.error("PROFILE ERROR:", profileError);

        // 🔥 IMPORTANT FIX — delete created auth user
        await fetch("/api/auth/cleanup-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: data.user.id }),
        });
        

        setMessageType("error");
        setMessage("Phone number already registered.");
        setLoading(false);
        return;
      }
    }

    setMessageType("success");
    setMessage("Registration successful!");
    router.push("/login");
    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .reg-body {
          font-family: 'Outfit', sans-serif;
          min-height: 100vh;
          background: #020408;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 40px 24px;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }

        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(35px, -35px) scale(1.08); }
        }
        @keyframes drift2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-28px, 28px) scale(0.94); }
        }
        .drift { animation: drift 13s ease-in-out infinite; }
        .drift2 { animation: drift2 17s ease-in-out infinite; }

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
          max-width: 480px;
          background: linear-gradient(145deg, rgba(13,17,23,0.96), rgba(10,14,20,0.99));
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
          margin-bottom: 32px;
        }

        .brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 30px;
          color: white;
          letter-spacing: 0.06em;
        }
        .brand-name span { color: #f5c518; }

        .brand-sub {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.18);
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
          margin-bottom: 28px;
        }

        .divider {
          width: 36px; height: 2px;
          background: #f5c518;
          margin-bottom: 28px;
        }

        .field { margin-bottom: 16px; }

        .field label {
          display: block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.28);
          margin-bottom: 7px;
        }

        .field-wrap { position: relative; }

        .field-wrap input {
          width: 100%;
          padding: 13px 16px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(245,197,24,0.1);
          border-radius: 8px;
          color: white;
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          outline: none;
          transition: all 0.3s ease;
        }

        .field-wrap input:focus {
          border-color: rgba(245,197,24,0.45);
          background: rgba(245,197,24,0.025);
          box-shadow: 0 0 0 3px rgba(245,197,24,0.07);
        }

        .field-wrap input::placeholder { color: rgba(255,255,255,0.16); }

        .eye-btn {
          position: absolute;
          right: 12px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          cursor: pointer;
          color: rgba(255,255,255,0.22);
          font-size: 15px;
          padding: 4px;
          transition: color 0.2s;
        }
        .eye-btn:hover { color: #f5c518; }

        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        .btn-submit {
          width: 100%;
          padding: 15px;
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
          margin-top: 10px;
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
          margin-top: 22px;
          font-size: 13px;
          color: rgba(255,255,255,0.24);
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
          width: 13px; height: 13px;
          border: 2px solid rgba(2,4,8,0.3);
          border-top-color: #020408;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          margin-right: 7px;
          vertical-align: middle;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .strength-bar {
          height: 3px;
          border-radius: 2px;
          margin-top: 6px;
          transition: all 0.3s ease;
          background: rgba(255,255,255,0.06);
        }

        .terms {
          font-size: 11px;
          color: rgba(255,255,255,0.18);
          text-align: center;
          margin-top: 14px;
          line-height: 1.6;
        }

        @media (max-width: 480px) {
          .card { padding: 36px 24px; }
          .grid-2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="reg-body">
        <div className="grid-bg" />

        {/* Orbs */}
        <div className="orb drift" style={{ width: 550, height: 550, background: '#f5c518', opacity: 0.055, top: '-25%', right: '-10%' }} />
        <div className="orb drift2" style={{ width: 400, height: 400, background: '#a855f7', opacity: 0.06, bottom: '-20%', left: '-10%' }} />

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

          <div className="title">CREATE<br /><span>ACCOUNT</span></div>
          <div className="subtitle">Join us and start your digital journey</div>
          <div className="divider" />
          {message && (
            <InlineMessage
              type={messageType}
              message={message}
              onClose={() => setMessage("")}
            />
          )}

          <form onSubmit={handleSubmit}>
            {/* Name + Phone row */}
            <div className="grid-2">
              <div className="field">
                <label>Full Name</label>
                <div className="field-wrap">
                  <input
                    name="name"
                    placeholder="Enter your full name"
                    required
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="field">
                <label>Phone</label>
                <div className="field-wrap">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="9XXXXXXXXX"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="field">
              <label>Email Address</label>
              <div className="field-wrap">
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password */}
            <div className="field">
              <label>Password</label>
              <div className="field-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  placeholder="Min. 8 characters"
                  required
                  value={form.password}
                  onChange={handleChange}
                  style={{ paddingRight: 42 }}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
              {/* Password strength bar */}
              <div className="strength-bar" style={{
                background: form.password.length === 0 ? 'rgba(255,255,255,0.06)'
                  : form.password.length < 6 ? '#ef4444'
                  : form.password.length < 10 ? '#f59e0b'
                  : '#22c55e',
                width: form.password.length === 0 ? '0%'
                  : form.password.length < 6 ? '33%'
                  : form.password.length < 10 ? '66%'
                  : '100%',
              }} />
            </div>

            {/* Confirm Password */}
            <div className="field">
              <label>Confirm Password</label>
              <div className="field-wrap">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Repeat password"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  style={{
                    paddingRight: 42,
                    borderColor: form.confirmPassword.length > 0
                      ? form.password === form.confirmPassword
                        ? 'rgba(34,197,94,0.45)'
                        : 'rgba(239,68,68,0.45)'
                      : undefined,
                  }}
                />
                <button type="button" className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <><span className="spinner" />Creating Account...</>
              ) : (
                "Create Account →"
              )}
            </button>
          </form>

          <div className="bottom-link">
            Already have an account?{" "}
            <Link href="/login">Sign in</Link>
          </div>

          <div className="terms">
            By registering you agree to our Terms of Service
          </div>
        </div>
      </div>
    </>
  );
}
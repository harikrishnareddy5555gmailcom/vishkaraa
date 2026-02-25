"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });
    if (error) {
      alert("Error sending reset link. Please try again.");
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .fp-body {
          font-family: 'Outfit', sans-serif;
          min-height: 100vh; background: #020408;
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden; padding: 24px;
        }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.025) 1px, transparent 1px);
          background-size: 70px 70px;
          position: absolute; inset: 0;
        }

        .orb {
          position: absolute; border-radius: 50%;
          filter: blur(90px); pointer-events: none;
        }

        @keyframes drift { 0%,100%{transform:translate(0,0) scale(1);} 50%{transform:translate(30px,-30px) scale(1.08);} }
        @keyframes drift2 { 0%,100%{transform:translate(0,0) scale(1);} 50%{transform:translate(-25px,25px) scale(0.95);} }
        .drift { animation: drift 12s ease-in-out infinite; }
        .drift2 { animation: drift2 16s ease-in-out infinite; }

        @keyframes fade-up { from{opacity:0;transform:translateY(30px);} to{opacity:1;transform:translateY(0);} }

        .card {
          position: relative; z-index: 10;
          width: 100%; max-width: 420px;
          background: linear-gradient(145deg,rgba(13,17,23,0.95),rgba(10,14,20,0.98));
          border: 1px solid rgba(245,197,24,0.12);
          border-radius: 20px; padding: 48px 44px;
          animation: fade-up 0.6s ease forwards;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6);
        }
        .card::before {
          content:''; position:absolute; top:0; left:10%; right:10%; height:1px;
          background:linear-gradient(90deg,transparent,rgba(245,197,24,0.4),transparent);
        }

        .brand { text-align:center; margin-bottom:32px; }
        .brand-name { font-family:'Bebas Neue',sans-serif; font-size:28px; color:white; letter-spacing:0.06em; }
        .brand-name span { color:#f5c518; }
        .brand-sub { font-size:10px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.18); margin-top:4px; }

        .title { font-family:'Bebas Neue',sans-serif; font-size:42px; color:white; line-height:1; margin-bottom:6px; }
        .title span { color:#f5c518; }
        .subtitle { font-size:13px; color:rgba(255,255,255,0.28); margin-bottom:28px; line-height:1.6; }
        .divider { width:36px; height:2px; background:#f5c518; margin-bottom:28px; }

        .field { margin-bottom:18px; }
        .field label { display:block; font-size:10px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:rgba(255,255,255,0.28); margin-bottom:8px; }
        .field input {
          width:100%; padding:14px 18px;
          background:rgba(255,255,255,0.03);
          border:1px solid rgba(245,197,24,0.1); border-radius:8px;
          color:white; font-family:'Outfit',sans-serif; font-size:15px;
          outline:none; transition:all 0.3s;
        }
        .field input:focus { border-color:rgba(245,197,24,0.45); background:rgba(245,197,24,0.025); box-shadow:0 0 0 3px rgba(245,197,24,0.07); }
        .field input::placeholder { color:rgba(255,255,255,0.18); }

        .btn-submit {
          width:100%; padding:16px;
          background:#f5c518; color:#020408;
          font-family:'Outfit',sans-serif; font-weight:800; font-size:12px;
          letter-spacing:0.12em; text-transform:uppercase;
          border:none; border-radius:8px; cursor:pointer;
          position:relative; overflow:hidden; transition:all 0.3s; margin-top:8px;
        }
        .btn-submit::before {
          content:''; position:absolute; top:0; left:-100%; width:100%; height:100%;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent);
          transition:left 0.4s;
        }
        .btn-submit:hover::before { left:100%; }
        .btn-submit:hover { transform:translateY(-2px); box-shadow:0 16px 40px rgba(245,197,24,0.4); }
        .btn-submit:disabled { opacity:0.6; cursor:not-allowed; transform:none; }

        .spinner {
          display:inline-block; width:13px; height:13px;
          border:2px solid rgba(2,4,8,0.3); border-top-color:#020408;
          border-radius:50%; animation:spin 0.7s linear infinite;
          margin-right:7px; vertical-align:middle;
        }
        @keyframes spin { to { transform:rotate(360deg); } }

        .bottom-link { text-align:center; margin-top:22px; font-size:13px; color:rgba(255,255,255,0.24); }
        .bottom-link a { color:#f5c518; text-decoration:none; font-weight:600; transition:opacity 0.2s; }
        .bottom-link a:hover { opacity:0.7; }

        /* SUCCESS STATE */
        .success-icon {
          width:64px; height:64px; border-radius:50%;
          background:rgba(34,197,94,0.1); border:1px solid rgba(34,197,94,0.25);
          display:flex; align-items:center; justify-content:center;
          font-size:24px; margin:0 auto 20px;
        }
        .success-title { font-family:'Bebas Neue',sans-serif; font-size:36px; color:white; text-align:center; margin-bottom:10px; }
        .success-title span { color:#22c55e; }
        .success-sub { font-size:13px; color:rgba(255,255,255,0.3); text-align:center; line-height:1.7; margin-bottom:28px; }
        .success-email { color:white; font-weight:700; }
      `}</style>

      <div className="fp-body">
        <div className="grid-bg" />
        <div className="orb drift" style={{ width:500, height:500, background:'#f5c518', opacity:0.06, top:'-20%', left:'-15%' }} />
        <div className="orb drift2" style={{ width:400, height:400, background:'#3b82f6', opacity:0.05, bottom:'-15%', right:'-10%' }} />

        <div className="card">
          <div className="brand">
            <div className="brand-name">VISH<span>KARAA</span></div>
            <div className="brand-sub">Client Portal</div>
          </div>

          {sent ? (
            <>
              <div className="success-icon">✉️</div>
              <div className="success-title">CHECK YOUR <span>EMAIL</span></div>
              <p className="success-sub">
                We sent a password reset link to<br />
                <span className="success-email">{email}</span><br />
                Check your inbox and spam folder.
              </p>
              <div className="bottom-link">
                <Link href="/login">← Back to Login</Link>
              </div>
            </>
          ) : (
            <>
              <div className="title">RESET<br /><span>PASSWORD</span></div>
              <p className="subtitle">Enter your email and we&apos;ll send you a link to reset your password.</p>
              <div className="divider" />

              <form onSubmit={handleReset}>
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    required
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? <><span className="spinner" />Sending...</> : "Send Reset Link →"}
                </button>
              </form>

              <div className="bottom-link">
                Remember your password? <Link href="/login">Sign in</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
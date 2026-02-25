"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function UpdatePassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleUpdate = async (e: any) => {
    e.preventDefault();
    if (password !== confirm) { alert("Passwords do not match"); return; }
    if (password.length < 6) { alert("Password must be at least 6 characters"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      alert("Error updating password. The reset link may have expired.");
    } else {
      setDone(true);
      setTimeout(() => router.push("/login"), 3000);
    }
    setLoading(false);
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthColor = ["rgba(255,255,255,0.06)", "#ef4444", "#f59e0b", "#22c55e"][strength];
  const strengthWidth = ["0%", "33%", "66%", "100%"][strength];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

        .up-body {
          font-family:'Outfit',sans-serif;
          min-height:100vh; background:#020408;
          display:flex; align-items:center; justify-content:center;
          position:relative; overflow:hidden; padding:24px;
        }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.025) 1px,transparent 1px),
            linear-gradient(90deg,rgba(245,197,24,0.025) 1px,transparent 1px);
          background-size:70px 70px; position:absolute; inset:0;
        }

        .orb { position:absolute; border-radius:50%; filter:blur(90px); pointer-events:none; }
        @keyframes drift { 0%,100%{transform:translate(0,0)scale(1);} 50%{transform:translate(30px,-30px)scale(1.08);} }
        @keyframes drift2 { 0%,100%{transform:translate(0,0)scale(1);} 50%{transform:translate(-25px,25px)scale(0.95);} }
        .drift { animation:drift 12s ease-in-out infinite; }
        .drift2 { animation:drift2 16s ease-in-out infinite; }

        @keyframes fade-up { from{opacity:0;transform:translateY(30px);} to{opacity:1;transform:translateY(0);} }

        .card {
          position:relative; z-index:10;
          width:100%; max-width:420px;
          background:linear-gradient(145deg,rgba(13,17,23,0.95),rgba(10,14,20,0.98));
          border:1px solid rgba(245,197,24,0.12); border-radius:20px; padding:48px 44px;
          animation:fade-up 0.6s ease forwards;
          box-shadow:0 40px 80px rgba(0,0,0,0.6);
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
        .subtitle { font-size:13px; color:rgba(255,255,255,0.28); margin-bottom:28px; }
        .divider { width:36px; height:2px; background:#f5c518; margin-bottom:28px; }

        .field { margin-bottom:16px; }
        .field label { display:block; font-size:10px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:rgba(255,255,255,0.28); margin-bottom:8px; }
        .field-wrap { position:relative; }
        .field-wrap input {
          width:100%; padding:13px 40px 13px 16px;
          background:rgba(255,255,255,0.03);
          border:1px solid rgba(245,197,24,0.1); border-radius:8px;
          color:white; font-family:'Outfit',sans-serif; font-size:14px;
          outline:none; transition:all 0.3s;
        }
        .field-wrap input:focus { border-color:rgba(245,197,24,0.45); background:rgba(245,197,24,0.025); box-shadow:0 0 0 3px rgba(245,197,24,0.07); }
        .field-wrap input::placeholder { color:rgba(255,255,255,0.18); }

        .eye-btn {
          position:absolute; right:12px; top:50%; transform:translateY(-50%);
          background:none; border:none; cursor:pointer;
          color:rgba(255,255,255,0.22); font-size:14px; padding:2px; transition:color 0.2s;
        }
        .eye-btn:hover { color:#f5c518; }

        .strength-bar { height:3px; border-radius:2px; margin-top:6px; transition:all 0.3s; }

        .btn-submit {
          width:100%; padding:16px;
          background:#f5c518; color:#020408;
          font-family:'Outfit',sans-serif; font-weight:800; font-size:12px;
          letter-spacing:0.12em; text-transform:uppercase;
          border:none; border-radius:8px; cursor:pointer;
          position:relative; overflow:hidden; transition:all 0.3s; margin-top:10px;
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
        @keyframes spin { to{transform:rotate(360deg);} }

        /* SUCCESS */
        @keyframes check-pop { 0%{transform:scale(0);} 70%{transform:scale(1.15);} 100%{transform:scale(1);} }
        .success-icon {
          width:72px; height:72px; border-radius:50%;
          background:rgba(34,197,94,0.1); border:2px solid rgba(34,197,94,0.3);
          display:flex; align-items:center; justify-content:center;
          font-size:28px; margin:0 auto 20px;
          animation:check-pop 0.5s ease forwards;
        }
        .success-title { font-family:'Bebas Neue',sans-serif; font-size:36px; color:white; text-align:center; margin-bottom:10px; }
        .success-title span { color:#22c55e; }
        .success-sub { font-size:13px; color:rgba(255,255,255,0.3); text-align:center; line-height:1.7; margin-bottom:24px; }

        .redirect-bar {
          height:3px; border-radius:2px; background:#22c55e;
          animation:shrink 3s linear forwards;
        }
        @keyframes shrink { from{width:100%;} to{width:0%;} }
        .redirect-note { font-size:11px; color:rgba(255,255,255,0.18); text-align:center; margin-top:8px; }
      `}</style>

      <div className="up-body">
        <div className="grid-bg" />
        <div className="orb drift" style={{ width:500, height:500, background:'#f5c518', opacity:0.06, top:'-20%', right:'-10%' }} />
        <div className="orb drift2" style={{ width:400, height:400, background:'#a855f7', opacity:0.05, bottom:'-15%', left:'-10%' }} />

        <div className="card">
          <div className="brand">
            <div className="brand-name">VISH<span>KARAA</span></div>
            <div className="brand-sub">Client Portal</div>
          </div>

          {done ? (
            <>
              <div className="success-icon">✓</div>
              <div className="success-title">PASSWORD <span>UPDATED</span></div>
              <p className="success-sub">Your password has been changed successfully.<br />Redirecting you to login...</p>
              <div className="redirect-bar" />
              <p className="redirect-note">Redirecting in 3 seconds...</p>
            </>
          ) : (
            <>
              <div className="title">NEW<br /><span>PASSWORD</span></div>
              <p className="subtitle">Choose a strong password for your account.</p>
              <div className="divider" />

              <form onSubmit={handleUpdate}>
                <div className="field">
                  <label>New Password</label>
                  <div className="field-wrap">
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      required
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                      {showPass ? "🙈" : "👁"}
                    </button>
                  </div>
                  <div className="strength-bar" style={{ background: strengthColor, width: strengthWidth }} />
                </div>

                <div className="field">
                  <label>Confirm Password</label>
                  <div className="field-wrap">
                    <input
                      type={showConfirm ? "text" : "password"}
                      placeholder="Repeat password"
                      required
                      onChange={(e) => setConfirm(e.target.value)}
                      style={{
                        borderColor: confirm.length > 0
                          ? password === confirm ? 'rgba(34,197,94,0.45)' : 'rgba(239,68,68,0.45)'
                          : undefined
                      }}
                    />
                    <button type="button" className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
                      {showConfirm ? "🙈" : "👁"}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? <><span className="spinner" />Updating...</> : "Update Password →"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}
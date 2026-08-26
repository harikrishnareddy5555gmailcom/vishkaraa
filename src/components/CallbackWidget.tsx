"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function CallbackWidget() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; desc: string; isDuplicate?: boolean } | null>(null);
  const [dismissed, setDismissed] = useState(true); // Default to true on server, set to false on client if eligible
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // Check if dismissed in sessionStorage, and if submitted in localStorage
    const hasDismissed = sessionStorage.getItem("vishkaraa_callback_dismissed");
    const hasSubmitted = localStorage.getItem("vishkaraa_callback_submitted");

    if (hasDismissed || hasSubmitted) return;

    // Check with server if callback service is enabled by Super Admin
    async function checkServiceStatus() {
      try {
        const res = await fetch("/api/callbacks", { method: "GET" });
        if (res.ok) {
          const data = await res.json();
          if (data.callback_service_enabled === false) {
            setDismissed(true);
            return;
          }
        }
      } catch (err) {
        console.warn("Could not check callback service status:", err);
      }

      setDismissed(false);
      // Wait 5 seconds before showing the widget for a smooth, non-intrusive experience
      const timer = setTimeout(() => {
        setVisible(true);
      }, 5000);
      return () => clearTimeout(timer);
    }

    checkServiceStatus();
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    sessionStorage.setItem("vishkaraa_callback_dismissed", "true");
    setTimeout(() => setDismissed(true), 400); // Allow fade-out transition to complete
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const phoneRegex = /^[+]?[0-9\s\-()]{8,20}$/;
    if (!phone || !phoneRegex.test(phone.trim())) {
      setErrorMessage("Please enter a valid phone number (8-15 digits).");
      return;
    }

    setSubmitting(true);
    try {
      // Get current auth session if any
      const { data: { session } } = await supabase.auth.getSession();
      
      const res = await fetch("/api/callbacks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify({
          phone: phone.trim(),
          email: session?.user?.email || null,
          page_url: window.location.href,
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 403 || data.disabled) {
        setErrorMessage(data.error || "Callback service is currently paused by admin.");
        setTimeout(() => {
          handleDismiss();
        }, 3000);
        return;
      }

      if (res.ok || data.success) {
        if (data.duplicate) {
          setFeedback({
            title: "Request Already Queued",
            desc: data.message || "We already have an active callback request for this number. Our team will contact you shortly!",
            isDuplicate: true
          });
        } else {
          setFeedback({
            title: "Request Received",
            desc: "Our team will call you shortly on this number to discuss your project.",
            isDuplicate: false
          });
        }

        setSubmitted(true);
        localStorage.setItem("vishkaraa_callback_submitted", "true");

        // Fade out widget after 4 seconds on success
        setTimeout(() => {
          setVisible(false);
          setTimeout(() => setDismissed(true), 400);
        }, 4000);
      } else {
        setErrorMessage(data.error || "Failed to register callback. Please try again or WhatsApp us.");
      }
    } catch (err: any) {
      setErrorMessage("Network error. Please WhatsApp us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (dismissed || (pathname && pathname.startsWith("/admin"))) return null;

  return (
    <>
      <style>{`
        .cb-widget {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 1000;
          width: 320px;
          padding: 20px;
          border-radius: 16px;
          background: rgba(13, 17, 23, 0.92);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(245, 197, 24, 0.25);
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.08);
          color: white;
          font-family: 'Outfit', sans-serif;
          transform: translateY(40px);
          opacity: 0;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
        }
        .cb-widget.show {
          transform: translateY(0);
          opacity: 1;
        }
        .cb-close {
          position: absolute;
          top: 10px;
          right: 12px;
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.35);
          font-size: 18px;
          cursor: pointer;
          transition: color 0.2s;
        }
        .cb-close:hover {
          color: #ef4444;
        }
        .cb-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px;
          letter-spacing: 0.05em;
          color: #f5c518;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }
        .cb-desc {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.65);
          line-height: 1.5;
          margin-bottom: 14px;
        }
        .cb-input-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cb-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(245, 197, 24, 0.2);
          color: white;
          font-size: 13px;
          outline: none;
          font-family: 'Outfit', sans-serif;
          transition: border-color 0.2s, background 0.2s;
        }
        .cb-input:focus {
          border-color: #f5c518;
          background: rgba(245, 197, 24, 0.03);
        }
        .cb-btn {
          width: 100%;
          padding: 11px;
          border-radius: 8px;
          border: none;
          background: linear-gradient(135deg, #f5c518, #d9a300);
          color: #020408;
          font-weight: 800;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .cb-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(245, 197, 24, 0.35);
        }
        .cb-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        .cb-error {
          font-size: 11px;
          color: #f87171;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          padding: 6px 10px;
          border-radius: 6px;
          margin-bottom: 10px;
          line-height: 1.4;
        }
        .cb-skip {
          text-align: center;
          margin-top: 10px;
        }
        .cb-skip-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.35);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.2s;
        }
        .cb-skip-btn:hover {
          color: white;
        }
        .cb-success {
          text-align: center;
          padding: 10px 0;
        }
        .cb-success-icon {
          font-size: 32px;
          margin-bottom: 8px;
          color: #22c55e;
        }
        .cb-success-title {
          font-weight: 800;
          font-size: 14px;
          color: white;
          margin-bottom: 4px;
        }
        .cb-success-desc {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.6);
          line-height: 1.5;
        }
        @media (max-width: 480px) {
          .cb-widget {
            left: 16px;
            right: 16px;
            bottom: 16px;
            width: calc(100% - 32px);
            padding: 16px;
            border-radius: 12px;
          }
          .cb-input-group {
            flex-direction: column;
            gap: 8px;
          }
          .cb-input {
            width: 100% !important;
            height: 42px;
          }
          .cb-btn {
            width: 100% !important;
            height: 42px;
            justify-content: center;
          }
        }
      `}</style>

      <div className={`cb-widget ${visible ? "show" : ""}`}>
        {!submitted ? (
          <>
            <button className="cb-close" onClick={handleDismiss} title="Dismiss">&times;</button>
            <div className="cb-title">
              <span>📞</span> Request Callback
            </div>
            <div className="cb-desc">
              Have custom project requirements? Enter your phone number. You will receive a direct callback shortly.
            </div>

            {errorMessage && (
              <div className="cb-error">
                ⚠️ {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="cb-input-group">
                <input
                  type="tel"
                  className="cb-input"
                  placeholder="Enter 10-digit mobile number..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={submitting}
                  required
                />
                <button type="submit" className="cb-btn" disabled={submitting}>
                  {submitting ? "Connecting..." : "📞 Request Call Now"}
                </button>
              </div>
            </form>
            <div className="cb-skip">
              <button className="cb-skip-btn" onClick={handleDismiss}>No, thanks</button>
            </div>
          </>
        ) : (
          <div className="cb-success">
            <div className="cb-success-icon">{feedback?.isDuplicate ? "⏳" : "✓"}</div>
            <div className="cb-success-title" style={{ color: feedback?.isDuplicate ? "#f5c518" : "#22c55e" }}>
              {feedback?.title || "Request Received"}
            </div>
            <div className="cb-success-desc">
              {feedback?.desc || "You will receive a callback shortly on this number."}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

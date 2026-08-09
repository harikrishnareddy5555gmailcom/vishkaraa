"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

export default function VersionChecker() {
  const [showForced, setShowForced] = useState(false);
  const [showRecommended, setShowRecommended] = useState(false);
  const [currentVersion, setCurrentVersion] = useState("");
  const [config, setConfig] = useState<any>(null);

  // Helper to parse semantic versions into array of numbers
  const parseVersion = (v: string) => {
    return String(v || "0.0.0")
      .replace(/[^0-9.]/g, "")
      .split(".")
      .map(n => Number(n) || 0);
  };

  // Helper to compare version numbers (returns true if v1 < v2)
  const isVersionLessThan = (v1: string, v2: string) => {
    const p1 = parseVersion(v1);
    const p2 = parseVersion(v2);
    const len = Math.max(p1.length, p2.length);
    for (let i = 0; i < len; i++) {
      const num1 = p1[i] || 0;
      const num2 = p2[i] || 0;
      if (num1 < num2) return true;
      if (num1 > num2) return false;
    }
    return false;
  };

  useEffect(() => {
    const checkAppVersion = async () => {
      // Version checks only apply to native mobile platforms (Android/iOS)
      if (!Capacitor.isNativePlatform()) return;

      try {
        // 1. Get current native app info
        const info = await App.getInfo();
        const localVersion = info.version;
        setCurrentVersion(localVersion);

        // 2. Fetch version config from Supabase
        const { data, error } = await supabase
          .from("app_version_config")
          .select("*")
          .eq("id", "00000000-0000-0000-0000-000000000002")
          .maybeSingle();

        if (error || !data) return;
        setConfig(data);

        // 3. Perform version comparison checks
        const minVersion = data.min_supported_version || "3.4";
        const latestVersion = data.latest_version || "5.3";

        if (isVersionLessThan(localVersion, minVersion)) {
          setShowForced(true);
        } else if (isVersionLessThan(localVersion, latestVersion)) {
          // Verify they haven't dismissed this recommended update during the active session
          const isDismissed = sessionStorage.getItem(`update_dismissed_${latestVersion}`);
          if (!isDismissed) {
            setShowRecommended(true);
          }
        }
      } catch (err) {
        console.error("Failed to verify version config:", err);
      }
    };

    checkAppVersion();
  }, []);

  const getStoreUrl = () => {
    const platform = Capacitor.getPlatform();
    if (platform === "ios") {
      return config?.ios_update_url || "https://apps.apple.com";
    }
    return config?.android_update_url || "https://play.google.com/store/apps";
  };

  const handleUpdateClick = () => {
    window.open(getStoreUrl(), "_blank");
  };

  const handleDismissClick = () => {
    setShowRecommended(false);
    if (config?.latest_version) {
      sessionStorage.setItem(`update_dismissed_${config.latest_version}`, "true");
    }
  };

  // 1. FORCED UPDATE OVERLAY (Blocking)
  if (showForced) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(2,4,8,0.96)",
        backdropFilter: "blur(20px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        fontFamily: "Outfit, sans-serif"
      }}>
        <div style={{
          width: "100%",
          maxWidth: 420,
          background: "linear-gradient(145deg, #0d1117, #06090e)",
          border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: 20,
          padding: "40px 32px",
          textAlign: "center",
          boxShadow: "0 24px 50px rgba(0,0,0,0.6)"
        }}>
          <div style={{
            fontSize: 48,
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "rgba(239,68,68,0.1)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px"
          }}>
            ⚠️
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "white", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Critical Update
          </h2>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, lineHeight: 1.6, marginBottom: 32 }}>
            Your current version of the app ({currentVersion}) is no longer supported. You must install the latest version to continue.
          </p>
          <button
            onClick={handleUpdateClick}
            style={{
              width: "100%",
              padding: "16px 24px",
              background: "#f5c518",
              color: "#020408",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              cursor: "pointer",
              boxShadow: "0 10px 20px rgba(245,197,24,0.15)",
              transition: "transform 0.2s"
            }}
          >
            Update Now →
          </button>
        </div>
      </div>
    );
  }

  // 2. SUGGESTED UPDATE TOAST (Non-blocking dialog)
  if (showRecommended) {
    return (
      <div style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        left: 24,
        zIndex: 9999,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        fontFamily: "Outfit, sans-serif"
      }}>
        <div style={{
          pointerEvents: "auto",
          width: "100%",
          maxWidth: 440,
          background: "linear-gradient(145deg, #0d1117, #06090e)",
          border: "1px solid rgba(245,197,24,0.25)",
          borderRadius: 14,
          padding: "20px 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          boxShadow: "0 12px 36px rgba(0,0,0,0.5)",
          animation: "slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
        }}>
          <div style={{ fontSize: 24 }}>✨</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: "white", marginBottom: 3 }}>
              Update Available (v{config?.latest_version})
            </h4>
            <p style={{ color: "rgba(255,255,255,0.48)", fontSize: 12, lineHeight: 1.4 }}>
              Get the latest features and operational enhancements.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={handleDismissClick}
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255,255,255,0.35)",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                padding: "8px 12px"
              }}
            >
              Later
            </button>
            <button
              onClick={handleUpdateClick}
              style={{
                background: "#f5c518",
                color: "#020408",
                border: "none",
                borderRadius: 6,
                padding: "8px 16px",
                fontSize: 12,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 6px 12px rgba(245,197,24,0.15)"
              }}
            >
              Update
            </button>
          </div>
        </div>
        <style>{`
          @keyframes slideUp {
            from { transform: translateY(40px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  return null;
}

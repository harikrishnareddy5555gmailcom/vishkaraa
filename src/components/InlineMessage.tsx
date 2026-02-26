"use client";
import { useEffect } from "react";

interface Props {
  type: "success" | "error" | "warning";
  message: string;
  onClose: () => void;
}

export default function InlineMessage({ type, message, onClose }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: {
      background: "rgba(16,185,129,0.1)",
      border: "1px solid rgba(16,185,129,0.4)",
      color: "#10b981",
    },
    error: {
      background: "rgba(239,68,68,0.1)",
      border: "1px solid rgba(239,68,68,0.4)",
      color: "#ef4444",
    },
    warning: {
      background: "rgba(245,158,11,0.1)",
      border: "1px solid rgba(245,158,11,0.4)",
      color: "#f59e0b",
    },
  };

  return (
    <div
      style={{
        ...styles[type],
        padding: "12px",
        borderRadius: "8px",
        marginBottom: "16px",
        fontSize: "14px",
        fontWeight: 500,
      }}
    >
      {message}
    </div>
  );
}
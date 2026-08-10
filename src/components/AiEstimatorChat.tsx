"use client";

import { useState, useRef, useEffect } from "react";

interface CustomFeature {
  name: string;
  minPrice: number;
  maxPrice: number;
}

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

interface AiEstimatorChatProps {
  customFeatures: CustomFeature[];
  onCustomFeaturesUpdate: (features: CustomFeature[]) => void;
}

export default function AiEstimatorChat({ customFeatures, onCustomFeaturesUpdate }: AiEstimatorChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        id: "init",
        sender: "assistant",
        text: "Hello! I am your Vishkaraa AI Pricing Assistant. Type any custom features you want to build (e.g. 'GPS live map tracking', 'Stripe gateway integration', or 'custom chat helper'), and I will calculate the agency budget estimation for you!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");

    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai-estimator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Add AI response message
        const aiMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: data.conversationalResponse || "Estimations compiled successfully.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);

        // Merge and update custom features
        if (Array.isArray(data.customFeatures) && data.customFeatures.length > 0) {
          const newFeatures = [...customFeatures];
          
          data.customFeatures.forEach((feat: CustomFeature) => {
            const exists = newFeatures.some(f => f.name.toLowerCase() === feat.name.toLowerCase());
            if (!exists) {
              newFeatures.push(feat);
            }
          });

          console.log("AiEstimatorChat calling onCustomFeaturesUpdate with newFeatures:", newFeatures);
          onCustomFeaturesUpdate(newFeatures);
        }
      } else {
        throw new Error("Failed to call AI Estimator API");
      }
    } catch (err) {
      console.error(err);
      const errMsg: Message = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: "Sorry, I had trouble parsing the estimate. Please try describing the custom feature again or contact our human representative directly at +91 9502008950.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: "init",
        sender: "assistant",
        text: "Hello! I am your Vishkaraa AI Pricing Assistant. Type any custom features you want to build (e.g. 'GPS live map tracking', 'Stripe gateway integration', or 'custom chat helper'), and I will calculate the agency budget estimation for you!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    onCustomFeaturesUpdate([]);
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(245,197,24,0.12)",
      borderRadius: 12,
      display: "flex",
      flexDirection: "column",
      height: 380,
      overflow: "hidden",
      fontFamily: "Outfit, sans-serif"
    }}>
      {/* Chat Header */}
      <div style={{
        background: "rgba(245,197,24,0.07)",
        borderBottom: "1px solid rgba(245,197,24,0.12)",
        padding: "12px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 16 }}>🤖</span>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: "white", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              AI Pricing Assistant
            </h4>
            <p style={{ fontSize: 9, color: "#f5c518", margin: 0, fontWeight: 700, letterSpacing: "0.06em" }}>
              VISHKARAA ESTIMATOR
            </p>
          </div>
        </div>
        <button
          onClick={handleClear}
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.35)",
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
            textTransform: "uppercase"
          }}
        >
          Clear
        </button>
      </div>

      {/* Message List */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 14
      }}>
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              display: "flex",
              flexDirection: "column",
              alignItems: msg.sender === "user" ? "flex-end" : "flex-start"
            }}
          >
            <div style={{
              background: msg.sender === "user" ? "#f5c518" : "rgba(255,255,255,0.05)",
              color: msg.sender === "user" ? "#020408" : "white",
              padding: "10px 14px",
              borderRadius: msg.sender === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
              fontSize: 13,
              lineHeight: 1.5
            }}>
              {msg.text}
            </div>
            <span style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", marginTop: 4 }}>
              {msg.timestamp}
            </span>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="ai-chat-spinner" />
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Analyzing requirements...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Chat Input */}
      <form onSubmit={handleSend} style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        padding: 10,
        display: "flex",
        gap: 8,
        background: "rgba(0,0,0,0.2)"
      }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Describe custom feature requirements..."
          style={{
            flex: 1,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 6,
            padding: "8px 12px",
            color: "white",
            fontSize: 13,
            outline: "none"
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            background: input.trim() ? "#f5c518" : "rgba(255,255,255,0.05)",
            color: input.trim() ? "#020408" : "rgba(255,255,255,0.2)",
            border: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 12,
            fontWeight: 800,
            cursor: input.trim() ? "pointer" : "default"
          }}
        >
          Send
        </button>
      </form>

      <style>{`
        .ai-chat-spinner {
          display: inline-block;
          width: 10px; height: 10px;
          border: 2px solid rgba(255,255,255,0.1);
          border-top-color: #f5c518;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

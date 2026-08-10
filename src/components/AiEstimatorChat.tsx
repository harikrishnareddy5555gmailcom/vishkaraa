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

    let data: any = null;
    try {
      const response = await fetch("/api/ai-estimator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText })
      });

      if (response.ok) {
        data = await response.json();
      }
    } catch (err) {
      console.warn("AI API endpoint unreachable, running local estimator fallback:", err);
    }

    // If API endpoint is unreachable or returned non-200, use local estimation fallback
    if (!data || !data.conversationalResponse) {
      const text = userText.toLowerCase().trim();
      const greetings = ["hi", "hello", "hey", "hola", "greetings", "yo", "sup", "good morning", "good afternoon", "good evening", "how are you"];
      const isGreeting = greetings.some(g => text === g || text.startsWith(g + " "));

      if (isGreeting || text.length < 3) {
        data = {
          conversationalResponse: "Hello! I am your Vishkaraa AI assistant. Please describe the specific custom features you want to build (e.g. 'I want user logins', 'GPS live tracking', or 'Razorpay gateway') so I can estimate the cost.",
          customFeatures: []
        };
      } else {
        const parsedFeatures: CustomFeature[] = [];
        if (text.includes("map") || text.includes("gps") || text.includes("tracking") || text.includes("location") || text.includes("route")) {
          parsedFeatures.push({ name: "Map API & Location Tracking", minPrice: 25000, maxPrice: 55000 });
        }
        if (text.includes("payment") || text.includes("stripe") || text.includes("gateway") || text.includes("billing") || text.includes("razorpay") || text.includes("upi")) {
          parsedFeatures.push({ name: "Payment Gateway Integration", minPrice: 15000, maxPrice: 30000 });
        }
        if (text.includes("sms") || text.includes("otp") || text.includes("phone auth") || text.includes("firebase auth")) {
          parsedFeatures.push({ name: "SMS Gateway & OTP Login", minPrice: 10000, maxPrice: 20000 });
        }
        if (text.includes("ai") || text.includes("chatbot") || text.includes("gpt") || text.includes("chatgpt") || text.includes("gemini") || text.includes("bot")) {
          parsedFeatures.push({ name: "AI Assistant & ChatGPT API Integration", minPrice: 50000, maxPrice: 150000 });
        }
        if (text.includes("social") || text.includes("google login") || text.includes("apple login") || text.includes("facebook login")) {
          parsedFeatures.push({ name: "Social Login Auth Integration", minPrice: 8000, maxPrice: 15000 });
        }
        if (text.includes("uber") || text.includes("delivery") || text.includes("ecommerce") || text.includes("shop") || text.includes("store") || text.includes("cart")) {
          parsedFeatures.push({ name: "Specialized Business Workflow Scoping", minPrice: 40000, maxPrice: 90000 });
        }

        if (parsedFeatures.length === 0 && userText.length >= 4) {
          parsedFeatures.push({ name: userText.trim(), minPrice: 15000, maxPrice: 35000 });
        }

        const breakdownList = parsedFeatures
          .map(f => `- ${f.name}: ₹${f.minPrice.toLocaleString("en-IN")} – ₹${f.maxPrice.toLocaleString("en-IN")}`)
          .join("\n");

        data = {
          conversationalResponse: parsedFeatures.length > 0
            ? `I have calculated the estimate for your requirement:\n\n${breakdownList}\n\nThis feature has been added to your custom feature total!`
            : "Could you describe what custom module you need to build (e.g. user logins, payment gateway, GPS tracking, or chat)?",
          customFeatures: parsedFeatures
        };
      }
    }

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

      onCustomFeaturesUpdate(newFeatures);
    }
    setLoading(false);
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

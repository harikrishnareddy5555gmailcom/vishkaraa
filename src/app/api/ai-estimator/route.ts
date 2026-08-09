import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

// Fast local keyword parsing fallback
function getLocalEstimation(input: string) {
  const text = input.toLowerCase();
  const customFeatures: any[] = [];
  let min = 0;
  let max = 0;

  if (text.includes("map") || text.includes("gps") || text.includes("tracking") || text.includes("location")) {
    customFeatures.push({ name: "Map API & Location Tracking", minPrice: 25000, maxPrice: 55000 });
    min += 25000; max += 55000;
  }
  if (text.includes("payment") || text.includes("stripe") || text.includes("gateway") || text.includes("billing") || text.includes("razorpay")) {
    customFeatures.push({ name: "Payment Gateway Integration", minPrice: 15000, maxPrice: 30000 });
    min += 15000; max += 30000;
  }
  if (text.includes("sms") || text.includes("otp") || text.includes("phone auth")) {
    customFeatures.push({ name: "SMS Gateway & OTP Login", minPrice: 10000, maxPrice: 20000 });
    min += 10000; max += 20000;
  }
  if (text.includes("ai") || text.includes("chatbot") || text.includes("gpt") || text.includes("chatgpt") || text.includes("gemini")) {
    customFeatures.push({ name: "AI Assistant & ChatGPT API Integration", minPrice: 50000, maxPrice: 150000 });
    min += 50000; max += 150000;
  }
  if (text.includes("social") || text.includes("google login") || text.includes("apple login") || text.includes("facebook login")) {
    customFeatures.push({ name: "Social Login Auth Integration", minPrice: 8000, maxPrice: 15000 });
    min += 8000; max += 15000;
  }
  if (text.includes("uber") || text.includes("delivery") || text.includes("ecommerce") || text.includes("shop") || text.includes("store")) {
    customFeatures.push({ name: "Specialized Business Workflow Scoping", minPrice: 40000, maxPrice: 90000 });
    min += 40000; max += 90000;
  }

  if (customFeatures.length === 0) {
    customFeatures.push({ name: "Custom Integration Scoping", minPrice: 15000, maxPrice: 35000 });
    min += 15000; max += 35000;
  }

  return {
    conversationalResponse: "Based on your request, we have identified these custom requirements. Custom software requires rigorous design, API authentication config, and testing. Here is our baseline agency cost estimation. Feel free to speak with our representative at +91 9502008950 to finalize this.",
    customFeatures,
    estimatedMinPrice: min,
    estimatedMaxPrice: max
  };
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    // 1. Fetch AI Prompt settings from Supabase
    let aiPrompt = "You are the official Vishkaraa AI Project Estimator. Provide realistic professional agency quotes.";
    try {
      const { data: config } = await supabase
        .from("estimator_config")
        .select("ai_prompt")
        .eq("id", "00000000-0000-0000-0000-000000000001")
        .maybeSingle();

      if (config?.ai_prompt) {
        aiPrompt = config.ai_prompt;
      }
    } catch (dbErr) {
      console.warn("Could not retrieve AI prompt settings, using defaults:", dbErr);
    }

    // 2. Call Gemini API if Key is present
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const prompt = `
          System Guidelines:
          ${aiPrompt}

          User Input: "${message}"

          Instructions: Analyze the User Input and respond ONLY with a valid JSON object matching this TypeScript type:
          {
            "conversationalResponse": string; // A polite, clean explanation explaining the cost to the customer. Max 3 sentences. Mention that they can speak with our agent at +91 9502008950 for discounts.
            "customFeatures": Array<{ name: string; minPrice: number; maxPrice: number; }>; // The list of custom features parsed.
            "estimatedMinPrice": number; // Minimum sum of custom features (agency rates, no cheap values, minimum of ₹15,000 per module).
            "estimatedMaxPrice": number; // Maximum sum of custom features.
          }
          Return only raw JSON. Do not wrap in markdown \`\`\`json blocks.
        `;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        );

        if (response.ok) {
          const resData = await response.json();
          const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text || "";
          // Strip backticks if the model returned markdown
          const cleanJsonText = rawText
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

          const parsedData = JSON.parse(cleanJsonText);
          if (parsedData.conversationalResponse && Array.isArray(parsedData.customFeatures)) {
            return NextResponse.json(parsedData);
          }
        }
      } catch (geminiErr) {
        console.error("Gemini API error, using local fallback parser:", geminiErr);
      }
    }

    // 3. Fallback to Local Parser
    const fallbackData = getLocalEstimation(message);
    return NextResponse.json(fallbackData);
  } catch (err: any) {
    console.error("AI Route Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

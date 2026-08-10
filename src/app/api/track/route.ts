import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createClient } from "@supabase/supabase-js";

// Initialize a standard client to check user tokens
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { page_path, referrer } = body;

    if (!page_path) {
      return NextResponse.json({ error: "page_path is required" }, { status: 400 });
    }

    // 1. Resolve User from Authorization Token if present
    let userId: string | null = null;
    let userEmail: string | null = null;

    const authHeader = req.headers.get("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
        userEmail = user.email || null;
      }
    }

    // 2. Extract client IP address from request headers
    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // 3. Extract User Agent
    const userAgent = req.headers.get("user-agent") || "Unknown";

    // 3.5. Debounce check: prevent duplicate views from same IP & path within 15 seconds
    const fifteenSecondsAgo = new Date(Date.now() - 15 * 1000).toISOString();
    const { data: existingView } = await supabaseAdmin
      .from("page_views")
      .select("id")
      .eq("ip_address", ip)
      .eq("page_path", page_path)
      .gte("created_at", fifteenSecondsAgo)
      .limit(1)
      .maybeSingle();

    if (existingView) {
      return NextResponse.json({ success: true, duplicate: true });
    }

    // 4. Log page view using admin client
    const { error } = await supabaseAdmin.from("page_views").insert({
      user_id: userId,
      email: userEmail,
      page_path,
      referrer: referrer || null,
      user_agent: userAgent,
      ip_address: ip,
    });

    if (error) {
      console.error("Error logging page view:", error);
      return NextResponse.json({ error: "Failed to record view" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Tracking API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

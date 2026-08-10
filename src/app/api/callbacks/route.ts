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
    const { phone, email: customEmail, page_url } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    // 1. Resolve User from Authorization Token if present
    let resolvedEmail: string | null = customEmail || null;

    const authHeader = req.headers.get("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user && !resolvedEmail) {
        resolvedEmail = user.email || null;
      }
    }

    // 2. Insert lead callback request
    const { data, error } = await supabaseAdmin
      .from("lead_callbacks")
      .insert({
        phone: phone.toString().trim(),
        email: resolvedEmail,
        page_url: page_url || null,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error inserting callback request:", error);
      return NextResponse.json({ error: "Failed to record callback request" }, { status: 500 });
    }

    return NextResponse.json({ success: true, callback: data });
  } catch (error: any) {
    console.error("Callback API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

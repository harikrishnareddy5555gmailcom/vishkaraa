import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createClient } from "@supabase/supabase-js";

// Initialize a standard client to check user tokens
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function DELETE(req: Request) {
  try {
    // 1. Get token from authorization headers
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized: Missing Authorization header" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    // 2. Validate token via Supabase Auth
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid or expired token" },
        { status: 401 }
      );
    }

    // 3. Verify user's role from profiles table (Must be super_admin)
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "super_admin") {
      return NextResponse.json(
        { error: "Forbidden: Super Admin permissions required to delete users" },
        { status: 403 }
      );
    }

    // 4. Parse request body for target user ID to delete
    const { userId } = await req.json();
    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required in body" },
        { status: 400 }
      );
    }

    // 5. Delete user from Supabase Auth
    const { error: deleteAuthError } =
      await supabaseAdmin.auth.admin.deleteUser(userId);

    if (deleteAuthError) {
      return NextResponse.json(
        { error: deleteAuthError.message },
        { status: 500 }
      );
    }

    // 6. Delete profile from profiles table (if cascade is not set)
    await supabaseAdmin
      .from("profiles")
      .delete()
      .eq("id", userId);

    return NextResponse.json({
      message: "User deleted successfully"
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
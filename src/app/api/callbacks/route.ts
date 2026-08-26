export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");

export async function GET() {
  try {
    const { data: config } = await supabaseAdmin
      .from("estimator_config")
      .select("callback_service_enabled")
      .eq("id", "00000000-0000-0000-0000-000000000001")
      .maybeSingle();

    const isEnabled = config?.callback_service_enabled !== false;
    return NextResponse.json({ callback_service_enabled: isEnabled });
  } catch (err: any) {
    return NextResponse.json({ callback_service_enabled: true, error: err?.message });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { phone, email: customEmail, page_url } = body;

    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/[^0-9]/g, "");

    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return NextResponse.json({ error: "Please enter a valid phone number (8-15 digits)" }, { status: 400 });
    }

    // 1. Check if Callback Service is Enabled by Super Admin
    const { data: config } = await supabaseAdmin
      .from("estimator_config")
      .select("callback_service_enabled")
      .eq("id", "00000000-0000-0000-0000-000000000001")
      .maybeSingle();

    if (config && config.callback_service_enabled === false) {
      return NextResponse.json(
        {
          error: "Callback service is currently disabled by administrator. Please message us on WhatsApp or submit a project inquiry.",
          disabled: true
        },
        { status: 403 }
      );
    }

    // 2. Resolve User from Authorization Token if present
    let resolvedEmail: string | null = customEmail ? customEmail.trim() : null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        const { data: { user } } = await supabaseAdmin.auth.getUser(token);
        if (user && !resolvedEmail) {
          resolvedEmail = user.email || null;
        }
      } catch (authErr) {
        console.warn("Could not verify auth token in callback request:", authErr);
      }
    }

    // 3. DUPLICATE CHECK: Prevent duplicate spam for the same phone number
    // Check if there is already an active (pending) callback or one submitted within the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const last10Digits = phoneDigits.slice(-10);

    const { data: existingPending } = await supabaseAdmin
      .from("lead_callbacks")
      .select("id, status, created_at, phone")
      .ilike("phone", `%${last10Digits}%`)
      .order("created_at", { ascending: false })
      .limit(1);

    if (existingPending && existingPending.length > 0) {
      const existing = existingPending[0];
      const isPending = existing.status === "pending";
      const isRecent = new Date(existing.created_at).getTime() > new Date(twentyFourHoursAgo).getTime();

      if (isPending || isRecent) {
        console.log("Duplicate callback request detected for phone:", trimmedPhone, "Existing ID:", existing.id);
        return NextResponse.json({
          success: true,
          duplicate: true,
          message: "We already have an active callback request for this number! Our team will contact you shortly.",
          callback: existing
        });
      }
    }

    // 4. Insert lead callback request
    const { data, error } = await supabaseAdmin
      .from("lead_callbacks")
      .insert({
        phone: trimmedPhone,
        email: resolvedEmail,
        page_url: page_url || null,
        status: "pending",
        priority: "medium",
      })
      .select()
      .single();

    if (error) {
      console.error("Database error inserting lead callback:", error);
      return NextResponse.json({ error: "Failed to record callback request", details: error.message }, { status: 500 });
    }

    console.log("SUCCESS - Created Callback Lead ID:", data.id);

    // 5. Send Admin Notification Email via Resend
    const submittedAt = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    const adminEmail = process.env.ADMIN_EMAIL || "vishkaraaweb@gmail.com";
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vishkaraa.com";
    const waNumber = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;

    try {
      if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
          from: "Vishkaraa Leads <onboarding@resend.dev>",
          to: adminEmail,
          subject: `📞 New Callback Request: ${trimmedPhone}`,
          html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#020408;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#020408;min-height:100vh;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- HEADER -->
        <tr>
          <td style="background:linear-gradient(135deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.15);border-radius:16px 16px 0 0;padding:32px;text-align:center;border-bottom:2px solid #f5c518;">
            <div style="font-size:26px;font-weight:900;color:white;letter-spacing:0.05em;">
              VISH<span style="color:#f5c518;">KARAA</span>
            </div>
            <div style="font-size:10px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.3);margin-top:6px;">
              ⚡ Instant Callback Lead Alert
            </div>
          </td>
        </tr>

        <!-- BODY -->
        <tr>
          <td style="background:linear-gradient(145deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.1);border-top:none;padding:36px;">

            <div style="text-align:center;margin-bottom:24px;">
              <span style="display:inline-block;padding:8px 18px;background:rgba(245,197,24,0.12);border:1px solid rgba(245,197,24,0.3);border-radius:20px;color:#f5c518;font-size:11px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;">
                📞 Callback Requested
              </span>
            </div>

            <h2 style="font-size:24px;font-weight:800;color:white;text-align:center;margin:0 0 8px;">
              ${trimmedPhone}
            </h2>
            <p style="font-size:12px;color:rgba(255,255,255,0.35);text-align:center;margin:0 0 28px;">
              Received on ${submittedAt} (IST)
            </p>

            <!-- DETAILS CARD -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background:rgba(255,255,255,0.03);border:1px solid rgba(245,197,24,0.08);border-radius:12px;padding:20px;">
                  
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
                    <tr>
                      <td style="font-size:11px;color:rgba(255,255,255,0.3);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;width:35%;">Phone Number</td>
                      <td style="font-size:15px;color:#f5c518;font-weight:700;">
                        <a href="tel:${trimmedPhone}" style="color:#f5c518;text-decoration:none;">${trimmedPhone}</a>
                      </td>
                    </tr>
                  </table>

                  ${resolvedEmail ? `
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
                    <tr>
                      <td style="font-size:11px;color:rgba(255,255,255,0.3);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;width:35%;">Email</td>
                      <td style="font-size:13px;color:white;font-weight:600;">${resolvedEmail}</td>
                    </tr>
                  </table>` : ""}

                  ${page_url ? `
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
                    <tr>
                      <td style="font-size:11px;color:rgba(255,255,255,0.3);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;width:35%;">Source Page</td>
                      <td style="font-size:12px;color:rgba(255,255,255,0.7);font-weight:500;word-break:break-all;">${page_url}</td>
                    </tr>
                  </table>` : ""}

                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="font-size:11px;color:rgba(255,255,255,0.3);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;width:35%;">Lead ID</td>
                      <td style="font-size:12px;color:rgba(255,255,255,0.4);font-family:monospace;">#${data.id.slice(0, 8).toUpperCase()}</td>
                    </tr>
                  </table>

                </td>
              </tr>
            </table>

            <!-- QUICK ACTIONS -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
              <tr>
                <td align="center" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                  <a href="tel:${trimmedPhone}"
                    style="display:inline-block;padding:12px 24px;background:#f5c518;color:#020408;font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none;border-radius:6px;margin-right:8px;">
                    📞 Call Lead Now
                  </a>
                  <a href="https://wa.me/${waNumber}"
                    style="display:inline-block;padding:12px 24px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.3);color:#22c55e;font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none;border-radius:6px;margin-right:8px;">
                    💬 WhatsApp Lead
                  </a>
                  <a href="${siteUrl}/admin"
                    style="display:inline-block;padding:12px 24px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);color:white;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;border-radius:6px;">
                    Open CRM →
                  </a>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="background:rgba(2,4,8,0.8);border:1px solid rgba(245,197,24,0.07);border-top:none;border-radius:0 0 16px 16px;padding:20px 36px;text-align:center;">
            <p style="font-size:11px;color:rgba(255,255,255,0.2);margin:0;">
              Vishkaraa Lead Dispatcher · Automated Alert
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
        });
        console.log("Admin callback notification email sent successfully to:", adminEmail);
      }
    } catch (emailErr) {
      console.warn("Non-fatal: Failed to send admin callback email notification:", emailErr);
    }

    return NextResponse.json({
      success: true,
      duplicate: false,
      message: "Callback request registered successfully! You will receive a call shortly.",
      callback: data
    }, { status: 201 });

  } catch (error: any) {
    console.error("🚨 Callbacks API Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

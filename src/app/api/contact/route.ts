import { NextResponse } from "next/server";
// import { supabase } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      phone,
      business_type,
      budget_range,
      description,
      user_id
    } = body;

    if (!name || !email || !business_type || !budget_range || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log("Inserting inquiry:", { name, email, user_id });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabase
      .from("inquiries")
      .insert({
        name: name.toString(),
        email: email.toString(),
        phone: phone?.toString() || "",
        business_type: business_type.toString(),
        budget_range: budget_range.toString(),
        description: description.toString(),
        status: "new",
        ...(user_id ? { user_id } : {}),
      })
      .select()
      .single();

    if (error) {
      console.error("DATABASE ERROR:", error);
      return NextResponse.json(
        {
          error: "Database insert failed",
          details: error.message,
          hint: "Check if 'id' column has default gen_random_uuid()"
        },
        { status: 500 }
      );
    }

    console.log("SUCCESS - Inserted inquiry ID:", data.id);

    // EMAIL NOTIFICATION — NON-BLOCKING
    const submittedAt = new Date().toLocaleString("en-IN", {
      day: "numeric", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });

    // ── ADMIN NOTIFICATION EMAIL ──
    try {
      await resend.emails.send({
        from: "Vishkaraa <onboarding@resend.dev>",
        to: process.env.ADMIN_EMAIL || "vishkaraaweb@gmail.com", // 👈 set ADMIN_EMAIL in .env
        subject: `New Inquiry from ${name} — ₹${budget_range}`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#020408;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#020408;min-height:100vh;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- HEADER -->
        <tr>
          <td style="background:linear-gradient(135deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.15);border-radius:16px 16px 0 0;padding:32px 36px;text-align:center;border-bottom:2px solid #f5c518;">
            <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:28px;font-weight:900;color:white;letter-spacing:0.05em;">
              VISH<span style="color:#f5c518;">KARAA</span>
            </div>
            <div style="font-size:10px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.25);margin-top:4px;">
              New Project Inquiry
            </div>
          </td>
        </tr>

        <!-- BODY -->
        <tr>
          <td style="background:linear-gradient(145deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.1);border-top:none;padding:36px;">

            <p style="font-size:13px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:rgba(245,197,24,0.6);margin:0 0 20px;">
              Inquiry #${data.id.toString().slice(0, 8).toUpperCase()}
            </p>

            <h2 style="font-size:22px;font-weight:800;color:white;margin:0 0 6px;">${name}</h2>
            <p style="font-size:13px;color:rgba(255,255,255,0.35);margin:0 0 28px;">${submittedAt}</p>

            <!-- INFO ROWS -->
            ${[
              ["📧 Email", email],
              ["📱 Phone", phone || "Not provided"],
              ["🏢 Business Type", business_type],
              ["💰 Budget", `₹${budget_range}`],
            ].map(([label, value]) => `
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
              <tr>
                <td style="background:rgba(255,255,255,0.03);border:1px solid rgba(245,197,24,0.07);border-radius:8px;padding:14px 16px;">
                  <span style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.28);display:block;margin-bottom:4px;">${label}</span>
                  <span style="font-size:14px;color:white;font-weight:600;">${value}</span>
                </td>
              </tr>
            </table>`).join("")}

            <!-- DESCRIPTION -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
              <tr>
                <td style="background:rgba(255,255,255,0.03);border:1px solid rgba(245,197,24,0.07);border-radius:8px;padding:16px;">
                  <span style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.28);display:block;margin-bottom:8px;">📝 Project Description</span>
                  <span style="font-size:14px;color:rgba(255,255,255,0.65);line-height:1.7;">${description}</span>
                </td>
              </tr>
            </table>

            ${user_id ? `<p style="font-size:11px;color:rgba(255,255,255,0.2);margin:0 0 28px;">User ID: ${user_id}</p>` : ""}

            <!-- CTA -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center">
                  <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://vishkaraa.com"}/admin"
                    style="display:inline-block;padding:14px 36px;background:#f5c518;color:#020408;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;border-radius:6px;">
                    View in Admin Panel →
                  </a>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="background:rgba(2,4,8,0.8);border:1px solid rgba(245,197,24,0.07);border-top:none;border-radius:0 0 16px 16px;padding:20px 36px;text-align:center;">
            <p style="font-size:11px;color:rgba(255,255,255,0.15);margin:0;">
              VISHKARAA Admin Notification · Do not reply to this email
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
      });
      console.log("Admin notification email sent successfully.");
    } catch (adminEmailError) {
      console.warn("Admin email notification failed (non-critical):", adminEmailError);
    }

    // ── CUSTOMER AUTO-REPLY EMAIL ──
    try {
      await resend.emails.send({
        from: "Vishkaraa <noreply@vishkaraa.com>",
        to: email,
        subject: `We received your inquiry, ${name.split(" ")[0]}!`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#020408;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#020408;min-height:100vh;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- HEADER -->
        <tr>
          <td style="background:linear-gradient(135deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.15);border-radius:16px 16px 0 0;padding:36px;text-align:center;border-bottom:2px solid #f5c518;">
            <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:30px;font-weight:900;color:white;letter-spacing:0.05em;">
              VISH<span style="color:#f5c518;">KARAA</span>
            </div>
            <div style="font-size:10px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.25);margin-top:4px;">
              Engineering Digital Growth
            </div>
          </td>
        </tr>

        <!-- BODY -->
        <tr>
          <td style="background:linear-gradient(145deg,#0d1117,#10161f);border:1px solid rgba(245,197,24,0.1);border-top:none;padding:40px 36px;">

            <!-- CONFIRMATION BADGE -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
              <tr>
                <td align="center">
                  <div style="display:inline-block;padding:10px 22px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.25);border-radius:20px;">
                    <span style="font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#22c55e;">
                      ✓ &nbsp;Inquiry Received
                    </span>
                  </div>
                </td>
              </tr>
            </table>

            <h1 style="font-size:26px;font-weight:800;color:white;margin:0 0 12px;text-align:center;">
              Thank you, ${name.split(" ")[0]}!
            </h1>
            <p style="font-size:14px;color:rgba(255,255,255,0.4);line-height:1.7;text-align:center;margin:0 0 32px;">
              We have received your project inquiry and our team will review it shortly.
              You can expect to hear from us within <strong style="color:white;">24 hours</strong>.
            </p>

            <!-- SUMMARY BOX -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
              <tr>
                <td style="background:rgba(245,197,24,0.04);border:1px solid rgba(245,197,24,0.1);border-radius:12px;padding:22px 24px;">
                  <p style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(245,197,24,0.5);margin:0 0 16px;">
                    Your Submission Summary
                  </p>
                  ${[
                    ["Business Type", business_type],
                    ["Budget Range", `₹${budget_range}`],
                    ["Reference ID", `#${data.id.toString().slice(0, 8).toUpperCase()}`],
                  ].map(([label, value]) => `
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;">
                    <tr>
                      <td style="font-size:11px;color:rgba(255,255,255,0.28);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;width:40%;">${label}</td>
                      <td style="font-size:13px;color:white;font-weight:600;">${value}</td>
                    </tr>
                  </table>`).join("")}
                </td>
              </tr>
            </table>

            <!-- WHAT'S NEXT -->
            <p style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.25);margin:0 0 14px;">
              What Happens Next
            </p>
            ${[
              ["Review", "Our team reviews your project requirements in detail"],
              ["Connect", "We reach out within 24 hours to discuss your goals"],
              ["Propose", "We send you a tailored proposal and timeline"],
            ].map(([step, desc], i) => `
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;">
              <tr>
                <td width="36" valign="top">
                  <div style="width:28px;height:28px;border-radius:50%;background:rgba(245,197,24,0.1);border:1px solid rgba(245,197,24,0.2);text-align:center;line-height:28px;font-size:11px;font-weight:800;color:#f5c518;">${i + 1}</div>
                </td>
                <td style="padding-left:10px;padding-top:4px;">
                  <div style="font-size:13px;font-weight:700;color:white;">${step}</div>
                  <div style="font-size:12px;color:rgba(255,255,255,0.3);margin-top:2px;">${desc}</div>
                </td>
              </tr>
            </table>`).join("")}

            <!-- CTA -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:32px;">
              <tr>
                <td align="center">
                  <a href="https://wa.me/919502008950"
                    style="display:inline-block;padding:14px 36px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.25);color:#22c55e;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;border-radius:6px;margin-right:12px;">
                    💬 WhatsApp Us
                  </a>
                  <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://vishkaraa.com"}"
                    style="display:inline-block;padding:14px 36px;background:#f5c518;color:#020408;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;border-radius:6px;">
                    Visit Website →
                  </a>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="background:rgba(2,4,8,0.8);border:1px solid rgba(245,197,24,0.07);border-top:none;border-radius:0 0 16px 16px;padding:20px 36px;text-align:center;">
            <p style="font-size:11px;color:rgba(255,255,255,0.15);margin:0 0 6px;">
              VISHKARAA Web Services · Hyderabad, India
            </p>
            <p style="font-size:11px;color:rgba(255,255,255,0.1);margin:0;">
              You received this because you submitted an inquiry on our website.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
      });
      console.log("Customer auto-reply email sent successfully.");
    } catch (customerEmailError) {
      console.warn("Customer email auto-reply failed (non-critical):", customerEmailError);
    }

    return NextResponse.json({
      message: "Inquiry submitted successfully!",
      id: data.id
    }, { status: 201 });

  } catch (err: any) {
    console.error("🚨 API ROUTE CRASH:", err);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: err.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}
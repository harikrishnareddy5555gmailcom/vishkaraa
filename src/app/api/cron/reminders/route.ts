import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");

export async function GET(req: Request) {
  try {
    const now = new Date().toISOString();

    // 1. Fetch pending reminders where reminder_at <= now and reminder_sent = false
    const { data: pendingCallbacks, error } = await supabaseAdmin
      .from("lead_callbacks")
      .select("*")
      .lte("reminder_at", now)
      .eq("reminder_sent", false);

    if (error) {
      console.error("Database query error in reminders cron:", error);
      return NextResponse.json({ error: "Failed to fetch reminders" }, { status: 500 });
    }

    if (!pendingCallbacks || pendingCallbacks.length === 0) {
      return NextResponse.json({ message: "No pending reminders to process" });
    }

    const adminEmail = process.env.ADMIN_EMAIL || "vishkaraaweb@gmail.com";
    let sentCount = 0;

    // 2. Loop through and send email reminders
    for (const callback of pendingCallbacks) {
      try {
        const scheduledTime = new Date(callback.reminder_at).toLocaleString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        await resend.emails.send({
          from: "Vishkaraa Reminders <onboarding@resend.dev>",
          to: adminEmail,
          subject: `⏰ Callback Reminder: ${callback.phone}`,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
            </head>
            <body style="margin:0;padding:0;background:#020408;font-family:'Helvetica Neue',Arial,sans-serif;color:white;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#020408;padding:40px 20px;">
                <tr>
                  <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border:1px solid rgba(245,197,24,0.15);border-radius:16px;background:linear-gradient(145deg,#0d1117,#10161f);overflow:hidden;">
                      <!-- Header -->
                      <tr>
                        <td style="padding:32px;text-align:center;border-bottom:2px solid #f5c518;background:rgba(245,197,24,0.02);">
                          <div style="font-size:28px;font-weight:900;color:white;letter-spacing:0.05em;">VISH<span style="color:#f5c518;">KARAA</span></div>
                          <div style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#f5c518;margin-top:6px;">⏰ Lead Callback Reminder</div>
                        </td>
                      </tr>
                      <!-- Content -->
                      <tr>
                        <td style="padding:36px;color:#cbd5e1;line-height:1.6;">
                          <p style="font-size:16px;margin-top:0;">Hello Admin,</p>
                          <p style="font-size:14px;">This is a scheduled reminder to call back a guest visitor who requested custom requirements guidance.</p>
                          
                          <!-- Contact Box -->
                          <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:20px;margin:24px 0;">
                            <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;color:#cbd5e1;">
                              <tr>
                                <td width="120" style="color:rgba(255,255,255,0.4);font-weight:bold;">Phone Number:</td>
                                <td style="color:#f5c518;font-weight:bold;font-size:16px;">${callback.phone}</td>
                              </tr>
                              ${callback.email ? `
                              <tr>
                                <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Email Address:</td>
                                <td>${callback.email}</td>
                              </tr>` : ""}
                              ${callback.page_url ? `
                              <tr>
                                <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Requested Page:</td>
                                <td><a href="${callback.page_url}" style="color:#60a5fa;text-decoration:none;">${new URL(callback.page_url).pathname || callback.page_url}</a></td>
                              </tr>` : ""}
                              <tr>
                                <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Scheduled For:</td>
                                <td>${scheduledTime}</td>
                              </tr>
                            </table>
                          </div>

                          <!-- Notes Box -->
                          <div style="margin:24px 0;">
                            <h4 style="color:white;margin:0 0 8px 0;font-size:14px;">Admin Conversation Notes:</h4>
                            <div style="background:rgba(245,197,24,0.05);border-left:3px solid #f5c518;padding:12px 16px;border-radius:0 8px 8px 0;font-style:italic;font-size:13px;color:#e2e8f0;white-space:pre-wrap;">${callback.admin_notes || "No notes logged yet."}</div>
                          </div>

                          <div style="text-align:center;margin-top:32px;">
                            <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/admin" style="display:inline-block;background:#f5c518;color:#020408;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:bold;font-size:14px;letter-spacing:0.05em;text-transform:uppercase;">Open Admin ERP</a>
                          </div>
                        </td>
                      </tr>
                      <!-- Footer -->
                      <tr>
                        <td style="padding:20px;text-align:center;background:rgba(0,0,0,0.2);border-top:1px solid rgba(255,255,255,0.04);font-size:11px;color:rgba(255,255,255,0.25);">
                          Vishkaraa Agency Platform &copy; 2026. All rights reserved.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
          `,
        });

        // 3. Mark reminder_sent = true
        await supabaseAdmin
          .from("lead_callbacks")
          .update({ reminder_sent: true })
          .eq("id", callback.id);

        sentCount++;
      } catch (emailErr) {
        console.error(`Failed to send email for callback ID ${callback.id}:`, emailErr);
      }
    }

    return NextResponse.json({ success: true, processed: pendingCallbacks.length, sent: sentCount });
  } catch (error: any) {
    console.error("Reminders Cron API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      phone, 
      email, 
      page_url, 
      reminder_at, 
      admin_notes, 
      status, 
      recipientType = "admin", // "admin" | "customer" | "both"
      customSubject,
      customMessage,
      presetTemplate = "custom"
    } = body;

    if (!phone && !email) {
      return NextResponse.json({ error: "Phone number or email required" }, { status: 400 });
    }

    const adminEmail = process.env.ADMIN_EMAIL || "vishkaraaweb@gmail.com";
    const scheduledTime = reminder_at 
      ? new Date(reminder_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
      : "Not Scheduled";

    let pagePath = page_url || "—";
    try {
      if (page_url) pagePath = new URL(page_url).pathname;
    } catch {}

    const recipients: string[] = [];
    if ((recipientType === "admin" || recipientType === "both") && adminEmail) {
      recipients.push(adminEmail);
    }
    if ((recipientType === "customer" || recipientType === "both") && email) {
      recipients.push(email);
    }

    if (recipients.length === 0) {
      return NextResponse.json({ error: "No valid recipient email available. Make sure customer email or admin email is set." }, { status: 400 });
    }

    // Determine subject
    let emailSubject = customSubject || `📞 Vishkaraa Callback Follow-Up: ${phone}`;
    if (!customSubject && recipientType === "admin") {
      emailSubject = `⏰ Callback Notification: ${phone} (${status || "pending"})`;
    }

    // Build email HTML body based on recipient and custom message
    const formattedNotes = customMessage || admin_notes || "No additional notes provided.";
    
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
      </head>
      <body style="margin:0;padding:0;background:#020408;font-family:'Helvetica Neue',Arial,sans-serif;color:white;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#020408;padding:30px 15px;">
          <tr>
            <td align="center">
              <table width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;border:1px solid rgba(245,197,24,0.2);border-radius:16px;background:#0d1117;overflow:hidden;box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                <!-- Header -->
                <tr>
                  <td style="padding:28px 32px;text-align:center;border-bottom:2px solid #f5c518;background:linear-gradient(180deg, rgba(245,197,24,0.06) 0%, rgba(13,17,23,0) 100%);">
                    <div style="font-size:26px;font-weight:900;color:white;letter-spacing:1px;">VISH<span style="color:#f5c518;">KARAA</span></div>
                    <div style="font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#f5c518;margin-top:6px;">
                      ${presetTemplate === 'call_scheduled' ? '⏰ Consultation Scheduled' : '📞 Lead Consultation & Callback'}
                    </div>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding:32px;color:#cbd5e1;line-height:1.6;font-size:14px;">
                    <div style="font-size:16px;font-weight:700;color:white;margin-bottom:12px;">
                      Hello ${recipientType === 'customer' ? 'Valued Client' : 'Team Vishkaraa'},
                    </div>
                    
                    <p style="margin:0 0 20px 0;color:#94a3b8;font-size:14px;">
                      ${recipientType === 'customer' 
                        ? 'Thank you for connecting with Vishkaraa! Below are the details regarding your callback request and scheduled consultation.' 
                        : 'Here is an update regarding a customer callback request.'}
                    </p>

                    <!-- Message Card -->
                    <div style="background:rgba(245,197,24,0.04);border-left:4px solid #f5c518;border-radius:0 10px 10px 0;padding:16px 20px;margin-bottom:24px;">
                      <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#f5c518;letter-spacing:0.1em;margin-bottom:8px;">
                        Message & Follow-up Details:
                      </div>
                      <div style="color:#f8fafc;font-size:14px;white-space:pre-wrap;line-height:1.6;">${formattedNotes}</div>
                    </div>

                    <!-- Lead Info Table -->
                    <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:24px;">
                      <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;color:#cbd5e1;">
                        <tr>
                          <td width="130" style="color:rgba(255,255,255,0.4);font-weight:bold;">Phone Contact:</td>
                          <td style="color:#f5c518;font-weight:bold;font-size:15px;">${phone || "—"}</td>
                        </tr>
                        ${email ? `
                        <tr>
                          <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Email Address:</td>
                          <td>${email}</td>
                        </tr>` : ""}
                        <tr>
                          <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Status:</td>
                          <td style="color:#60a5fa;font-weight:bold;text-transform:uppercase;">${status || "pending"}</td>
                        </tr>
                        <tr>
                          <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Scheduled Time:</td>
                          <td style="color:#c084fc;font-weight:600;">${scheduledTime}</td>
                        </tr>
                        ${pagePath !== "—" ? `
                        <tr>
                          <td style="color:rgba(255,255,255,0.4);font-weight:bold;">Context Page:</td>
                          <td><span style="color:#38bdf8;">${pagePath}</span></td>
                        </tr>` : ""}
                      </table>
                    </div>

                    <!-- Call To Action -->
                    <div style="text-align:center;margin-top:28px;">
                      <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://vishkaraa.com"}" 
                         style="display:inline-block;padding:14px 28px;background:#f5c518;color:#020408;font-weight:900;text-decoration:none;border-radius:8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;box-shadow:0 4px 14px rgba(245,197,24,0.3);">
                        Visit Vishkaraa Website
                      </a>
                    </div>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="padding:20px;text-align:center;background:rgba(0,0,0,0.3);border-top:1px solid rgba(255,255,255,0.05);font-size:11px;color:rgba(255,255,255,0.3);">
                    Vishkaraa Digital Agency &copy; 2026. All rights reserved.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const sendResults = [];
    for (const toEmail of recipients) {
      const result = await resend.emails.send({
        from: "Vishkaraa Concierge <onboarding@resend.dev>",
        to: toEmail,
        subject: emailSubject,
        html: emailHtml,
      });
      sendResults.push(result);
    }

    return NextResponse.json({ success: true, count: recipients.length, results: sendResults });
  } catch (err: any) {
    console.error("Email send error:", err);
    return NextResponse.json({ error: err.message || "Failed to send email" }, { status: 500 });
  }
}


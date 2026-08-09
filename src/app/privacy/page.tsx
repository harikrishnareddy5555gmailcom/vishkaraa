"use client";
import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <div style={{ background: "#020408", minHeight: "100vh", fontFamily: "Outfit, sans-serif", color: "white", padding: "80px 24px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <Link href="/" style={{ color: "#f5c518", textDecoration: "none", fontSize: 13, fontWeight: 700, display: "inline-block", marginBottom: 32 }}>
          ← Back to Home
        </Link>
        <h1 style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "clamp(48px, 6vw, 68px)", color: "white", letterSpacing: "0.04em", marginBottom: 12, lineHeight: 1 }}>
          PRIVACY <span style={{ color: "#f5c518" }}>POLICY</span>
        </h1>
        <p style={{ color: "rgba(255,255,255,0.48)", fontSize: 13, marginBottom: 40 }}>Last updated: August 9, 2026</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 32, fontSize: 15, lineHeight: 1.8, color: "rgba(255,255,255,0.7)" }}>
          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us, such as when you submit a project inquiry, request a pricing estimation, register an account, or send messages in the project dashboard. This information may include your name, email address, phone number, business details, and description of your project scope.
            </p>
          </section>

          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>2. How We Use Your Information</h2>
            <p>
              We use the collected information to estimate project costs, manage client project milestones, provide updates, process payments, respond to contact inquiries, and send push or system notifications regarding active projects.
            </p>
          </section>

          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>3. Security & Data Protection</h2>
            <p>
              We prioritize the security of your data. We use industry-standard encryption, SSL protocols, and secure database connections provided by Supabase. However, please note that no method of transmission over the internet is 100% secure.
            </p>
          </section>

          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>4. Developer Account Compliance</h2>
            <p>
              This policy is provided to comply with Google Play Console and Apple App Store guidelines regarding user data collection and user permissions. We do not sell or share your personal data with third-party advertising companies.
            </p>
          </section>

          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>5. Account and Data Deletion</h2>
            <p>
              Under Google Play Console and Apple App Store developer regulations, users have the right to request deletion of their account and personal details. If you wish to delete your account or erase any of your collected personal details from our databases, please contact us at <a href="mailto:vishkaraaweb@gmail.com" style={{ color: "#f5c518", textDecoration: "none" }}>vishkaraaweb@gmail.com</a>. We will process your request and permanently delete your data within 48 hours.
            </p>
          </section>

          <section>
            <h2 style={{ color: "white", fontSize: 20, fontWeight: 600, marginBottom: 12 }}>6. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, you can reach out to us at <a href="mailto:vishkaraaweb@gmail.com" style={{ color: "#f5c518", textDecoration: "none" }}>vishkaraaweb@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

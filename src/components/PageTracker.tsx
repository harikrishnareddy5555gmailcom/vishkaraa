"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function Tracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const recordView = async () => {
      try {
        const fullPath = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

        // 1. Get session details if logged in
        const { data: { session } } = await supabase.auth.getSession();
        
        const headers: HeadersInit = {
          "Content-Type": "application/json",
        };

        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }

        // 2. Fire-and-forget page view tracking POST request
        await fetch("/api/track", {
          method: "POST",
          headers,
          body: JSON.stringify({
            page_path: fullPath,
            referrer: document.referrer || "",
          }),
        });
      } catch (err) {
        // Silent error to avoid breaking the guest user experience
        console.warn("Tracking failed silently:", err);
      }
    };

    recordView();
  }, [pathname, searchParams]);

  return null;
}

export default function PageTracker() {
  return (
    <Suspense fallback={null}>
      <Tracker />
    </Suspense>
  );
}

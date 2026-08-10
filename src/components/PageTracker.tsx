"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Client-side in-memory tracking debounce to prevent double-renders or quick-navigation logging
const lastTracked = {
  path: "",
  time: 0
};

function Tracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const recordView = async () => {
      try {
        const fullPath = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

        const now = Date.now();
        if (lastTracked.path === fullPath && (now - lastTracked.time) < 15000) {
          return; // Skip duplicate tracking within 15 seconds
        }
        lastTracked.path = fullPath;
        lastTracked.time = now;

        // 1. Get session details if logged in
        const { data: { session } } = await supabase.auth.getSession();
        
        // 2. Fetch client IP address
        const ipRes = await fetch("https://api.ipify.org?format=json").catch(() => null);
        const ipData = ipRes ? await ipRes.json().catch(() => null) : null;
        const ip = ipData?.ip || "127.0.0.1";

        // 3. Log page view directly to Supabase
        await supabase.from("page_views").insert({
          user_id: session?.user?.id || null,
          email: session?.user?.email || null,
          page_path: fullPath,
          referrer: document.referrer || null,
          user_agent: navigator.userAgent,
          ip_address: ip,
        });
      } catch (err) {
        // Silent error to avoid breaking the guest user experience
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

import { supabase } from "@/lib/supabase";
import BlogDetailClient from "./BlogDetailClient";

export async function generateStaticParams() {
  const { data } = await supabase.from("blogs").select("slug");
  if (!data || data.length === 0) {
    // Return a fallback slug so the static compiler has at least one path to generate
    return [{ slug: "welcome-post" }];
  }
  return data.map((b) => ({
    slug: b.slug,
  }));
}

// Disable runtime dynamic fallback generation (required for static HTML exports)
export const dynamicParams = false;

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BlogDetailClient slug={slug} />;
}
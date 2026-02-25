"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function BlogDetail() {
  const params = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBlog(); }, []);

  const fetchBlog = async () => {
    const raw = Array.isArray(params.slug) ? params.slug[0] : params.slug;
    const slug = decodeURIComponent(raw ?? "");
    const { data, error } = await supabase
      .from("blogs").select("*")
      .eq("slug", slug).maybeSingle();
    if (error) { console.error(error); }
    setBlog(data);
    setLoading(false);
  };

  // Estimate reading time
  const readTime = blog ? Math.max(1, Math.ceil(blog.content?.split(' ').length / 200)) : 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .detail-root {
          font-family: 'Outfit', sans-serif;
          min-height: 100vh;
          background: #020408;
          color: white;
        }

        .display { font-family: 'Bebas Neue', sans-serif; }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.018) 1px, transparent 1px);
          background-size: 70px 70px;
        }

        .orb {
          position: absolute; border-radius: 50%;
          filter: blur(100px); pointer-events: none;
        }

        /* HEADER AREA */
        .article-hero {
          position: relative;
          padding: 100px 24px 60px;
          max-width: 800px; margin: 0 auto;
          overflow: hidden;
        }

        .back-link {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.15em; text-transform: uppercase;
          color: rgba(255,255,255,0.3); text-decoration: none;
          transition: color 0.2s; margin-bottom: 36px;
          border: 1px solid rgba(255,255,255,0.08);
          padding: 7px 14px; border-radius: 4px;
        }
        .back-link:hover { color: #f5c518; border-color: rgba(245,197,24,0.25); }

        .article-tag {
          display: inline-block;
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: #f5c518; padding: 5px 14px;
          border: 1px solid rgba(245,197,24,0.3);
          border-radius: 2px; margin-bottom: 24px;
        }

        .article-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(44px, 8vw, 80px);
          line-height: 0.92; color: white;
          letter-spacing: -0.02em; margin-bottom: 24px;
        }

        .article-meta {
          display: flex; align-items: center; gap: 16px;
          flex-wrap: wrap; margin-bottom: 0;
        }

        .meta-item {
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; color: rgba(255,255,255,0.25);
          font-weight: 600;
        }

        .meta-dot { width: 3px; height: 3px; border-radius: 50%; background: rgba(255,255,255,0.15); }

        /* DIVIDER */
        .article-divider {
          max-width: 800px; margin: 0 auto;
          padding: 0 24px;
          display: flex; align-items: center; gap: 16px;
          margin-bottom: 48px;
        }
        .divider-line { flex: 1; height: 1px; background: linear-gradient(90deg, rgba(245,197,24,0.2), transparent); }
        .divider-diamond { color: #f5c518; font-size: 8px; }

        /* CONTENT */
        .article-body {
          max-width: 800px; margin: 0 auto;
          padding: 0 24px 100px;
        }

        .content-wrap {
          background: linear-gradient(145deg, rgba(13,17,23,0.6), rgba(10,14,20,0.7));
          border: 1px solid rgba(245,197,24,0.07);
          border-radius: 20px;
          padding: clamp(32px, 5vw, 56px);
          position: relative;
          overflow: hidden;
        }
        .content-wrap::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #f5c518, transparent);
        }

        .article-content {
          font-family: 'Lora', serif;
          font-size: 17px; line-height: 1.85;
          color: rgba(255,255,255,0.65);
          white-space: pre-line;
        }

        /* BOTTOM NAV */
        .bottom-nav {
          max-width: 800px; margin: 0 auto;
          padding: 0 24px 80px;
          display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: 12px;
        }

        .btn-back {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: rgba(255,255,255,0.4); text-decoration: none;
          padding: 12px 20px; border-radius: 6px;
          border: 1px solid rgba(255,255,255,0.08);
          transition: all 0.2s;
        }
        .btn-back:hover { color: white; border-color: rgba(255,255,255,0.2); }

        .btn-home {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: #020408; text-decoration: none;
          padding: 12px 24px; border-radius: 6px;
          background: #f5c518;
          transition: all 0.3s;
        }
        .btn-home:hover { box-shadow: 0 10px 28px rgba(245,197,24,0.35); transform: translateY(-1px); }

        /* LOADING */
        .loading-screen {
          min-height: 100vh; display: flex;
          align-items: center; justify-content: center;
          flex-direction: column; gap: 16px;
          background: #020408;
        }
        .spinner {
          width: 36px; height: 36px;
          border: 2px solid rgba(245,197,24,0.1);
          border-top-color: #f5c518;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* 404 */
        .not-found {
          min-height: 80vh; display: flex;
          align-items: center; justify-content: center;
          flex-direction: column; gap: 16px; text-align: center;
          padding: 40px;
        }
        .nf-code { font-family: 'Bebas Neue', sans-serif; font-size: 100px; color: rgba(245,197,24,0.15); line-height: 1; }
        .nf-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: white; }
        .nf-sub { font-size: 14px; color: rgba(255,255,255,0.25); }
      `}</style>

      {loading ? (
        <div className="loading-screen">
          <div className="spinner" />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Loading article...</span>
        </div>
      ) : !blog ? (
        <div className="detail-root">
          <Navbar />
          <div className="not-found">
            <div className="nf-code">404</div>
            <div className="nf-title">Article Not Found</div>
            <div className="nf-sub">This article may have been removed or the link is incorrect.</div>
            <Link href="/blog" className="btn-home" style={{ marginTop: 8 }}>← Back to Blog</Link>
          </div>
        </div>
      ) : (
        <div className="detail-root grid-bg">
          <Navbar />

          {/* Orbs */}
          <div className="orb" style={{ width: 500, height: 500, background: '#f5c518', opacity: 0.04, top: '-10%', right: '-10%' }} />
          <div className="orb" style={{ width: 300, height: 300, background: '#3b82f6', opacity: 0.05, bottom: '20%', left: '-5%' }} />

          {/* ARTICLE HERO */}
          <div className="article-hero">
            <Link href="/blog" className="back-link">← Back to Articles</Link>
            <div className="article-tag">Article</div>
            <h1 className="article-title">{blog.title}</h1>
            <div className="article-meta">
              <span className="meta-item">
                📅 {new Date(blog.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="meta-dot" />
              <span className="meta-item">⏱ {readTime} min read</span>
              {blog.excerpt && (
                <>
                  <span className="meta-dot" />
                  <span className="meta-item" style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.2)' }}>{blog.excerpt}</span>
                </>
              )}
            </div>
          </div>

          {/* DIVIDER */}
          <div className="article-divider">
            <div className="divider-line" />
            <span className="divider-diamond">◆</span>
            <div className="divider-line" style={{ background: 'linear-gradient(90deg, transparent, rgba(245,197,24,0.2))' }} />
          </div>

          {/* CONTENT */}
          <div className="article-body">
            <div className="content-wrap">
              <div className="article-content">{blog.content}</div>
            </div>
          </div>

          {/* BOTTOM NAV */}
          <div className="bottom-nav">
            <Link href="/blog" className="btn-back">← All Articles</Link>
            <Link href="/#contact" className="btn-home">Start Your Project →</Link>
          </div>
        </div>
      )}
    </>
  );
}
"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function BlogPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBlogs(); }, []);

  const fetchBlogs = async () => {
    const { data } = await supabase
      .from("blogs").select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    setBlogs(data || []);
    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .blog-root {
          font-family: 'Outfit', sans-serif;
          min-height: 100vh;
          background: #020408;
          color: white;
        }

        .display { font-family: 'Bebas Neue', sans-serif; }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.02) 1px, transparent 1px);
          background-size: 70px 70px;
        }

        .orb {
          position: absolute; border-radius: 50%;
          filter: blur(100px); pointer-events: none;
        }

        /* HERO */
        .blog-hero {
          position: relative;
          padding: 120px 24px 80px;
          text-align: center;
          overflow: hidden;
        }

        .section-tag {
          display: inline-block;
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: #f5c518; padding: 5px 14px;
          border: 1px solid rgba(245,197,24,0.3);
          border-radius: 2px; margin-bottom: 20px;
        }

        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(52px, 10vw, 110px);
          line-height: 0.9; color: white;
          letter-spacing: -0.02em;
        }
        .hero-title span { color: #f5c518; }

        .hero-sub {
          font-size: 15px; color: rgba(255,255,255,0.3);
          max-width: 460px; margin: 20px auto 0;
          line-height: 1.7; font-weight: 300;
        }

        /* TICKER */
        .ticker { overflow: hidden; background: #f5c518; padding: 10px 0; }
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .ticker-inner { animation: ticker 20s linear infinite; display: flex; width: max-content; }
        .tick-item {
          display: inline-flex; align-items: center; gap: 20px;
          padding: 0 28px; font-size: 10px; font-weight: 800;
          letter-spacing: 0.18em; color: #020408; text-transform: uppercase;
          white-space: nowrap;
        }

        /* BLOG GRID */
        .blog-container { max-width: 1100px; margin: 0 auto; padding: 60px 24px 100px; }

        .blog-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .blog-card {
          position: relative;
          background: linear-gradient(145deg, rgba(13,17,23,0.9), rgba(10,14,20,0.95));
          border: 1px solid rgba(245,197,24,0.08);
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.4s ease;
          display: flex; flex-direction: column;
        }
        .blog-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #f5c518, transparent);
          transform: scaleX(0); transform-origin: left;
          transition: transform 0.4s ease;
        }
        .blog-card:hover {
          border-color: rgba(245,197,24,0.25);
          transform: translateY(-8px);
          box-shadow: 0 28px 56px rgba(0,0,0,0.5), 0 0 40px rgba(245,197,24,0.06);
        }
        .blog-card:hover::before { transform: scaleX(1); }

        .card-body { padding: 28px; flex: 1; display: flex; flex-direction: column; }

        .card-num {
          font-size: 9px; font-weight: 800; letter-spacing: 0.22em;
          color: rgba(245,197,24,0.35); margin-bottom: 16px;
          text-transform: uppercase;
        }

        .card-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px; color: white; line-height: 1.1;
          letter-spacing: -0.01em; margin-bottom: 12px;
          transition: color 0.2s;
        }
        .blog-card:hover .card-title { color: #f5c518; }

        .card-excerpt {
          font-size: 13px; color: rgba(255,255,255,0.35);
          line-height: 1.7; flex: 1; margin-bottom: 24px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-footer {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }

        .card-date { font-size: 11px; color: rgba(255,255,255,0.2); font-weight: 600; }

        .read-more {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 800;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: #f5c518; text-decoration: none;
          transition: gap 0.2s;
        }
        .read-more:hover { gap: 10px; }

        /* EMPTY */
        .empty-state {
          text-align: center; padding: 80px 24px;
          color: rgba(255,255,255,0.2);
        }
        .empty-icon {
          width: 72px; height: 72px; border-radius: 16px;
          background: rgba(245,197,24,0.05); border: 1px solid rgba(245,197,24,0.1);
          display: flex; align-items: center; justify-content: center;
          font-size: 28px; margin: 0 auto 20px;
        }
        .empty-title { font-family: 'Bebas Neue', sans-serif; font-size: 28px; color: white; margin-bottom: 8px; }

        /* LOADING */
        .loading-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
        .skeleton {
          background: linear-gradient(145deg, rgba(13,17,23,0.9), rgba(10,14,20,0.95));
          border: 1px solid rgba(245,197,24,0.06);
          border-radius: 16px; padding: 28px; height: 220px;
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
      `}</style>

      <div className="blog-root grid-bg">
        <Navbar />

        {/* HERO */}
        <div className="blog-hero">
          <div className="orb" style={{ width: 500, height: 500, background: '#f5c518', opacity: 0.05, top: '-20%', right: '-10%' }} />
          <div className="orb" style={{ width: 350, height: 350, background: '#3b82f6', opacity: 0.05, bottom: '-10%', left: '-5%' }} />
          <span className="section-tag">Knowledge Hub</span>
          <h1 className="hero-title">INSIGHTS &<br /><span>ARTICLES</span></h1>
          <p className="hero-sub">Expert perspectives on web development, business systems, and digital growth.</p>
        </div>

        {/* TICKER */}
        <div className="ticker">
          <div className="ticker-inner">
            {[0, 1].map(i => (
              <span key={i} style={{ display: 'flex' }}>
                {['Web Development', 'Business Systems', 'Digital Growth', 'Tech Insights', 'Case Studies', 'Best Practices'].map(t => (
                  <span key={`${i}-${t}`} className="tick-item">{t} <span style={{ fontSize: 5, opacity: 0.5 }}>◆</span></span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* CONTENT */}
        <div className="blog-container">
          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3].map(n => <div key={n} className="skeleton" />)}
            </div>
          ) : blogs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <div className="empty-title">No Articles Yet</div>
              <p style={{ fontSize: 14 }}>Check back soon for insights and articles.</p>
            </div>
          ) : (
            <div className="blog-grid">
              {blogs.map((blog, idx) => (
                <div key={blog.id} className="blog-card">
                  <div className="card-body">
                    <div className="card-num">{String(idx + 1).padStart(2, '0')}</div>
                    <div className="card-title">{blog.title}</div>
                    <div className="card-excerpt">{blog.excerpt || blog.content?.slice(0, 120)}</div>
                    <div className="card-footer">
                      <span className="card-date">
                        {new Date(blog.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <Link href={`/blog/${blog.slug}`} className="read-more">
                        Read More →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
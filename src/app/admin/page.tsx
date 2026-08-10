"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";
import Link from "next/link";
import AiEstimatorChat from "@/components/AiEstimatorChat";

// ─── Constants ───────────────────────────────────────────────────────────────
type ProjectStage = {
  value: string;
  label: string;
  color: string;
  icon: string;
};

const PROJECT_STAGES: ProjectStage[] = [
  { value: "planning", label: "Planning", color: "#f5c518", icon: "📝" },
  { value: "design", label: "Design", color: "#a855f7", icon: "🎨" },
  { value: "development", label: "Development", color: "#06b6d4", icon: "💻" },
  { value: "review", label: "Review", color: "#f97316", icon: "👁" },
  { value: "completed", label: "Completed", color: "#10b981", icon: "✅" },
  { value: "on_hold", label: "On Hold", color: "#6b7280", icon: "⏸" }
];

const PROJECT_STATUS_OPTIONS = [
  { value: "planning",    label: "Planning",    color: "#f5c518" },
  { value: "active",      label: "Active",      color: "#3b82f6" },
  { value: "review",      label: "Review",      color: "#f97316" },
  { value: "completed",   label: "Completed",   color: "#10b981" },
  { value: "on_hold",     label: "On Hold",     color: "#6b7280" },
];

// ─── Activity Logger ──────────────────────────────────────────────────────────

async function logActivity(userId: string, action: string, details: object) {
  await supabase.from("activity_logs").insert({
    user_id: userId,
    action,
    details,
    created_at: new Date().toISOString(),
  });
}

// ─── Browser Parser Helper ───────────────────────────────────────────────────

function parseBrowser(userAgent: string): string {
  const ua = userAgent || "";
  if (ua.includes("PostmanRuntime") || ua.includes("Postman")) return "Postman 🚀";
  if (ua.includes("SamsungBrowser")) return "Samsung Browser 📱";
  if (ua.includes("UCBrowser")) return "UC Browser 🛜";
  if (ua.includes("Vivaldi")) return "Vivaldi 🍦";
  if (ua.includes("YaBrowser")) return "Yandex 🇷🇺";
  if (ua.includes("DuckDuckGo")) return "DuckDuckGo 🦆";
  if (ua.includes("FxiOS") || ua.includes("Firefox")) return "Firefox 🦊";
  if (ua.includes("OPR/") || ua.includes("Opera") || ua.includes("OPiOS")) return "Opera ⭕";
  if (ua.includes("Edg/") || ua.includes("Edge") || ua.includes("EdgA") || ua.includes("EdgiOS")) return "Edge 🌀";
  if (ua.includes("CriOS") || ua.includes("Chrome")) return "Chrome 🌐";
  if (ua.includes("MSIE") || ua.includes("Trident")) return "Internet Explorer 🏛️";
  if (ua.includes("Safari")) return "Safari 🧭";
  
  // Fallback to name extraction
  const match = ua.match(/(chrome|safari|firefox|msie|trident|opera|edge|iphone|ipad|android)/i);
  if (match) {
    return match[0].charAt(0).toUpperCase() + match[0].slice(1) + " 🌐";
  }
  return "Unknown Browser 🌐";
}

// ─── Native Web Audio Chime Synthesizer ──────────────────────────────────────

function playChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const now = ctx.currentTime;
    
    // Tone 1: C5 Note
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.4);

    // Tone 2: E5 Note
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(659.25, now + 0.15);
    gain2.gain.setValueAtTime(0.08, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (e) {
    // Silently bypass browser audio restriction blockages
  }
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const router = useRouter();

  // Core state
  const [loading, setLoading]   = useState(true);
  const [profile, setProfile]   = useState<any>(null);
  const [users, setUsers]       = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [plans, setPlans]       = useState<any[]>([]);
  const [blogs, setBlogs]       = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [featureChanges, setFeatureChanges] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [projectMessages, setProjectMessages] = useState<any[]>([]);
  
  // Tracking & Callback states
  const [pageViews, setPageViews] = useState<any[]>([]);
  const [leadCallbacks, setLeadCallbacks] = useState<any[]>([]);
  const [pageViewSearch, setPageViewSearch] = useState("");
  const [visitorLogsMode, setVisitorLogsMode] = useState<"unique" | "all">("unique");
  const [callbackSearch, setCallbackSearch] = useState("");
  const [callbackModal, setCallbackModal] = useState<{ open: boolean; callback: any }>({ open: false, callback: null });
  const [callbackNotes, setCallbackNotes] = useState("");
  const [callbackStatus, setCallbackStatus] = useState("pending");
  const [callbackReminder, setCallbackReminder] = useState("");
  const [callbackSaving, setCallbackSaving] = useState(false);

  // UI state
  const [activeTab, setActiveTab]       = useState("overview");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [projectModalTab, setProjectModalTab] = useState("overview");
  const [showReminderDropdown, setShowReminderDropdown] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "info" | "success" | "alarm" }[]>([]);
  const chimedRemindersRef = useRef<string[]>([]);

  const showToast = useCallback((message: string, type: "info" | "success" | "alarm" = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Play synthesizer double-beep chime
    playChime();

    // Auto-remove toast after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  // Search states
  const [userSearch, setUserSearch]     = useState("");
  const [inquirySearch, setInquirySearch] = useState("");
  const [planSearch, setPlanSearch]     = useState("");
  const [blogSearch, setBlogSearch]     = useState("");

  // Modals
  const [statusModal, setStatusModal]   = useState<{ open: boolean; inquiry: any }>({ open: false, inquiry: null });
  const [selectedStatus, setSelectedStatus] = useState("");
  const [roleModal, setRoleModal]       = useState<{ open: boolean; user: any }>({ open: false, user: null });
  const [selectedRole, setSelectedRole] = useState("");

  // Form states
  const [newBlog, setNewBlog]   = useState({ title: "", slug: "", excerpt: "", content: "", published: true });
  const [newPlan, setNewPlan]   = useState({ name: "", price: "", features: "", description: "", badge: "" });
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [estConfig, setEstConfig] = useState<any>({
    landing_price: 15000,
    web_app_price: 50000,
    mobile_app_price: 80000,
    startup_multiplier: 1.0,
    growing_multiplier: 1.3,
    enterprise_multiplier: 1.8,
    auth_price: 10000,
    payment_price: 15000,
    admin_price: 20000,
    chat_price: 12000,
    offer_discount_pct: 0,
    show_range: true,
    price_locked: false,
    ai_prompt: "",
    ai_enabled_admin: true,
    ai_enabled_public: false
  });

  // Payment form
  const [paymentForm, setPaymentForm] = useState({ amount: "", payment_type: "bank_transfer", receipt_number: "", note: "" });

  // Feature change form
  const [featureForm, setFeatureForm] = useState({ name: "", cost_change: "", change_type: "add", approved_by_user: false });

  // Milestone form
  const [milestoneForm, setMilestoneForm] = useState({ title: "", due_date: "", description: "" });

  // Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalInquiries: 0, newThisWeek: 0, inProgress: 0 });

  // ─── Derived ───────────────────────────────────────────────────────────────

  // Only show new/contacted in inquiries tab
  const activeInquiries = inquiries.filter(i => ["new", "contacted"].includes(i.status));

  const filteredInquiries = activeInquiries.filter(i =>
    !inquirySearch ||
    i.name?.toLowerCase().includes(inquirySearch.toLowerCase()) ||
    i.email?.toLowerCase().includes(inquirySearch.toLowerCase()) ||
    i.business_type?.toLowerCase().includes(inquirySearch.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    !userSearch ||
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredPlans = plans.filter(p =>
    !planSearch || p.name?.toLowerCase().includes(planSearch.toLowerCase())
  );

  const filteredBlogs = blogs.filter(b =>
    !blogSearch ||
    b.title?.toLowerCase().includes(blogSearch.toLowerCase()) ||
    b.excerpt?.toLowerCase().includes(blogSearch.toLowerCase())
  );

  // Revenue helpers
  const getProjectTotalPaid = (projectId: string) =>
    payments.filter(p => p.project_id === projectId).reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const getProjectRemaining = (project: any) =>
    Math.max(0, (Number(project.total_price) || 0) - getProjectTotalPaid(project.id));

  const totalRevenue = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const revenueThisMonth = (() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    return payments.filter(p => p.created_at >= firstDay).reduce((s, p) => s + (Number(p.amount) || 0), 0);
  })();

  const pendingPayments = projects.reduce((s, p) => s + getProjectRemaining(p), 0);
  const activeProjectsCount = projects.filter(p => !p.is_completed).length;
  const completedProjectsCount = projects.filter(p => p.is_completed).length;

  // User stats helpers
  const getUserProjects = (userId: string) => projects.filter(p => p.user_id === userId);
  const getUserRevenue  = (userId: string) =>
    getUserProjects(userId).reduce((s, p) => s + getProjectTotalPaid(p.id), 0);
  const getUserPending  = (userId: string) =>
    getUserProjects(userId).reduce((s, p) => s + getProjectRemaining(p), 0);

  // ─── Data Loading ──────────────────────────────────────────────────────────

  const loadAdminData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (!profileData || !["admin", "super_admin"].includes(profileData.role)) {
      router.push("/dashboard"); return;
    }
    setProfile(profileData);

    const [
      { data: allUsers },
      { data: allInquiries },
      { data: allPlans },
      { data: allBlogs },
      { data: allProjects },
      { data: allMessages },
      { data: allPayments },
      { data: allFeatureChanges },
      { data: allMilestones },
      { data: eConfig },
      { data: allPageViews },
      { data: allCallbacks },
    ] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("pricing_plans").select("*"),
      supabase.from("blogs").select("*").order("created_at", { ascending: false }),
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("project_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("project_payments").select("*").order("created_at", { ascending: false }),
      supabase.from("project_feature_changes").select("*").order("created_at", { ascending: false }),
      supabase.from("project_milestones").select("*").order("due_date", { ascending: true }),
      supabase.from("estimator_config").select("*").eq("id", "00000000-0000-0000-0000-000000000001").maybeSingle(),
      supabase.from("page_views").select("*").order("created_at", { ascending: false }),
      supabase.from("lead_callbacks").select("*").order("created_at", { ascending: false }),
    ]);

    const thisWeek = new Date(); thisWeek.setDate(thisWeek.getDate() - 7);
    setStats({
      totalUsers:      allUsers?.length || 0,
      totalInquiries:  allInquiries?.length || 0,
      newThisWeek:     allInquiries?.filter(i => new Date(i.created_at) > thisWeek).length || 0,
      inProgress:      allInquiries?.filter(i => ["in_progress","design","development","review"].includes(i.status)).length || 0,
    });

    setUsers(allUsers || []);
    setInquiries(allInquiries || []);
    setPlans(allPlans || []);
    setBlogs(allBlogs || []);
    setProjects(allProjects || []);
    setProjectMessages(allMessages || []);
    setPayments(allPayments || []);
    setFeatureChanges(allFeatureChanges || []);
    setMilestones(allMilestones || []);
    setPageViews(allPageViews || []);
    setLeadCallbacks(allCallbacks || []);
    if (eConfig) setEstConfig(eConfig);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadAdminData();

    // Polling fallback to guarantee updates every 3 seconds even if replication is disabled
    const pollInterval = setInterval(() => {
      loadAdminData();
    }, 3000);

    // 1. Subscribe to real-time updates for page views
    const pageViewChannel = supabase
      .channel("public-page-views")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "page_views" },
        (payload) => {
          setPageViews((prev) => {
            if (prev.some((pv) => pv.id === payload.new.id)) return prev;
            return [payload.new, ...prev];
          });
        }
      )
      .subscribe();

    // 2. Subscribe to real-time updates for lead callbacks
    const callbacksChannel = supabase
      .channel("public-lead-callbacks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lead_callbacks" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            showToast(`📞 New Lead Callback Requested: ${payload.new.phone}`, "success");
            setLeadCallbacks((prev) => {
              if (prev.some((c) => c.id === payload.new.id)) return prev;
              return [payload.new, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            setLeadCallbacks((prev) =>
              prev.map((c) => (c.id === payload.new.id ? payload.new : c))
            );
          } else if (payload.eventType === "DELETE") {
            setLeadCallbacks((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // Clean up subscriptions on unmount
    return () => {
      clearInterval(pollInterval);
      supabase.removeChannel(pageViewChannel);
      supabase.removeChannel(callbacksChannel);
    };
  }, [loadAdminData]);

  // Poll for scheduled reminders that become due
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      leadCallbacks.forEach(c => {
        if (
          c.status === "pending" && 
          c.reminder_at && 
          new Date(c.reminder_at) <= now &&
          !chimedRemindersRef.current.includes(c.id)
        ) {
          chimedRemindersRef.current.push(c.id);
          showToast(`⏰ Call Reminder Due: Callback requested for ${c.phone}`, "alarm");
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 10000);
    return () => clearInterval(interval);
  }, [leadCallbacks, showToast]);

  // ─── Actions ───────────────────────────────────────────────────────────────

  // Convert inquiry to project
  const convertInquiry = async (inquiry: any) => {
    if (!confirm(`Convert "${inquiry.name}"'s inquiry to a project?`)) return;

    // Check for existing project
    const { data: existing } = await supabase
      .from("projects")
      .select("id")
      .eq("inquiry_id", inquiry.id)
      .maybeSingle();

    if (!existing) {
      // Resolve user_id by email lookup if guest submitted the inquiry
      let userId = inquiry.user_id;
      if (!userId && inquiry.email) {
        const { data: matchedProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", inquiry.email)
          .maybeSingle();
        if (matchedProfile) {
          userId = matchedProfile.id;
        }
      }

      const { error: insertError } = await supabase.from("projects").insert({
        inquiry_id:    inquiry.id,
        user_id:       userId,
        title:         inquiry.business_type || inquiry.name,
        description:   inquiry.description,
        status:        "planning",
        progress:      0,
        total_price:   0,
        is_completed:  false,
      });
      if (insertError) { alert("❌ " + insertError.message); return; }
    }

    // Mark inquiry as converted
    await supabase.from("inquiries").update({ status: "converted", converted_to_project: true }).eq("id", inquiry.id);

    await logActivity(profile.id, "convert_inquiry", { inquiry_id: inquiry.id, name: inquiry.name });
    loadAdminData();
  };

  // Legacy status update (for stage progress dots on inquiries)
  const updateStatus = async (id: string, newStatus: string) => {
    const { data: updatedInquiry, error } = await supabase
      .from("inquiries").update({ status: newStatus }).eq("id", id).select().single();
    if (error) { alert(error.message); return; }

    await logActivity(profile.id, "update_inquiry_status", { inquiry_id: id, new_status: newStatus });
    loadAdminData();
  };

  const openCallbackModal = (callback: any) => {
    setCallbackModal({ open: true, callback });
    setCallbackNotes(callback.admin_notes || "");
    setCallbackStatus(callback.status || "pending");
    setCallbackReminder(callback.reminder_at ? new Date(callback.reminder_at).toISOString().slice(0, 16) : "");
  };

  const saveCallbackLead = async () => {
    if (!callbackModal.callback) return;
    setCallbackSaving(true);
    try {
      const formattedReminder = callbackReminder ? new Date(callbackReminder).toISOString() : null;
      const shouldResetSent = formattedReminder && formattedReminder !== callbackModal.callback.reminder_at;

      const { error } = await supabase
        .from("lead_callbacks")
        .update({
          admin_notes: callbackNotes,
          status: callbackStatus,
          reminder_at: formattedReminder,
          ...(shouldResetSent ? { reminder_sent: false } : {})
        })
        .eq("id", callbackModal.callback.id);

      if (error) {
        alert("❌ Failed to update callback: " + error.message);
      } else {
        setCallbackModal({ open: false, callback: null });
        await logActivity(profile.id, "update_callback_lead", { callback_id: callbackModal.callback.id, status: callbackStatus });
        loadAdminData();
      }
    } catch (err: any) {
      alert("❌ Error: " + err.message);
    } finally {
      setCallbackSaving(false);
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Delete this inquiry permanently?")) return;
    await supabase.from("inquiries").delete().eq("id", id);
    loadAdminData();
  };

  const deleteUser = async (id: string) => {
    if (profile.role !== "super_admin") { alert("❌ Only Super Admin can delete users"); return; }
    if (id === profile.id) { alert("❌ You cannot delete yourself"); return; }
    const { data: targetUser } = await supabase.from("profiles").select("*").eq("id", id).single();
    if (!targetUser) return;
    if (targetUser.role === "super_admin") { alert("❌ Cannot delete another Super Admin"); return; }
    if (confirm(`Delete "${targetUser.name || targetUser.email}"?`)) {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      const res = await fetch("/api/admin/delete-user", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`
        },
        body: JSON.stringify({ userId: id })
      });
      const result = await res.json();
      if (!res.ok) { alert("❌ " + result.error); return; }
      alert("✅ User deleted successfully");
      loadAdminData();
    }
  };

  const changeUserRole = async () => {
    if (!roleModal.user || !selectedRole) return;
    if (roleModal.user.id === profile.id) { alert("❌ Cannot change your own role"); return; }
    if (roleModal.user.role === "super_admin") { alert("❌ Cannot change Super Admin role"); return; }
    const { error } = await supabase.from("profiles").update({ role: selectedRole }).eq("id", roleModal.user.id);
    if (!error) { setRoleModal({ open: false, user: null }); loadAdminData(); }
    else { alert("❌ " + error.message); }
  };

  const sendAdminMessage = async () => {
    if (!selectedProject) return;

    const message = prompt("Enter message to client:");
    if (!message) return;

    const { error } = await supabase
      .from("project_messages")
      .insert({
        project_id: selectedProject.id,
        sender: profile?.name || "Admin",
        sender_type: "admin",
        message,
        seen: false,
      });

    if (error) {
      alert("Error sending message: " + error.message);
      return;
    }

    loadAdminData();
  };

  const updatePlan = async (planId: string, updatedPlan: any) => {
    const { error } = await supabase.from("pricing_plans").update({
      name: updatedPlan.name, price: updatedPlan.price,
      features: updatedPlan.features, description: updatedPlan.description, badge: updatedPlan.badge,
    }).eq("id", planId);
    if (!error) { loadAdminData(); } else { alert("❌ " + error.message); }
  };

  const deletePlan = async (planId: string) => {
    if (!confirm("Delete this pricing plan?")) return;
    const { error } = await supabase.from("pricing_plans").delete().eq("id", planId);
    if (!error) { loadAdminData(); } else { alert("❌ " + error.message); }
  };

  const createPlan = async () => {
    if (!newPlan.name || !newPlan.price) { alert("Name and price required"); return; }
    const { error } = await supabase.from("pricing_plans").insert(newPlan);
    if (!error) { setNewPlan({ name: "", price: "", features: "", description: "", badge: "" }); setShowNewPlan(false); loadAdminData(); }
    else { alert("❌ " + error.message); }
  };

  // ─── Project Modal Actions ─────────────────────────────────────────────────

  const saveProjectOverview = async () => {
    if (!selectedProject) return;
    const { error } = await supabase.from("projects").update({
      title:       selectedProject.title,
      status:      selectedProject.status,
      total_price: selectedProject.total_price,
    }).eq("id", selectedProject.id);
    if (error) { alert("❌ " + error.message); return; }
    await logActivity(profile.id, "update_project", { project_id: selectedProject.id, title: selectedProject.title });
    loadAdminData();
    alert("✅ Project saved");
  };

  const addPayment = async () => {
    if (!selectedProject) return;
    const amount = Number(paymentForm.amount);
    if (!amount || amount <= 0) { alert("Enter a valid amount"); return; }

    const { error } = await supabase.from("project_payments").insert({
      project_id:     selectedProject.id,
      amount,
      payment_type:   paymentForm.payment_type,
      receipt_number: paymentForm.receipt_number,
      note:           paymentForm.note,
      created_at:     new Date().toISOString(),
    });
    if (error) { alert("❌ " + error.message); return; }

    await logActivity(profile.id, "add_payment", { project_id: selectedProject.id, amount });
    setPaymentForm({ amount: "", payment_type: "bank_transfer", receipt_number: "", note: "" });
    loadAdminData();
  };

  const addFeatureChange = async () => {
    if (!selectedProject || !featureForm.name) { alert("Feature name required"); return; }
    const cost = Number(featureForm.cost_change) || 0;

    const { error } = await supabase.from("project_feature_changes").insert({
      project_id:       selectedProject.id,
      name:             featureForm.name,
      cost_change:      featureForm.change_type === "remove" ? -Math.abs(cost) : Math.abs(cost),
      change_type:      featureForm.change_type,
      approved_by_user: featureForm.approved_by_user,
      created_at:       new Date().toISOString(),
    });
    if (error) { alert("❌ " + error.message); return; }

    // Update project total_price
    const newTotal = (Number(selectedProject.total_price) || 0) +
      (featureForm.change_type === "remove" ? -Math.abs(cost) : Math.abs(cost));
    await supabase.from("projects").update({ total_price: Math.max(0, newTotal) }).eq("id", selectedProject.id);

    await logActivity(profile.id, "add_feature_change", { project_id: selectedProject.id, name: featureForm.name, cost });
    setFeatureForm({ name: "", cost_change: "", change_type: "add", approved_by_user: false });
    loadAdminData();
    // Refresh selected project
    const { data: refreshed } = await supabase.from("projects").select("*").eq("id", selectedProject.id).single();
    if (refreshed) setSelectedProject(refreshed);
  };

  const addMilestone = async () => {
    if (!selectedProject || !milestoneForm.title) { alert("Milestone title required"); return; }
    const { error } = await supabase.from("project_milestones").insert({
      project_id:  selectedProject.id,
      title:       milestoneForm.title,
      due_date:    milestoneForm.due_date || null,
      description: milestoneForm.description,
      completed:   false,
      created_at:  new Date().toISOString(),
    });
    if (error) { alert("❌ " + error.message); return; }
    setMilestoneForm({ title: "", due_date: "", description: "" });
    loadAdminData();
  };

  const toggleMilestone = async (milestone: any) => {
    if (!selectedProject) return;

    await supabase
      .from("project_milestones")
      .update({ completed: !milestone.completed })
      .eq("id", milestone.id);

    // Reload milestones locally
    const updatedMilestones = milestones.map(m =>
      m.id === milestone.id
        ? { ...m, completed: !m.completed }
        : m
    );

    const projectMilestones = updatedMilestones.filter(
      m => m.project_id === selectedProject.id
    );

    const total = projectMilestones.length;
    const done = projectMilestones.filter(m => m.completed).length;

    const progress = total > 0
      ? Math.round((done / total) * 100)
      : 0;

    // Only update automatically if mode is AUTO
    if (selectedProject.progress_mode !== "manual") {
      await supabase
        .from("projects")
        .update({
          progress,
          progress_mode: "auto"
        })
        .eq("id", selectedProject.id);

      if (progress === 100) {
        await supabase.from("projects").update({
          status: "completed",
          is_completed: true,
          completed_at: new Date().toISOString()
        }).eq("id", selectedProject.id);
      }
    }

    loadAdminData();
  };

  const markMessagesAsSeen = async (projectId: string) => {
    await supabase.from("project_messages")
      .update({ seen: true })
      .eq("project_id", projectId)
      .eq("sender_type", "user");
  };

  const addProjectUpdate = async (inquiryId: string) => {
    const message = prompt("Enter project update message:");
    if (!message) return;
    const { data: project } = await supabase.from("projects").select("*").eq("inquiry_id", inquiryId).maybeSingle();
    if (!project) { alert("Project not started yet"); return; }
    await supabase.from("project_updates").insert({ project_id: project.id, message, created_at: new Date() });
    alert("Update added");
  };

  const completeProject = async () => {
    if (!selectedProject) return;
    if (selectedProject.is_completed) {
      if (profile.role !== "super_admin") { alert("❌ Only Super Admin can reopen projects"); return; }
      await supabase.from("projects").update({ is_completed: false, completed_at: null, status: "active" }).eq("id", selectedProject.id);
      await logActivity(profile.id, "reopen_project", { project_id: selectedProject.id });
    } else {
      if (!confirm("Mark this project as completed?")) return;
      await supabase.from("projects").update({
        is_completed: true,
        completed_at: new Date().toISOString(),
        status:       "completed",
        progress:     100,
      }).eq("id", selectedProject.id);
      await logActivity(profile.id, "complete_project", { project_id: selectedProject.id });
    }
    const { data: refreshed } = await supabase.from("projects").select("*").eq("id", selectedProject.id).single();
    if (refreshed) setSelectedProject(refreshed);
    loadAdminData();
  };

  // ─── Helpers ───────────────────────────────────────────────────────────────

  const roleBadge: Record<string, any> = {
    super_admin: { bg: "rgba(168,85,247,0.12)", color: "#c084fc", border: "rgba(168,85,247,0.3)" },
    admin:       { bg: "rgba(245,197,24,0.12)",  color: "#f5c518", border: "rgba(245,197,24,0.3)"  },
    user:        { bg: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)", border: "rgba(255,255,255,0.1)" },
  };

  const getStage = (status: string) => PROJECT_STAGES.find(s => s.value === status) || PROJECT_STAGES[0];

  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");

  const tabs = [
    { id: "overview",  label: "Overview",  icon: "📊" },
    { id: "users",     label: "Users",     icon: "👥" },
    { id: "inquiries", label: "Inquiries", icon: "📋" },
    { id: "callbacks", label: "Callbacks", icon: "📞" },
    { id: "projects",  label: "Projects",  icon: "🚀" },
    { id: "pricing",   label: "Pricing",   icon: "💰" },
    { id: "estimator", label: "Estimator", icon: "⚙️" },
    { id: "blog",      label: "Blog",      icon: "📝" },
    { id: "tracking",  label: "Page Views",icon: "👁" },
  ];

  if (loading) return <Loader />;

  // ─── Selected project derived data ────────────────────────────────────────
  const selProjectPayments  = selectedProject ? payments.filter(p => p.project_id === selectedProject.id) : [];
  const selProjectFeatures  = selectedProject ? featureChanges.filter(f => f.project_id === selectedProject.id) : [];
  const selProjectMilestones = selectedProject ? milestones.filter(m => m.project_id === selectedProject.id) : [];
  const selProjectMessages  = selectedProject ? projectMessages.filter(m => m.project_id === selectedProject.id) : [];
  const selTotalPaid        = selProjectPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const selRemaining        = selectedProject ? Math.max(0, (Number(selectedProject.total_price) || 0) - selTotalPaid) : 0;
  const isLocked            = (selectedProject?.is_completed || selectedProject?.price_locked) && profile?.role !== "super_admin";
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        @keyframes pulse {
          0% { transform: scale(0.9); opacity: 0.6; box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
          70% { transform: scale(1.1); opacity: 1; box-shadow: 0 0 0 5px rgba(34, 197, 94, 0); }
          100% { transform: scale(0.9); opacity: 0.6; box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }
        .live-indicator-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse 2s infinite;
        }

        .admin-root { font-family: 'Outfit', sans-serif; min-height: 100vh; background: #020408; color: white; }

        .grid-bg {
          background-image:
            linear-gradient(rgba(245,197,24,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,197,24,0.015) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        /* NAV */
        .top-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(2,4,8,0.92); backdrop-filter: blur(24px);
          border-bottom: 1px solid rgba(245,197,24,0.1);
          padding: 0 32px; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .nav-brand { font-family: 'Bebas Neue', sans-serif; font-size: 24px; color: white; letter-spacing: 0.06em; }
        .nav-brand span { color: #f5c518; }
        .nav-badge { font-size: 9px; font-weight: 900; letter-spacing: 0.25em; text-transform: uppercase; padding: 4px 10px; border-radius: 4px; }
        .nav-right { display: flex; align-items: center; gap: 12px; }
        .logout-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #f87171; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 8px 16px; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
        .logout-btn:hover { background: rgba(239,68,68,0.2); }

        /* LAYOUT */
        .admin-layout { display: grid; grid-template-columns: 230px 1fr; min-height: calc(100vh - 68px); }
        @media (max-width: 900px) { .admin-layout { grid-template-columns: 1fr; } .sidebar { display: none; } }

        /* SIDEBAR */
        .sidebar { background: rgba(5,8,14,0.85); border-right: 1px solid rgba(245,197,24,0.07); padding: 24px 14px; position: sticky; top: 68px; height: calc(100vh - 68px); overflow-y: auto; }
        .sidebar-section { font-size: 9px; font-weight: 900; letter-spacing: 0.25em; text-transform: uppercase; color: rgba(255,255,255,0.15); padding: 0 12px; margin-bottom: 8px; margin-top: 20px; }
        .sidebar-section:first-child { margin-top: 0; }
        .tab-btn { width: 100%; display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 10px; background: none; border: none; cursor: pointer; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.32); transition: all 0.2s; text-align: left; margin-bottom: 3px; }
        .tab-btn:hover { background: rgba(245,197,24,0.05); color: rgba(255,255,255,0.65); }
        .tab-btn.active { background: rgba(245,197,24,0.1); color: #f5c518; border: 1px solid rgba(245,197,24,0.18); }
        .tab-icon { font-size: 15px; }
        .tab-count { margin-left: auto; font-size: 10px; background: rgba(255,255,255,0.06); padding: 2px 7px; border-radius: 10px; color: rgba(255,255,255,0.25); }

        /* MOBILE TABS */
        .mobile-tabs { display: none; overflow-x: auto; gap: 8px; padding: 10px 16px; background: rgba(5,8,14,0.9); border-bottom: 1px solid rgba(245,197,24,0.07); }
        @media (max-width: 900px) { .mobile-tabs { display: flex; } }
        .mob-tab { flex-shrink: 0; padding: 7px 16px; border-radius: 20px; background: none; border: 1px solid rgba(255,255,255,0.07); color: rgba(255,255,255,0.32); font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .mob-tab.active { background: rgba(245,197,24,0.1); border-color: rgba(245,197,24,0.3); color: #f5c518; }

        /* MAIN */
        .main { padding: 36px 40px; max-width: 1120px; }
        @media (max-width: 700px) { .main { padding: 20px 16px; } }

        /* PAGE HEADER */
        .page-header { margin-bottom: 28px; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .page-title { font-family: 'Bebas Neue', sans-serif; font-size: 52px; color: white; letter-spacing: -0.02em; line-height: 1; }
        .page-title span { color: #f5c518; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.28); margin-top: 6px; }

        /* SEARCH BAR */
        .search-wrap { position: relative; margin-bottom: 20px; }
        .search-input { width: 100%; padding: 12px 16px 12px 42px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.1); border-radius: 10px; color: white; font-family: 'Outfit', sans-serif; font-size: 14px; outline: none; transition: all 0.3s; }
        .search-input:focus { border-color: rgba(245,197,24,0.35); background: rgba(245,197,24,0.02); }
        .search-input::placeholder { color: rgba(255,255,255,0.2); }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.25); font-size: 15px; pointer-events: none; }

        /* PANEL */
        .panel { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.08); border-radius: 16px; overflow: hidden; }
        .panel-head { padding: 16px 22px; border-bottom: 1px solid rgba(245,197,24,0.06); font-size: 10px; font-weight: 900; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(245,197,24,0.55); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .count-pill { font-size: 10px; font-weight: 700; background: rgba(245,197,24,0.08); border: 1px solid rgba(245,197,24,0.15); color: rgba(245,197,24,0.6); padding: 2px 10px; border-radius: 20px; }

        /* STATS */
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
        @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .stats-grid { grid-template-columns: 1fr; } }
        .stat-card { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.07); border-radius: 16px; padding: 24px 20px; position: relative; overflow: hidden; transition: all 0.3s; cursor: default; }
        .stat-card:hover { transform: translateY(-4px); border-color: rgba(245,197,24,0.18); }
        .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; }
        .stat-card.gold::before   { background: linear-gradient(90deg, #f5c518, transparent); }
        .stat-card.green::before  { background: linear-gradient(90deg, #22c55e, transparent); }
        .stat-card.blue::before   { background: linear-gradient(90deg, #3b82f6, transparent); }
        .stat-card.purple::before { background: linear-gradient(90deg, #a855f7, transparent); }
        .stat-card.teal::before   { background: linear-gradient(90deg, #06b6d4, transparent); }
        .stat-card.orange::before { background: linear-gradient(90deg, #f97316, transparent); }
        .stat-num { font-family: 'Bebas Neue', sans-serif; font-size: 42px; line-height: 1; margin-bottom: 4px; }
        .stat-card.gold .stat-num   { color: #f5c518; }
        .stat-card.green .stat-num  { color: #22c55e; }
        .stat-card.blue .stat-num   { color: #3b82f6; }
        .stat-card.purple .stat-num { color: #a855f7; }
        .stat-card.teal .stat-num   { color: #06b6d4; }
        .stat-card.orange .stat-num { color: #f97316; }
        .stat-label { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.22); }
        .stat-icon { position: absolute; right: 16px; top: 16px; font-size: 22px; opacity: 0.25; }

        /* REVENUE GRID */
        .rev-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 24px; }
        @media (max-width: 1000px) { .rev-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 600px) { .rev-grid { grid-template-columns: repeat(2, 1fr); } }

        /* USERS */
        .user-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 22px; border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.2s; gap: 12px; cursor: pointer; }
        .user-row:last-child { border-bottom: none; }
        .user-row:hover { background: rgba(245,197,24,0.028); }
        .user-avatar { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, rgba(245,197,24,0.2), rgba(245,197,24,0.05)); border: 1px solid rgba(245,197,24,0.15); display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: 20px; color: #f5c518; flex-shrink: 0; }
        .user-info { flex: 1; min-width: 0; }
        .user-name { font-weight: 700; font-size: 14px; color: white; }
        .user-email { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .user-meta { font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 3px; }
        .badge { display: inline-block; font-size: 9px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; padding: 3px 9px; border-radius: 4px; border: 1px solid; flex-shrink: 0; }
        .user-actions { display: flex; gap: 7px; flex-shrink: 0; }
        .btn-sm { font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 7px 13px; border-radius: 6px; border: 1px solid; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .btn-role { background: rgba(245,197,24,0.08); border-color: rgba(245,197,24,0.2); color: #f5c518; }
        .btn-role:hover { background: rgba(245,197,24,0.16); }
        .btn-del { background: rgba(239,68,68,0.08); border-color: rgba(239,68,68,0.2); color: #f87171; }
        .btn-del:hover { background: rgba(239,68,68,0.16); }
        .btn-del:disabled { opacity: 0.28; cursor: not-allowed; }

        /* USER SUMMARY */
        .user-summary { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; padding: 20px 22px; background: rgba(245,197,24,0.02); border-bottom: 1px solid rgba(245,197,24,0.06); }
        @media (max-width: 700px) { .user-summary { grid-template-columns: repeat(2, 1fr); } }
        .summary-card { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 14px 12px; text-align: center; }
        .summary-val { font-family: 'Bebas Neue', sans-serif; font-size: 28px; color: #f5c518; }
        .summary-lbl { font-size: 9px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-top: 3px; }

        /* INQUIRIES */
        .inq-card { padding: 22px; border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.2s; }
        .inq-card:last-child { border-bottom: none; }
        .inq-card:hover { background: rgba(245,197,24,0.018); }
        .inq-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
        .inq-name { font-weight: 700; font-size: 16px; color: white; }
        .inq-contact { font-size: 12px; color: rgba(255,255,255,0.28); margin-top: 2px; }
        .inq-budget { font-family: 'Bebas Neue', sans-serif; font-size: 22px; color: #22c55e; flex-shrink: 0; }
        .inq-desc { font-size: 13px; color: rgba(255,255,255,0.38); line-height: 1.65; margin-bottom: 14px; }
        .inq-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
        .inq-status { font-size: 9px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; padding: 4px 10px; border-radius: 20px; }
        .inq-actions { display: flex; gap: 8px; flex-wrap: wrap; }

        /* Stage progress bar */
        .stage-progress { display: flex; align-items: center; gap: 0; margin: 14px 0 10px; overflow-x: auto; padding-bottom: 4px; }
        .stage-step { display: flex; flex-direction: column; align-items: center; gap: 4px; flex-shrink: 0; }
        .stage-dot { width: 28px; height: 28px; border-radius: 50%; border: 2px solid; display: flex; align-items: center; justify-content: center; font-size: 11px; transition: all 0.3s; cursor: pointer; }
        .stage-dot:hover { transform: scale(1.15); }
        .stage-line { width: 24px; height: 2px; flex-shrink: 0; margin-bottom: 16px; }
        .stage-label { font-size: 8px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.22); text-align: center; max-width: 50px; line-height: 1.3; }

        /* Action buttons */
        .btn-action { padding: 8px 14px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; border-radius: 7px; cursor: pointer; transition: all 0.2s; border: 1px solid; }
        .btn-blue   { background: rgba(59,130,246,0.1);  border-color: rgba(59,130,246,0.25);  color: #60a5fa; }
        .btn-blue:hover   { background: rgba(59,130,246,0.2); }
        .btn-red    { background: rgba(239,68,68,0.08);  border-color: rgba(239,68,68,0.2);    color: #f87171; }
        .btn-red:hover    { background: rgba(239,68,68,0.16); }
        .btn-green  { background: rgba(34,197,94,0.1);   border-color: rgba(34,197,94,0.2);    color: #4ade80; }
        .btn-green:hover  { background: rgba(34,197,94,0.2); }
        .btn-purple { background: rgba(168,85,247,0.1);  border-color: rgba(168,85,247,0.25);  color: #c084fc; }
        .btn-purple:hover { background: rgba(168,85,247,0.2); }
        .btn-gold   { background: rgba(245,197,24,0.1);  border-color: rgba(245,197,24,0.25);  color: #f5c518; }
        .btn-gold:hover   { background: rgba(245,197,24,0.2); }
        .btn-teal   { background: rgba(6,182,212,0.1);   border-color: rgba(6,182,212,0.25);   color: #22d3ee; }
        .btn-teal:hover   { background: rgba(6,182,212,0.2); }
        .btn-gold-full { background: #f5c518; color: #020408; font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; padding: 11px; border: none; border-radius: 8px; cursor: pointer; width: 100%; transition: all 0.3s; margin-top: 8px; }
        .btn-gold-full:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(245,197,24,0.3); }
        .btn-gold-full:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }

        /* FORM */
        .f-input { width: 100%; padding: 11px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.1); border-radius: 8px; color: white; font-family: 'Outfit', sans-serif; font-size: 13px; outline: none; transition: all 0.3s; margin-bottom: 10px; }
        .f-input:focus { border-color: rgba(245,197,24,0.38); background: rgba(245,197,24,0.02); }
        .f-input::placeholder { color: rgba(255,255,255,0.2); }
        .f-input:disabled { opacity: 0.4; cursor: not-allowed; }
        .f-label { font-size: 9px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.3); display: block; margin-bottom: 6px; }
        .f-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .f-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
        @media (max-width: 600px) { .f-row, .f-row-3 { grid-template-columns: 1fr; } }
        .f-select { width: 100%; padding: 11px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.1); border-radius: 8px; color: white; font-family: 'Outfit', sans-serif; font-size: 13px; outline: none; margin-bottom: 10px; cursor: pointer; }
        .f-select option { background: #0d1117; color: white; }

        /* PRICING CARDS */
        .plans-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }
        .plan-card { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.08); border-radius: 16px; overflow: hidden; transition: all 0.3s; }
        .plan-card:hover { border-color: rgba(245,197,24,0.2); transform: translateY(-3px); }
        .plan-card-head { padding: 18px 20px 14px; border-bottom: 1px solid rgba(245,197,24,0.06); display: flex; justify-content: space-between; align-items: center; }
        .plan-name { font-family: 'Bebas Neue', sans-serif; font-size: 24px; color: #f5c518; }
        .plan-badge { font-size: 8px; font-weight: 900; letter-spacing: 0.2em; text-transform: uppercase; padding: 3px 8px; border-radius: 3px; background: rgba(245,197,24,0.1); border: 1px solid rgba(245,197,24,0.2); color: #f5c518; }
        .plan-body { padding: 18px 20px; }
        .plan-delete-btn { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); color: #f87171; font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 6px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; font-family: 'Outfit', sans-serif; }
        .plan-delete-btn:hover { background: rgba(239,68,68,0.2); }

        /* BLOG */
        .blog-card { padding: 22px; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .blog-card:last-child { border-bottom: none; }
        .blog-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; gap: 12px; }
        .blog-title { font-weight: 700; font-size: 16px; color: white; }
        .pub-dot { font-size: 9px; font-weight: 800; letter-spacing: 0.15em; }
        .blog-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }

        /* FILTER BAR */
        .filter-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
        .filter-tag { font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 20px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.3); cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .filter-tag:hover, .filter-tag.active { background: rgba(245,197,24,0.1); border-color: rgba(245,197,24,0.3); color: #f5c518; }

        /* MODALS */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(16px); z-index: 300; display: flex; align-items: flex-start; justify-content: center; padding: 24px; animation: fadein 0.2s ease; overflow-y: auto; }
        @keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
        .modal-box { background: linear-gradient(145deg, #0d1117, #0a0f18); border: 1px solid rgba(245,197,24,0.15); border-radius: 20px; padding: 36px; width: 100%; max-width: 440px; animation: slideup 0.28s ease; position: relative; margin: auto; }
        .modal-box-lg { max-width: 780px; }
        .modal-box::before { content: ''; position: absolute; top: 0; left: 12%; right: 12%; height: 1px; background: linear-gradient(90deg, transparent, rgba(245,197,24,0.4), transparent); }
        @keyframes slideup { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .modal-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: white; margin-bottom: 6px; }
        .modal-title span { color: #f5c518; }
        .modal-sub { font-size: 13px; color: rgba(255,255,255,0.28); margin-bottom: 24px; }
        .modal-actions { display: flex; gap: 10px; margin-top: 20px; }
        .btn-confirm { flex: 1; padding: 13px; background: #f5c518; color: #020408; font-family: 'Outfit', sans-serif; font-weight: 900; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; border: none; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .btn-confirm:hover { box-shadow: 0 12px 30px rgba(245,197,24,0.38); }
        .btn-cancel-modal { flex: 1; padding: 13px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.38); font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
        .btn-cancel-modal:hover { background: rgba(255,255,255,0.08); color: white; }

        /* PROJECT MODAL TABS */
        .proj-modal-tabs { display: flex; gap: 4px; margin-bottom: 24px; flex-wrap: wrap; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 4px; }
        .proj-tab { flex: 1; min-width: 80px; padding: 8px 10px; border-radius: 7px; border: none; background: none; color: rgba(255,255,255,0.3); font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; white-space: nowrap; text-align: center; }
        .proj-tab.active { background: rgba(245,197,24,0.12); color: #f5c518; border: 1px solid rgba(245,197,24,0.2); }
        .proj-tab:hover:not(.active) { background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.6); }

        /* LOCKED BANNER */
        .locked-banner { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: rgba(16,185,129,0.07); border: 1px solid rgba(16,185,129,0.2); border-radius: 10px; margin-bottom: 16px; font-size: 13px; color: #34d399; font-weight: 600; }

        /* PAYMENT HISTORY */
        .payment-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); gap: 10px; }
        .payment-row:last-child { border-bottom: none; }
        .payment-amount { font-family: 'Bebas Neue', sans-serif; font-size: 22px; color: #22c55e; }
        .payment-meta { font-size: 11px; color: rgba(255,255,255,0.28); margin-top: 2px; }

        /* TOTALS BANNER */
        .totals-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
        .total-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 14px 16px; }
        .total-box.highlight { border-color: rgba(245,197,24,0.2); background: rgba(245,197,24,0.04); }
        .total-val { font-family: 'Bebas Neue', sans-serif; font-size: 26px; }
        .total-lbl { font-size: 9px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.25); margin-top: 3px; }

        /* FEATURE HISTORY */
        .feature-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04); gap: 10px; }
        .feature-row:last-child { border-bottom: none; }
        .feature-name { font-weight: 600; font-size: 13px; color: white; }
        .feature-cost { font-family: 'Bebas Neue', sans-serif; font-size: 18px; }

        /* MILESTONE */
        .milestone-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .milestone-row:last-child { border-bottom: none; }
        .milestone-check { width: 22px; height: 22px; border-radius: 6px; border: 2px solid rgba(255,255,255,0.15); background: none; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: all 0.2s; font-size: 12px; }
        .milestone-check.done { background: rgba(16,185,129,0.15); border-color: #10b981; }
        .milestone-title { font-weight: 600; font-size: 13px; color: white; flex: 1; }
        .milestone-title.done { text-decoration: line-through; color: rgba(255,255,255,0.3); }
        .milestone-due { font-size: 11px; color: rgba(255,255,255,0.25); }

        /* CHAT */
        .msg-bubble { max-width: 80%; padding: 10px 14px; border-radius: 12px; margin-bottom: 8px; font-size: 13px; line-height: 1.5; }
        .msg-admin { background: rgba(245,197,24,0.1); border: 1px solid rgba(245,197,24,0.15); color: white; align-self: flex-end; margin-left: auto; border-bottom-right-radius: 4px; }
        .msg-user  { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.8); align-self: flex-start; border-bottom-left-radius: 4px; }
        .msg-sender { font-size: 9px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 4px; }
        .msg-time { font-size: 10px; color: rgba(255,255,255,0.2); margin-top: 4px; text-align: right; }

        /* PROGRESS SLIDER */
        .progress-slider { width: 100%; margin: 0; accent-color: #f5c518; }
        .progress-track { height: 8px; background: rgba(255,255,255,0.05); border-radius: 10px; overflow: hidden; margin-bottom: 6px; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #f5c518, #f97316); border-radius: 10px; transition: width 0.3s; }

        /* ROLE OPTIONS */
        .role-options { display: flex; flex-direction: column; gap: 10px; margin-bottom: 0; }
        .role-option { display: flex; align-items: center; gap: 12px; padding: 13px 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.07); cursor: pointer; transition: all 0.2s; background: rgba(255,255,255,0.02); }
        .role-option:hover { border-color: rgba(245,197,24,0.2); background: rgba(245,197,24,0.04); }
        .role-option.selected { border-color: rgba(245,197,24,0.4); background: rgba(245,197,24,0.08); }
        .role-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .role-option-name { font-weight: 700; font-size: 14px; color: white; }
        .role-option-desc { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px; }

        /* STATUS MODAL STAGES */
        .stage-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 0; }
        .stage-option { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.07); cursor: pointer; transition: all 0.2s; background: rgba(255,255,255,0.02); }
        .stage-option:hover { transform: translateY(-1px); }
        .stage-option.selected { border-width: 2px; background: rgba(255,255,255,0.04); }
        .stage-option-label { font-size: 12px; font-weight: 700; color: white; }

        /* CLEAR FILTER */
        .clear-filter-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding: 12px 16px; background: rgba(59,130,246,0.07); border: 1px solid rgba(59,130,246,0.18); border-radius: 10px; }
        .clear-filter-text { flex: 1; font-size: 13px; color: rgba(255,255,255,0.5); }
        .clear-filter-text strong { color: #60a5fa; }

        /* EMPTY */
        .empty-msg { padding: 48px 24px; text-align: center; color: rgba(255,255,255,0.18); font-size: 14px; }

        /* ADD NEW PLAN BTN */
        .btn-add-plan { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; background: rgba(34,197,94,0.08); border: 1px dashed rgba(34,197,94,0.3); border-radius: 16px; color: #4ade80; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.3s; width: 100%; text-transform: uppercase; letter-spacing: 0.1em; }
        .btn-add-plan:hover { background: rgba(34,197,94,0.14); border-style: solid; }
        .new-plan-form { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(34,197,94,0.2); border-radius: 16px; padding: 22px; margin-bottom: 16px; }
        .new-plan-head { font-family: 'Bebas Neue', sans-serif; font-size: 26px; color: #4ade80; margin-bottom: 16px; }

        /* PROJECT ROW */
        .proj-row { padding: 20px 22px; border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.2s; }
        .proj-row:last-child { border-bottom: none; }
        .proj-row:hover { background: rgba(245,197,24,0.018); }
        .proj-row-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
        .proj-title { font-weight: 700; font-size: 15px; color: white; }
        .proj-client { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px; }
        .proj-completed-badge { font-size: 9px; font-weight: 900; letter-spacing: 0.15em; text-transform: uppercase; padding: 3px 9px; border-radius: 4px; background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.25); color: #34d399; }

        /* DIVIDER */
        .section-divider { height: 1px; background: rgba(245,197,24,0.06); margin: 20px 0; }

        /* SCROLLABLE */
        .scroll-area { max-height: 300px; overflow-y: auto; padding-right: 4px; }
        .scroll-area::-webkit-scrollbar { width: 4px; }
        .scroll-area::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        .scroll-area::-webkit-scrollbar-thumb { background: rgba(245,197,24,0.2); border-radius: 4px; }

        @media (max-width: 900px) {
          .nav-user-name { display: none; }
        }
        @media (max-width: 480px) {
          .modal-overlay { padding: 12px; }
          .modal-box { padding: 24px 16px; border-radius: 16px; }
          .modal-title { font-size: 26px; }
          .totals-row { grid-template-columns: 1fr; gap: 8px; }
        }

        @keyframes toast-slide-in {
          from { transform: translateY(30px) scale(0.9); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>

      <div className="admin-root grid-bg">
        {/* NAV */}
        <nav className="top-nav">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="nav-brand">VISH<span>KARAA</span></div>
            <span className="nav-badge" style={profile.role === "super_admin"
              ? { background: "rgba(168,85,247,0.12)", color: "#c084fc", border: "1px solid rgba(168,85,247,0.25)" }
              : { background: "rgba(245,197,24,0.1)", color: "#f5c518", border: "1px solid rgba(245,197,24,0.25)" }
            }>
              {profile.role === "super_admin" ? "👑 Super Admin" : "🛠 Admin"}
            </span>
          </div>
          <div className="nav-right">
            <Link href="/dashboard" style={{
              padding: '8px 16px', borderRadius: '6px',
              fontSize: '11px', fontWeight: 700,
              letterSpacing: '0.1em', textTransform: 'uppercase',
              color: '#22c55e', background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.2)',
              textDecoration: 'none', marginRight: '6px'
            }}>Client Portal</Link>

            {/* Reminders Alert Bell */}
            <div style={{ position: "relative", marginRight: 12, display: "flex", alignItems: "center" }}>
              <button 
                onClick={() => setShowReminderDropdown(!showReminderDropdown)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 18,
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 8,
                  borderRadius: "50%",
                  transition: "background 0.2s"
                }}
                className="reminder-bell-btn"
                title="Callback Reminders Due"
              >
                🔔
                {(() => {
                  const dueReminders = leadCallbacks.filter(c => 
                    c.status === "pending" && 
                    c.reminder_at && 
                    new Date(c.reminder_at) <= new Date()
                  );
                  if (dueReminders.length === 0) return null;
                  return (
                    <span style={{
                      position: "absolute",
                      top: 2,
                      right: 2,
                      background: "#ef4444",
                      color: "white",
                      fontSize: 9,
                      fontWeight: 900,
                      borderRadius: "50%",
                      minWidth: 14,
                      height: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 0 8px #ef4444",
                      padding: "0 2px"
                    }}>
                      {dueReminders.length}
                    </span>
                  );
                })()}
              </button>

              {/* Reminders Dropdown Card */}
              {showReminderDropdown && (
                <div style={{
                  position: "absolute",
                  top: 40,
                  right: 0,
                  width: 320,
                  background: "rgba(13, 17, 23, 0.95)",
                  backdropFilter: "blur(24px)",
                  border: "1px solid rgba(245, 197, 24, 0.25)",
                  borderRadius: 12,
                  boxShadow: "0 10px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(245, 197, 24, 0.05)",
                  zIndex: 200,
                  padding: 16,
                  color: "white"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#f5c518" }}>⏰ CALL REMINDERS DUE</span>
                    <button 
                      onClick={() => setShowReminderDropdown(false)}
                      style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 11 }}
                    >✕ Close</button>
                  </div>

                  {(() => {
                    const dueReminders = leadCallbacks.filter(c => 
                      c.status === "pending" && 
                      c.reminder_at && 
                      new Date(c.reminder_at) <= new Date()
                    );
                    if (dueReminders.length === 0) {
                      return (
                        <div style={{ textAlign: "center", padding: "12px 0", fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
                          🎉 No callback reminders due right now!
                        </div>
                      );
                    }
                    return (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflowY: "auto" }}>
                        {dueReminders.map(c => (
                          <div key={c.id} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 8, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <a href={`tel:${c.phone}`} style={{ fontSize: 13, fontWeight: 700, color: "#f5c518", textDecoration: "none" }}>
                                📞 {c.phone}
                              </a>
                              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>
                                {new Date(c.reminder_at!).toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            {c.email && (
                              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", overflow: "hidden", textOverflow: "ellipsis" }}>
                                ✉️ {c.email}
                              </div>
                            )}
                            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                              <button 
                                onClick={() => {
                                  setShowReminderDropdown(false);
                                  openCallbackModal(c);
                                }}
                                style={{
                                  flex: 1,
                                  padding: "4px 8px",
                                  border: "1px solid rgba(245,197,24,0.3)",
                                  background: "rgba(245,197,24,0.08)",
                                  color: "#f5c518",
                                  borderRadius: 4,
                                  fontSize: 10,
                                  fontWeight: 700,
                                  cursor: "pointer"
                                }}
                              >
                                Open ERP
                              </button>
                              <a 
                                href={`tel:${c.phone}`}
                                style={{
                                  flex: 1,
                                  textAlign: "center",
                                  padding: "4px 8px",
                                  border: "1px solid rgba(34,197,94,0.3)",
                                  background: "rgba(34,197,94,0.08)",
                                  color: "#22c55e",
                                  borderRadius: 4,
                                  fontSize: 10,
                                  fontWeight: 700,
                                  textDecoration: "none",
                                  cursor: "pointer"
                                }}
                              >
                                Call Now
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            <span className="nav-user-name" style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>{profile.name || profile.email}</span>
            <button className="logout-btn" onClick={() => supabase.auth.signOut().then(() => router.push("/"))}>Logout</button>
          </div>
        </nav>

        {/* MOBILE TABS */}
        <div className="mobile-tabs">
          {tabs.map(t => (
            <button key={t.id} className={`mob-tab ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="admin-layout">
          {/* SIDEBAR */}
          <aside className="sidebar">
            <div className="sidebar-section">Navigation</div>
            {tabs.map(t => (
              <button key={t.id} className={`tab-btn ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
                <span className="tab-icon">{t.icon}</span>
                {t.label}
                {t.id === "users"     && <span className="tab-count">{users.length}</span>}
                {t.id === "inquiries" && <span className="tab-count">{activeInquiries.length}</span>}
                {t.id === "callbacks" && <span className="tab-count">{leadCallbacks.filter(c => c.status === "pending").length}</span>}
                {t.id === "projects"  && <span className="tab-count">{projects.length}</span>}
                {t.id === "pricing"   && <span className="tab-count">{plans.length}</span>}
                {t.id === "blog"      && <span className="tab-count">{blogs.length}</span>}
                {t.id === "tracking"  && <span className="tab-count">{pageViews.length}</span>}
              </button>
            ))}

            <div className="sidebar-section" style={{ marginTop: 28 }}>Quick Stats</div>
            {[
              { label: "New Inquiries",  val: activeInquiries.filter(i => i.status === "new").length,   color: "#22c55e" },
              { label: "Active Projects",  val: activeProjectsCount,   color: "#3b82f6" },
              { label: "Completed",   val: completedProjectsCount, color: "#10b981" },
              { label: "Pending Dues", val: fmt(pendingPayments),   color: "#f97316" },
            ].map(({ label, val, color }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
                <span>{label}</span>
                <span style={{ color, fontWeight: 800 }}>{val}</span>
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="main">

            {/* ── OVERVIEW ── */}
            {activeTab === "overview" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">CONTROL <span>PANEL</span></div>
                    <div className="page-sub">Welcome back, {profile.name || "Admin"} — agency ERP overview</div>
                  </div>
                </div>

                {/* Basic stats */}
                <div className="stats-grid">
                  <div className="stat-card gold"><div className="stat-icon">👥</div><div className="stat-num">{stats.totalUsers}</div><div className="stat-label">Total Users</div></div>
                  <div className="stat-card green"><div className="stat-icon">📋</div><div className="stat-num">{activeInquiries.length}</div><div className="stat-label">Open Inquiries</div></div>
                  <div className="stat-card blue"><div className="stat-icon">🚀</div><div className="stat-num">{activeProjectsCount}</div><div className="stat-label">Active Projects</div></div>
                  <div className="stat-card purple"><div className="stat-icon">✅</div><div className="stat-num">{completedProjectsCount}</div><div className="stat-label">Completed</div></div>
                </div>

                {/* Revenue stats */}
                <div className="rev-grid">
                  <div className="stat-card green" style={{ padding: "18px 16px" }}><div className="stat-icon">💰</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(totalRevenue)}</div><div className="stat-label">Total Revenue</div></div>
                  <div className="stat-card blue" style={{ padding: "18px 16px" }}><div className="stat-icon">📅</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(revenueThisMonth)}</div><div className="stat-label">This Month</div></div>
                  <div className="stat-card orange" style={{ padding: "18px 16px" }}><div className="stat-icon">⏳</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(pendingPayments)}</div><div className="stat-label">Pending</div></div>
                  <div className="stat-card teal" style={{ padding: "18px 16px" }}><div className="stat-icon">🏗</div><div className="stat-num" style={{ fontSize: 28 }}>{activeProjectsCount}</div><div className="stat-label">In Progress</div></div>
                  <div className="stat-card purple" style={{ padding: "18px 16px" }}><div className="stat-icon">🆕</div><div className="stat-num" style={{ fontSize: 28 }}>{stats.newThisWeek}</div><div className="stat-label">New This Week</div></div>
                </div>

                {/* Pipeline overview */}
                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">Inquiry Pipeline</div>
                  <div style={{ padding: "20px 22px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
                    {["new", "contacted", "converted"].map(status => {
                    const count = inquiries.filter(i => i.status === status).length;
                    return (
                      <div key={status}
                        style={{
                          background: "rgba(245,197,24,0.05)",
                          border: "1px solid rgba(245,197,24,0.1)",
                          borderRadius: 10,
                          padding: "12px 14px",
                          textAlign: "center"
                        }}>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: "#f5c518" }}>
                          {count}
                        </div>
                        <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginTop: 2 }}>
                          {status}
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </div>

                {/* Recent inquiries */}
                <div className="panel">
                  <div className="panel-head">
                    Recent Inquiries
                    <button className="btn-sm btn-role" style={{ fontSize: 10 }} onClick={() => setActiveTab("inquiries")}>View All →</button>
                  </div>
                  {activeInquiries.slice(0, 4).map(i => {
                    const stage = getStage(i.status);
                    return (
                      <div key={i.id} className="inq-card">
                        <div className="inq-top">
                          <div>
                            <div className="inq-name">{i.name}</div>
                            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", marginTop: 2 }}>{i.business_type}</div>
                          </div>
                          <div className="inq-budget">₹{i.budget_range}</div>
                        </div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10, fontWeight: 800, letterSpacing: "0.15em", textTransform: "uppercase", padding: "4px 10px", borderRadius: 20, background: `${stage.color}18`, color: stage.color }}>
                          {stage.icon} {stage.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── USERS ── */}
            {activeTab === "users" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">MANAGE <span>USERS</span></div>
                    <div className="page-sub">{profile.role === "super_admin" ? "Full access — delete users and manage roles" : "View users and filter projects"}</div>
                  </div>
                </div>

                {selectedUser && (
                  <div style={{ marginBottom: 20 }}>
                    <div className="clear-filter-bar">
                      <span className="clear-filter-text">Viewing profile of <strong>{selectedUser.name || selectedUser.email}</strong></span>
                      <button className="btn-sm btn-role" onClick={() => setSelectedUser(null)}>✕ Clear</button>
                    </div>

                    {/* User summary cards */}
                    <div className="panel" style={{ marginBottom: 16 }}>
                      <div className="panel-head">Client Summary</div>
                      <div className="user-summary">
                        <div className="summary-card">
                          <div className="summary-val">{getUserProjects(selectedUser.id).length}</div>
                          <div className="summary-lbl">Total Projects</div>
                        </div>
                        <div className="summary-card">
                          <div className="summary-val">{getUserProjects(selectedUser.id).filter(p => !p.is_completed).length}</div>
                          <div className="summary-lbl">Active</div>
                        </div>
                        <div className="summary-card">
                          <div className="summary-val">{getUserProjects(selectedUser.id).filter(p => p.is_completed).length}</div>
                          <div className="summary-lbl">Completed</div>
                        </div>
                        <div className="summary-card">
                          <div className="summary-val" style={{ fontSize: 20, color: "#22c55e" }}>{fmt(getUserRevenue(selectedUser.id))}</div>
                          <div className="summary-lbl">Total Revenue</div>
                        </div>
                        <div className="summary-card">
                          <div className="summary-val" style={{ fontSize: 20, color: "#f97316" }}>{fmt(getUserPending(selectedUser.id))}</div>
                          <div className="summary-lbl">Pending</div>
                        </div>
                      </div>
                    </div>

                    {/* User's projects */}
                    <div className="panel">
                      <div className="panel-head">Projects for {selectedUser.name || selectedUser.email} <span className="count-pill">{getUserProjects(selectedUser.id).length}</span></div>
                      {getUserProjects(selectedUser.id).length === 0 && <div className="empty-msg">No projects yet</div>}
                      {getUserProjects(selectedUser.id).map(p => {
                        const paid = getProjectTotalPaid(p.id);
                        const remaining = getProjectRemaining(p);
                        const statusOpt = PROJECT_STATUS_OPTIONS.find(s => s.value === p.status) || PROJECT_STATUS_OPTIONS[0];
                        return (
                          <div key={p.id} className="proj-row">
                            <div className="proj-row-top">
                              <div>
                                <div className="proj-title">{p.title}</div>
                                <div className="proj-client">{p.status} · {p.progress || 0}% complete</div>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {p.is_completed && <span className="proj-completed-badge">✅ Done</span>}
                                <button className="btn-action btn-blue" onClick={() => { setSelectedProject(p); setProjectModalTab("overview"); }}>📂 Open</button>
                              </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 10 }}>
                              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "8px 12px" }}>
                                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, color: "#f5c518" }}>{fmt(Number(p.total_price) || 0)}</div>
                                <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Total</div>
                              </div>
                              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "8px 12px" }}>
                                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, color: "#22c55e" }}>{fmt(paid)}</div>
                                <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Paid</div>
                              </div>
                              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "8px 12px" }}>
                                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, color: remaining > 0 ? "#f97316" : "#10b981" }}>{fmt(remaining)}</div>
                                <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Remaining</div>
                              </div>
                            </div>
                            <div className="progress-track">
                              <div className="progress-fill" style={{ width: `${p.progress || 0}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!selectedUser && (
                  <>
                    <div className="search-wrap">
                      <span className="search-icon">🔍</span>
                      <input className="search-input" placeholder="Search by name or email..." value={userSearch} onChange={e => setUserSearch(e.target.value)} />
                    </div>
                    <div className="panel">
                      <div className="panel-head">All Users <span className="count-pill">{filteredUsers.length}</span></div>
                      {filteredUsers.length === 0 && <div className="empty-msg">No users found</div>}
                      {filteredUsers.map(u => {
                        const rb = roleBadge[u.role] || roleBadge.user;
                        const projCount = getUserProjects(u.id).length;
                        return (
                          <div key={u.id} className="user-row" onClick={() => setSelectedUser(u)}>
                            <div className="user-avatar">{(u.name || u.email || "U")[0].toUpperCase()}</div>
                            <div className="user-info">
                              <div className="user-name">{u.name || "No Name"}</div>
                              <div className="user-email">{u.email || u.phone || "—"}</div>
                              <div className="user-meta">{projCount} Projects · Joined {u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—"}</div>
                            </div>
                            <span className="badge" style={{ background: rb.bg, color: rb.color, borderColor: rb.border }}>{u.role?.toUpperCase() || "USER"}</span>
                            <div className="user-actions" onClick={e => e.stopPropagation()}>
                              {profile.role === "super_admin" && u.role !== "super_admin" && u.id !== profile.id && (
                                <button className="btn-sm btn-role" onClick={() => { setRoleModal({ open: true, user: u }); setSelectedRole(u.role); }}>Role</button>
                              )}
                              <button className="btn-sm btn-del" disabled={profile.role !== "super_admin" || u.id === profile.id || u.role === "super_admin"} onClick={() => deleteUser(u.id)}>Delete</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ── INQUIRIES ── */}
            {activeTab === "inquiries" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">ALL <span>INQUIRIES</span></div>
                    <div className="page-sub">{activeInquiries.length} open · converted inquiries move to Projects</div>
                  </div>
                </div>

                <div className="search-wrap">
                  <span className="search-icon">🔍</span>
                  <input className="search-input" placeholder="Search by name, email, business type..." value={inquirySearch} onChange={e => setInquirySearch(e.target.value)} />
                </div>

                <div className="filter-bar">
                  {PROJECT_STAGES.filter(s => ["new","contacted"].includes(s.value)).map(s => (
                    <span key={s.value} className="filter-tag" style={{ borderColor: `${s.color}30` }}
                      onClick={() => setInquirySearch(inquirySearch === s.value ? "" : s.value)}>
                      {s.icon} {s.label} ({activeInquiries.filter(i => i.status === s.value).length})
                    </span>
                  ))}
                </div>

                <div className="panel">
                  <div className="panel-head">Open Submissions <span className="count-pill">{filteredInquiries.length}</span></div>
                  {filteredInquiries.length === 0 && <div className="empty-msg">No open inquiries — all converted or none received</div>}
                  {filteredInquiries.map(i => {
                    const stage = getStage(i.status);
                    return (
                      <div key={i.id} className="inq-card">
                        <div className="inq-top">
                          <div>
                            <div className="inq-name">{i.name}</div>
                            <div className="inq-contact">{i.email} · {i.phone}</div>
                            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 2 }}>
                              {i.user_id ? <span style={{ color: "#60a5fa80" }}>Registered User</span> : <span>Guest</span>} · {i.business_type}
                            </div>
                          </div>
                          <div className="inq-budget">₹{i.budget_range}</div>
                        </div>
                        <div className="inq-desc">{i.description}</div>

                        {/* Stage progress dots */}
                        {/* <div className="stage-progress">
                          {PROJECT_STAGES.filter(s => !["converted"].includes(s.value)).map((s, idx, arr) => {
                            const stageIdx = arr.findIndex(st => st.value === i.status);
                            const isActive = s.value === i.status;
                            const isDone   = idx < stageIdx;
                            return (
                              <div key={s.value} style={{ display: "flex", alignItems: "center" }}>
                                <div className="stage-step" title={s.label}>
                                  <div className="stage-dot"
                                    style={{
                                      background:  isActive ? `${s.color}20` : isDone ? `${s.color}15` : "transparent",
                                      borderColor: isActive ? s.color : isDone ? `${s.color}60` : "rgba(255,255,255,0.1)",
                                      boxShadow:   isActive ? `0 0 12px ${s.color}40` : "none",
                                    }}
                                    onClick={() => updateStatus(i.id, s.value)}
                                  >
                                    <span style={{ opacity: isActive ? 1 : isDone ? 0.5 : 0.2 }}>{s.icon}</span>
                                  </div>
                                  <div className="stage-label" style={{ color: isActive ? s.color : "rgba(255,255,255,0.2)" }}>{s.label}</div>
                                </div>
                                {idx < arr.length - 1 && (
                                  <div className="stage-line" style={{ background: idx < stageIdx ? `${arr[idx + 1].color}50` : "rgba(255,255,255,0.08)" }} />
                                )}
                              </div>
                            );
                          })}
                        </div> */}

                        <div className="inq-meta">
                          <span className="inq-status" style={{ background: `${stage.color}18`, color: stage.color }}>{stage.icon} {stage.label}</span>
                          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{new Date(i.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>

                        <div className="inq-actions">
                          <button className="btn-action btn-blue" onClick={() => { setStatusModal({ open: true, inquiry: i }); setSelectedStatus(i.status); }}>✏️ Status</button>
                          <button className="btn-action btn-teal" onClick={() => convertInquiry(i)}>🚀 Convert to Project</button>
                          {i.status !== "completed" && (
                            <button className="btn-action btn-green" onClick={() => updateStatus(i.id, "completed")}>✅ Mark Complete</button>
                          )}
                          {i.status !== "in_progress" && i.status !== "completed" && (
                            <button className="btn-action btn-blue" style={{ background: "rgba(59,130,246,0.08)" }} onClick={() => updateStatus(i.id, "in_progress")}>⚙️ Start</button>
                          )}
                          <button className="btn-action btn-red" onClick={() => deleteInquiry(i.id)}>🗑 Delete</button>
                          <button className="btn-action btn-purple" onClick={() => addProjectUpdate(i.id)}>➕ Update</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── PROJECTS ── */}
            {activeTab === "projects" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">ACTIVE <span>PROJECTS</span></div>
                    <div className="page-sub">{projects.length} total · {activeProjectsCount} active · {completedProjectsCount} completed</div>
                  </div>
                </div>

                {/* Revenue summary */}
                <div className="rev-grid">
                  <div className="stat-card green" style={{ padding: "18px 16px" }}><div className="stat-icon">💰</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(totalRevenue)}</div><div className="stat-label">Total Revenue</div></div>
                  <div className="stat-card blue" style={{ padding: "18px 16px" }}><div className="stat-icon">📅</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(revenueThisMonth)}</div><div className="stat-label">This Month</div></div>
                  <div className="stat-card orange" style={{ padding: "18px 16px" }}><div className="stat-icon">⏳</div><div className="stat-num" style={{ fontSize: 28 }}>{fmt(pendingPayments)}</div><div className="stat-label">Pending Dues</div></div>
                  <div className="stat-card teal" style={{ padding: "18px 16px" }}><div className="stat-icon">🏗</div><div className="stat-num" style={{ fontSize: 28 }}>{activeProjectsCount}</div><div className="stat-label">Active</div></div>
                  <div className="stat-card purple" style={{ padding: "18px 16px" }}><div className="stat-icon">✅</div><div className="stat-num" style={{ fontSize: 28 }}>{completedProjectsCount}</div><div className="stat-label">Completed</div></div>
                </div>

                <div className="panel">
                  <div className="panel-head">All Projects <span className="count-pill">{projects.length}</span></div>
                  {projects.length === 0 && <div className="empty-msg">No projects yet — convert an inquiry to create one</div>}
                  {projects.map(p => {
                    const paid      = getProjectTotalPaid(p.id);
                    const remaining = getProjectRemaining(p);
                    const client    = users.find(u => u.id === p.user_id);
                    const statusOpt = PROJECT_STATUS_OPTIONS.find(s => s.value === p.status) || PROJECT_STATUS_OPTIONS[0];
                    return (
                      <div key={p.id} className="proj-row">
                        <div className="proj-row-top">
                          <div>
                            <div className="proj-title">{p.title}</div>
                            <div className="proj-client">
                              {client ? (client.name || client.email) : "Guest"} ·{" "}
                              <span style={{ color: statusOpt.color, fontWeight: 700 }}>{statusOpt.label}</span>
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {p.is_completed && <span className="proj-completed-badge">✅ Done</span>}
                            <button className="btn-action btn-blue" onClick={() => {
                              setSelectedProject(p);
                              setProjectModalTab("overview");
                              markMessagesAsSeen(p.id);
                            }}>📂 Open</button>
                          </div>
                        </div>

                        {/* Financials */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
                          <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "10px 14px" }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: "#f5c518" }}>{fmt(Number(p.total_price) || 0)}</div>
                            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Total Price</div>
                          </div>
                          <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "10px 14px" }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: "#22c55e" }}>{fmt(paid)}</div>
                            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Total Paid</div>
                          </div>
                          <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "10px 14px" }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: remaining > 0 ? "#f97316" : "#10b981" }}>{fmt(remaining)}</div>
                            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Remaining</div>
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div style={{ marginBottom: 4 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                            <span>Progress</span><span>{p.progress || 0}%</span>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${p.progress || 0}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── PRICING ── */}
            {activeTab === "pricing" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">MANAGE <span>PRICING</span></div>
                    <div className="page-sub">{plans.length} plans · Edit, delete, or create new plans</div>
                  </div>
                </div>
                <div className="search-wrap">
                  <span className="search-icon">🔍</span>
                  <input className="search-input" placeholder="Search plans..." value={planSearch} onChange={e => setPlanSearch(e.target.value)} />
                </div>
                {showNewPlan ? (
                  <div className="new-plan-form" style={{ marginBottom: 20 }}>
                    <div className="new-plan-head">➕ NEW PLAN</div>
                    <label className="f-label">Plan Name</label>
                    <input className="f-input" value={newPlan.name} placeholder="e.g. Starter, Professional, Enterprise" onChange={e => setNewPlan({ ...newPlan, name: e.target.value })} />
                    <label className="f-label">Price</label>
                    <input className="f-input" value={newPlan.price} placeholder="e.g. ₹15,000 or ₹15,000/mo" onChange={e => setNewPlan({ ...newPlan, price: e.target.value })} />
                    <label className="f-label">Badge (optional)</label>
                    <input className="f-input" value={newPlan.badge} placeholder="e.g. POPULAR, BEST VALUE" onChange={e => setNewPlan({ ...newPlan, badge: e.target.value })} />
                    <label className="f-label">Description</label>
                    <input className="f-input" value={newPlan.description} placeholder="Brief plan description" onChange={e => setNewPlan({ ...newPlan, description: e.target.value })} />
                    <label className="f-label">Features (comma-separated)</label>
                    <textarea className="f-input" value={newPlan.features} placeholder="Feature 1, Feature 2, Feature 3..." rows={4} style={{ resize: "vertical" }} onChange={e => setNewPlan({ ...newPlan, features: e.target.value })} />
                    <div style={{ display: "flex", gap: 10 }}>
                      <button className="btn-action btn-green" style={{ flex: 1, padding: 12 }} onClick={createPlan}>✅ Create Plan</button>
                      <button className="btn-action btn-red"   style={{ flex: 1, padding: 12 }} onClick={() => setShowNewPlan(false)}>✕ Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button className="btn-add-plan" style={{ marginBottom: 20 }} onClick={() => setShowNewPlan(true)}>➕ Add New Pricing Plan</button>
                )}
                <div className="plans-grid">
                  {filteredPlans.map(plan => (
                    <div key={plan.id} className="plan-card">
                      <div className="plan-card-head">
                        <div className="plan-name">{plan.name}</div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          {plan.badge && <span className="plan-badge">{plan.badge}</span>}
                          <button className="plan-delete-btn" onClick={() => deletePlan(plan.id)}>🗑</button>
                        </div>
                      </div>
                      <div className="plan-body">
                        <label className="f-label">Plan Name</label>
                        <input className="f-input" value={plan.name} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, name: e.target.value } : p))} />
                        <label className="f-label">Price</label>
                        <input className="f-input" value={plan.price} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, price: e.target.value } : p))} />
                        <label className="f-label">Badge</label>
                        <input className="f-input" value={plan.badge || ""} placeholder="e.g. POPULAR" onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, badge: e.target.value } : p))} />
                        <label className="f-label">Description</label>
                        <input className="f-input" value={plan.description || ""} placeholder="Brief description" onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, description: e.target.value } : p))} />
                        <label className="f-label">Features (comma-separated)</label>
                        <textarea className="f-input" value={plan.features} placeholder="Feature 1, Feature 2..." rows={4} style={{ resize: "vertical" }} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, features: e.target.value } : p))} />
                        <button className="btn-gold-full" onClick={() => updatePlan(plan.id, plan)}>💾 Save Changes →</button>
                      </div>
                    </div>
                  ))}
                </div>
                {filteredPlans.length === 0 && <div className="empty-msg">No plans found</div>}
              </div>
            )}

            {/* ── ESTIMATOR CONFIG ── */}
            {activeTab === "estimator" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">ESTIMATOR <span>SETTINGS</span></div>
                    <div className="page-sub">Manage baseline prices, scaling parameters, discounts, and ranges</div>
                  </div>
                </div>

                {estConfig.price_locked && profile.role !== "super_admin" && (
                  <div style={{
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.25)",
                    borderRadius: 12,
                    padding: "16px 20px",
                    color: "#ef4444",
                    fontSize: 14,
                    fontWeight: 700,
                    marginBottom: 24,
                    textAlign: "center"
                  }}>
                    🔒 Estimator configuration is locked by Super Admin
                  </div>
                )}

                {profile.role === "super_admin" && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "rgba(245,197,24,0.06)",
                    border: "1px solid rgba(245,197,24,0.15)",
                    borderRadius: 12,
                    padding: "14px 18px",
                    marginBottom: 24
                  }}>
                    <input
                      type="checkbox"
                      id="est_price_locked_toggle"
                      checked={estConfig.price_locked || false}
                      onChange={async (e) => {
                        const isChecked = e.target.checked;
                        setEstConfig({ ...estConfig, price_locked: isChecked });
                        const { error } = await supabase
                          .from("estimator_config")
                          .update({ price_locked: isChecked })
                          .eq("id", "00000000-0000-0000-0000-000000000001");
                        if (!error) {
                          loadAdminData();
                        } else {
                          alert("❌ " + error.message);
                        }
                      }}
                      style={{ width: "auto", margin: 0, cursor: "pointer", accentColor: "#f5c518" }}
                    />
                    <label htmlFor="est_price_locked_toggle" style={{ color: "#f5c518", fontSize: 13, fontWeight: 700, cursor: "pointer", userSelect: "none" }}>
                      🔒 Lock Estimator settings for ordinary Admins
                    </label>
                  </div>
                )}

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">Calculator Base Rates</div>
                  <div style={{ padding: "20px 22px" }} className="grid md:grid-cols-3 gap-5">
                    <div>
                      <label className="f-label">Landing Page Cost (₹)</label>
                      <input className="f-input" type="text" placeholder="e.g. 15000-30000 or 15000"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.landing_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, landing_price: e.target.value })} />
                    </div>
                    <div>
                      <label className="f-label">Web App Cost (₹)</label>
                      <input className="f-input" type="text" placeholder="e.g. 50000-80000 or 50000"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.web_app_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, web_app_price: e.target.value })} />
                    </div>
                    <div>
                      <label className="f-label">Mobile App Cost (₹)</label>
                      <input className="f-input" type="text" placeholder="e.g. 80000-120000 or 80000"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.mobile_app_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, mobile_app_price: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">Scaling Multipliers</div>
                  <div style={{ padding: "20px 22px" }} className="grid md:grid-cols-3 gap-5">
                    <div>
                      <label className="f-label">Startup Multiplier (x)</label>
                      <input className="f-input" type="number" step="0.1"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.startup_multiplier || ""}
                        onChange={e => setEstConfig({ ...estConfig, startup_multiplier: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="f-label">Growing Multiplier (x)</label>
                      <input className="f-input" type="number" step="0.1"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.growing_multiplier || ""}
                        onChange={e => setEstConfig({ ...estConfig, growing_multiplier: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="f-label">Enterprise Multiplier (x)</label>
                      <input className="f-input" type="number" step="0.1"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.enterprise_multiplier || ""}
                        onChange={e => setEstConfig({ ...estConfig, enterprise_multiplier: Number(e.target.value) })} />
                    </div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">Module Flat Rates (₹)</div>
                  <div style={{ padding: "20px 22px" }} className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="f-label">User Authentication (₹)</label>
                      <input className="f-input" type="number"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.auth_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, auth_price: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="f-label">Payment Gateway Integration (₹)</label>
                      <input className="f-input" type="number"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.payment_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, payment_price: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="f-label">Admin Control Panel (₹)</label>
                      <input className="f-input" type="number"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.admin_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, admin_price: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="f-label">Real-time Support Chat (₹)</label>
                      <input className="f-input" type="number"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.chat_price || ""}
                        onChange={e => setEstConfig({ ...estConfig, chat_price: Number(e.target.value) })} />
                    </div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">Special Offers & Ranges</div>
                  <div style={{ padding: "20px 22px" }} className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="f-label">Offer Discount Percentage (%)</label>
                      <input className="f-input" type="number" min="0" max="100"
                        placeholder="e.g. 10 for 10% off"
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.offer_discount_pct || 0}
                        onChange={e => setEstConfig({ ...estConfig, offer_discount_pct: Number(e.target.value) })} />
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.22)", marginTop: 6 }}>
                        Strikethrough original price calculations will automatically show on the landing page calculator if discount is &gt; 0.
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "white", cursor: "pointer", userSelect: "none" }}>
                        <input
                          type="checkbox"
                          disabled={estConfig.price_locked && profile.role !== "super_admin"}
                          checked={estConfig.show_range || false}
                          onChange={e => setEstConfig({ ...estConfig, show_range: e.target.checked })}
                          style={{ width: "16px", height: "16px", accentColor: "#f5c518", cursor: "pointer" }}
                        />
                        Display estimate as a price range (e.g. ₹9,000 – ₹11,000)
                      </label>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.22)", marginTop: 6, marginLeft: 26 }}>
                        If unchecked, the page will display fixed baseline prices directly.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">AI Custom Estimator Settings</div>
                  <div style={{ padding: "20px 22px" }}>
                    <div className="field" style={{ margin: 0 }}>
                      <label style={{ display: "block", fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>
                        AI Agent Instruction Prompt
                      </label>
                      <textarea
                        disabled={estConfig.price_locked && profile.role !== "super_admin"}
                        value={estConfig.ai_prompt || ""}
                        onChange={e => setEstConfig({ ...estConfig, ai_prompt: e.target.value })}
                        placeholder="E.g. You are the official Vishkaraa AI Project Estimator. Quote realistic agency pricing..."
                        rows={8}
                        style={{
                          width: "100%",
                          padding: "14px 18px",
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(245,197,24,0.1)",
                          borderRadius: 8,
                          color: "white",
                          fontFamily: "'Outfit', sans-serif",
                          fontSize: 14,
                          outline: "none",
                          resize: "vertical"
                        }}
                      />
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.22)", marginTop: 6 }}>
                        These instructions guide the AI Estimator Chatbot on how to interact, price custom features, and answer customer questions.
                      </div>
                    </div>

                    <div className="field" style={{ marginTop: 20 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "white", cursor: "pointer", userSelect: "none" }}>
                        <input
                          type="checkbox"
                          disabled={estConfig.price_locked && profile.role !== "super_admin"}
                          checked={estConfig.ai_enabled_admin !== false}
                          onChange={e => setEstConfig({ ...estConfig, ai_enabled_admin: e.target.checked })}
                          style={{ width: "16px", height: "16px", accentColor: "#f5c518", cursor: "pointer" }}
                        />
                        🤖 Enable AI Pricing Chatbot inside Admin Dashboard (for testing)
                      </label>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.22)", marginTop: 6, marginLeft: 26 }}>
                        If enabled, the interactive test chatbot will be rendered below for your private validation checks.
                      </div>
                    </div>

                    <div className="field" style={{ marginTop: 20 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "white", cursor: "pointer", userSelect: "none" }}>
                        <input
                          type="checkbox"
                          disabled={estConfig.price_locked && profile.role !== "super_admin"}
                          checked={estConfig.ai_enabled_public === true}
                          onChange={e => setEstConfig({ ...estConfig, ai_enabled_public: e.target.checked })}
                          style={{ width: "16px", height: "16px", accentColor: "#f5c518", cursor: "pointer" }}
                        />
                        🌐 Enable AI Pricing Chatbot on Website Homepage (public access)
                      </label>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.22)", marginTop: 6, marginLeft: 26 }}>
                        If checked, the chatbot will be visible on your main website. Keep unchecked while testing in private.
                      </div>
                    </div>
                  </div>
                </div>

                {estConfig.ai_enabled_admin !== false && (
                  <div className="panel" style={{ marginBottom: 20 }}>
                    <div className="panel-head">🤖 AI Pricing Assistant (Admin Testing Sandbox)</div>
                    <div style={{ padding: "20px 22px" }}>
                      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", margin: "0 0 16px" }}>
                        This is a sandbox workspace for you to test the AI Pricing Assistant in private. Chat with it, adjust your prompt rules above, click <strong>Save Estimator Rates</strong>, and verify updates in real-time.
                      </p>
                      <AiEstimatorChat
                        customFeatures={[]}
                        onCustomFeaturesUpdate={(newFeatures) => {
                          console.log("Admin sandbox custom features test:", newFeatures);
                        }}
                      />
                    </div>
                  </div>
                )}

                <button
                  className="btn-gold-full"
                  disabled={estConfig.price_locked && profile.role !== "super_admin"}
                  onClick={async () => {
                    const { error } = await supabase
                      .from("estimator_config")
                      .update({
                        landing_price: estConfig.landing_price,
                        web_app_price: estConfig.web_app_price,
                        mobile_app_price: estConfig.mobile_app_price,
                        startup_multiplier: estConfig.startup_multiplier,
                        growing_multiplier: estConfig.growing_multiplier,
                        enterprise_multiplier: estConfig.enterprise_multiplier,
                        auth_price: estConfig.auth_price,
                        payment_price: estConfig.payment_price,
                        admin_price: estConfig.admin_price,
                        chat_price: estConfig.chat_price,
                        offer_discount_pct: estConfig.offer_discount_pct,
                        show_range: estConfig.show_range,
                        ai_prompt: estConfig.ai_prompt,
                        ai_enabled_admin: estConfig.ai_enabled_admin,
                        ai_enabled_public: estConfig.ai_enabled_public
                      })
                      .eq("id", "00000000-0000-0000-0000-000000000001");
                    if (!error) {
                      alert("✅ Estimator configuration saved successfully!");
                      loadAdminData();
                    } else {
                      alert("❌ " + error.message);
                    }
                  }}
                  style={{ marginBottom: 40 }}
                >
                  💾 Save Estimator Rates →
                </button>
              </div>
            )}

            {/* ── BLOG ── */}
            {activeTab === "blog" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">MANAGE <span>BLOG</span></div>
                    <div className="page-sub">Create, edit, publish, or delete blog posts</div>
                  </div>
                </div>
                <div className="search-wrap">
                  <span className="search-icon">🔍</span>
                  <input className="search-input" placeholder="Search blog posts..." value={blogSearch} onChange={e => setBlogSearch(e.target.value)} />
                </div>
                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-head">➕ Create New Post</div>
                  <div style={{ padding: "20px 22px" }}>
                    <label className="f-label">Title</label>
                    <input className="f-input" placeholder="Post title" value={newBlog.title} onChange={e => setNewBlog({ ...newBlog, title: e.target.value })} />
                    <label className="f-label">Slug</label>
                    <input className="f-input" placeholder="my-blog-post-url" value={newBlog.slug} onChange={e => setNewBlog({ ...newBlog, slug: e.target.value })} />
                    <label className="f-label">Excerpt</label>
                    <input className="f-input" placeholder="Short summary shown in listings" value={newBlog.excerpt} onChange={e => setNewBlog({ ...newBlog, excerpt: e.target.value })} />
                    <label className="f-label">Content</label>
                    <textarea className="f-input" placeholder="Full blog content" rows={6} value={newBlog.content} style={{ resize: "vertical" }} onChange={e => setNewBlog({ ...newBlog, content: e.target.value })} />
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <button className="btn-action btn-green" style={{ padding: "11px 20px" }} onClick={async () => {
                        if (!newBlog.title || !newBlog.slug) { alert("Title and slug are required"); return; }
                        await supabase.from("blogs").insert(newBlog);
                        setNewBlog({ title: "", slug: "", excerpt: "", content: "", published: true });
                        loadAdminData();
                      }}>➕ Create Post</button>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "rgba(255,255,255,0.4)", cursor: "pointer" }}>
                        <input type="checkbox" checked={newBlog.published} onChange={e => setNewBlog({ ...newBlog, published: e.target.checked })} style={{ accentColor: "#f5c518" }} />
                        Publish immediately
                      </label>
                    </div>
                  </div>
                </div>
                <div className="panel">
                  <div className="panel-head">All Posts <span className="count-pill">{filteredBlogs.length}</span></div>
                  {filteredBlogs.length === 0 && <div className="empty-msg">No blog posts found</div>}
                  {filteredBlogs.map(blog => (
                    <div key={blog.id} className="blog-card">
                      <div className="blog-title-row">
                        <div className="blog-title">{blog.title || "Untitled"}</div>
                        <span className="pub-dot" style={{ color: blog.published ? "#22c55e" : "rgba(255,255,255,0.2)" }}>
                          {blog.published ? "● LIVE" : "○ DRAFT"}
                        </span>
                      </div>
                      {blog.excerpt && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", marginBottom: 12 }}>{blog.excerpt}</div>}
                      <label className="f-label">Title</label>
                      <input className="f-input" value={blog.title} onChange={e => setBlogs(blogs.map(b => b.id === blog.id ? { ...b, title: e.target.value } : b))} />
                      <label className="f-label">Excerpt</label>
                      <input className="f-input" value={blog.excerpt || ""} placeholder="Short excerpt" onChange={e => setBlogs(blogs.map(b => b.id === blog.id ? { ...b, excerpt: e.target.value } : b))} />
                      <label className="f-label">Content</label>
                      <textarea className="f-input" rows={5} value={blog.content} style={{ resize: "vertical" }} onChange={e => setBlogs(blogs.map(b => b.id === blog.id ? { ...b, content: e.target.value } : b))} />
                      <div className="blog-actions">
                        <button className="btn-action btn-blue" onClick={async () => { await supabase.from("blogs").update(blog).eq("id", blog.id); loadAdminData(); }}>💾 Save</button>
                        <button className="btn-action btn-red" onClick={async () => { if (!confirm("Delete this post?")) return; await supabase.from("blogs").delete().eq("id", blog.id); loadAdminData(); }}>🗑 Delete</button>
                        <button className="btn-action btn-purple" onClick={async () => { await supabase.from("blogs").update({ published: !blog.published }).eq("id", blog.id); loadAdminData(); }}>
                          {blog.published ? "👁 Unpublish" : "🚀 Publish"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── CALLBACKS ── */}
            {activeTab === "callbacks" && (
              <div>
                <div className="page-header">
                  <div>
                    <div className="page-title">GUEST <span>CALLBACKS</span></div>
                    <div className="page-sub">Manage callback requests, log client calls, set reminders</div>
                  </div>
                </div>
                <div className="search-wrap">
                  <span className="search-icon">🔍</span>
                  <input className="search-input" placeholder="Search callback phone number or email..." value={callbackSearch} onChange={e => setCallbackSearch(e.target.value)} />
                </div>
                <div className="panel">
                  <div className="panel-head">Callback Leads <span className="count-pill">{leadCallbacks.length}</span></div>
                  {leadCallbacks.filter(c => !callbackSearch || c.phone?.includes(callbackSearch) || c.email?.toLowerCase().includes(callbackSearch.toLowerCase())).length === 0 && (
                    <div className="empty-msg">No callback requests found</div>
                  )}
                  <div style={{ overflowX: "auto" }}>
                    <table className="table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
                      <thead>
                        <tr style={{ background: "rgba(255,255,255,0.02)", textAlign: "left" }}>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Phone</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Email</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Page Context</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Status</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Reminder</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Date Request</th>
                          <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leadCallbacks
                          .filter(c => !callbackSearch || c.phone?.includes(callbackSearch) || c.email?.toLowerCase().includes(callbackSearch.toLowerCase()))
                          .map(c => {
                            let path = "Unknown";
                            try {
                              if (c.page_url) {
                                path = new URL(c.page_url).pathname;
                              }
                            } catch {}

                            const statusColors: Record<string, string> = {
                              pending: "#f5c518",
                              called: "#3b82f6",
                              completed: "#10b981",
                              no_answer: "#f97316",
                              cancelled: "#6b7280"
                            };

                            return (
                              <tr key={c.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                                <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 700, color: "#f5c518" }}>{c.phone}</td>
                                <td style={{ padding: "14px 16px", fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{c.email || "—"}</td>
                                <td style={{ padding: "14px 16px", fontSize: 12, color: "#60a5fa" }} title={c.page_url}>
                                  {c.page_url ? <a href={c.page_url} target="_blank" rel="noreferrer" style={{ color: "#60a5fa", textDecoration: "none" }}>{path}</a> : "—"}
                                </td>
                                <td style={{ padding: "14px 16px" }}>
                                  <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", padding: "3px 8px", borderRadius: 4, background: `${statusColors[c.status || "pending"]}15`, color: statusColors[c.status || "pending"], border: `1px solid ${statusColors[c.status || "pending"]}25` }}>
                                    {c.status || "pending"}
                                  </span>
                                </td>
                                <td style={{ padding: "14px 16px", fontSize: 12 }}>
                                  {c.reminder_at ? (
                                    <span style={{ color: c.reminder_sent ? "rgba(255,255,255,0.25)" : "#c084fc" }}>
                                      {c.reminder_sent ? "✓ " : "⏰ "}
                                      {new Date(c.reminder_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  ) : (
                                    <span style={{ color: "rgba(255,255,255,0.15)" }}>—</span>
                                  )}
                                </td>
                                <td style={{ padding: "14px 16px", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                                  {new Date(c.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                </td>
                                <td style={{ padding: "14px 16px" }}>
                                  <button className="btn-action btn-gold" onClick={() => openCallbackModal(c)}>📞 Manage</button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── VISITOR TRACKING ── */}
            {activeTab === "tracking" && (() => {
              // 1. Calculate active visitors in the last 5 minutes
              const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
              const activeNowViews = pageViews.filter(pv => new Date(pv.created_at) >= fiveMinsAgo);
              const activeNowCount = Array.from(new Set(activeNowViews.map(pv => pv.ip_address))).length;

              // 2. Calculate views today (since midnight local time)
              const startOfToday = new Date();
              startOfToday.setHours(0, 0, 0, 0);
              const todayViews = pageViews.filter(pv => new Date(pv.created_at) >= startOfToday);
              const viewsTodayCount = todayViews.length;

              // 3. Calculate unique visitors today
              const uniqueTodayCount = Array.from(new Set(todayViews.map(pv => pv.ip_address))).length;

              // 4. Calculate top pages today
              const topPagesTodayCounts: Record<string, number> = {};
              todayViews.forEach(pv => {
                topPagesTodayCounts[pv.page_path] = (topPagesTodayCounts[pv.page_path] || 0) + 1;
              });
              const sortedTopPagesToday = Object.entries(topPagesTodayCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

              // 5. Calculate top pages all-time
              const topPagesAllTimeCounts: Record<string, number> = {};
              pageViews.forEach(pv => {
                topPagesAllTimeCounts[pv.page_path] = (topPagesAllTimeCounts[pv.page_path] || 0) + 1;
              });
              const sortedTopPagesAllTime = Object.entries(topPagesAllTimeCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

              return (
                <div>
                  <div className="page-header">
                    <div>
                      <div className="page-title">VISITOR <span>TRACKING</span></div>
                      <div className="page-sub">Real-time page views, traffic referrers, browser and device statistics</div>
                    </div>
                  </div>

                  {/* Tracking stats overview - 5 Columns */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 20 }}>
                    <div className="stat-card gold">
                      <div className="stat-icon">👁</div>
                      <div className="stat-num">{pageViews.length}</div>
                      <div className="stat-label">Total Views</div>
                    </div>
                    <div className="stat-card blue">
                      <div className="stat-icon">👥</div>
                      <div className="stat-num">{Array.from(new Set(pageViews.map(pv => pv.ip_address))).length}</div>
                      <div className="stat-label">Unique IPs</div>
                    </div>
                    <div className="stat-card green">
                      <div className="stat-icon">📅</div>
                      <div className="stat-num">{viewsTodayCount}</div>
                      <div className="stat-label">Views Today</div>
                    </div>
                    <div className="stat-card teal">
                      <div className="stat-icon">👤</div>
                      <div className="stat-num">{uniqueTodayCount}</div>
                      <div className="stat-label">Unique Today</div>
                    </div>
                    <div className="stat-card purple" style={{ position: "relative" }}>
                      <div style={{ position: "absolute", top: 12, right: 12 }} className="live-indicator-dot" />
                      <div className="stat-icon" style={{ display: "flex", alignItems: "center" }}>📡</div>
                      <div className="stat-num">{activeNowCount}</div>
                      <div className="stat-label" style={{ color: "#22c55e", fontWeight: 700 }}>Active Online</div>
                    </div>
                  </div>

                  {/* Top pages table - Today vs All-time split panel */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16, marginBottom: 20 }}>
                    {/* Today */}
                    <div className="panel">
                      <div className="panel-head">Top Pages Today</div>
                      <div style={{ padding: "20px 22px" }}>
                        {sortedTopPagesToday.length === 0 ? (
                          <div className="empty-msg" style={{ padding: "24px 0" }}>No views recorded today</div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {sortedTopPagesToday.map(([path, count], idx) => (
                              <div key={path} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 8 }}>
                                <span style={{ fontSize: 13, color: "#60a5fa", fontFamily: "monospace" }}>#{idx + 1} {path}</span>
                                <span style={{ fontSize: 12, fontWeight: 800, color: "#f5c518", background: "rgba(245,197,24,0.1)", padding: "2px 8px", borderRadius: 10 }}>{count} views</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* All-time */}
                    <div className="panel">
                      <div className="panel-head">Top Pages All-Time</div>
                      <div style={{ padding: "20px 22px" }}>
                        {sortedTopPagesAllTime.length === 0 ? (
                          <div className="empty-msg" style={{ padding: "24px 0" }}>No views recorded yet</div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {sortedTopPagesAllTime.map(([path, count], idx) => (
                              <div key={path} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 8 }}>
                                <span style={{ fontSize: 13, color: "#a855f7", fontFamily: "monospace" }}>#{idx + 1} {path}</span>
                                <span style={{ fontSize: 12, fontWeight: 800, color: "#f5c518", background: "rgba(245,197,24,0.1)", padding: "2px 8px", borderRadius: 10 }}>{count} views</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mode Selector and Search Bar */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button 
                        onClick={() => setVisitorLogsMode("unique")}
                        style={{
                          padding: "8px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          background: visitorLogsMode === "unique" ? "rgba(245,197,24,0.15)" : "rgba(255,255,255,0.02)",
                          border: `1px solid ${visitorLogsMode === "unique" ? "#f5c518" : "rgba(255,255,255,0.06)"}`,
                          color: visitorLogsMode === "unique" ? "#f5c518" : "rgba(255,255,255,0.5)",
                          transition: "all 0.2s"
                        }}
                      >
                        👤 Unique Visitors Only
                      </button>
                      <button 
                        onClick={() => setVisitorLogsMode("all")}
                        style={{
                          padding: "8px 14px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          background: visitorLogsMode === "all" ? "rgba(245,197,24,0.15)" : "rgba(255,255,255,0.02)",
                          border: `1px solid ${visitorLogsMode === "all" ? "#f5c518" : "rgba(255,255,255,0.06)"}`,
                          color: visitorLogsMode === "all" ? "#f5c518" : "rgba(255,255,255,0.5)",
                          transition: "all 0.2s"
                        }}
                      >
                        📋 All Page Views ({pageViews.length})
                      </button>
                    </div>

                    <div className="search-wrap" style={{ margin: 0, width: "100%", maxWidth: 320 }}>
                      <span className="search-icon">🔍</span>
                      <input className="search-input" placeholder="Search page path, IP, or email..." value={pageViewSearch} onChange={e => setPageViewSearch(e.target.value)} />
                    </div>
                  </div>

                  {/* Visitor Logs Panel */}
                  <div className="panel">
                    <div className="panel-head">
                      {visitorLogsMode === "unique" ? "Unique Visitors List" : "Raw Visitor Logs"}
                    </div>

                    {visitorLogsMode === "unique" ? (() => {
                      // Group pageViews by unique visitor (using email if logged in, otherwise IP)
                      const uniqueMap = new Map<string, {
                        id: string;
                        ip_address: string;
                        email: string | null;
                        user_id: string | null;
                        page_paths: string[];
                        user_agent: string;
                        referrer: string;
                        created_at: string;
                        total_views: number;
                      }>();

                      // pageViews is sorted newest first.
                      pageViews.forEach(pv => {
                        const key = pv.email ? pv.email : pv.ip_address;
                        const existing = uniqueMap.get(key);
                        if (existing) {
                          existing.total_views += 1;
                          if (!existing.page_paths.includes(pv.page_path)) {
                            existing.page_paths.push(pv.page_path);
                          }
                        } else {
                          uniqueMap.set(key, {
                            id: pv.id,
                            ip_address: pv.ip_address,
                            email: pv.email,
                            user_id: pv.user_id,
                            page_paths: [pv.page_path],
                            user_agent: pv.user_agent,
                            referrer: pv.referrer,
                            created_at: pv.created_at,
                            total_views: 1
                          });
                        }
                      });

                      const uniqueList = Array.from(uniqueMap.values()).filter(v => {
                        if (!pageViewSearch) return true;
                        const query = pageViewSearch.toLowerCase();
                        return (
                          v.email?.toLowerCase().includes(query) ||
                          v.ip_address?.includes(query) ||
                          v.page_paths.some(p => p.toLowerCase().includes(query))
                        );
                      });

                      if (uniqueList.length === 0) {
                        return <div className="empty-msg">No matching visitors found</div>;
                      }

                      return (
                        <div style={{ overflowX: "auto" }}>
                          <table className="table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
                            <thead>
                              <tr style={{ background: "rgba(255,255,255,0.02)", textAlign: "left" }}>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Identity</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Recent Paths</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>IP Address</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Device</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Browser</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Views</th>
                                <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Last Active</th>
                              </tr>
                            </thead>
                            <tbody>
                              {uniqueList.map(v => {
                                const ua = v.user_agent || "";
                                let browser = parseBrowser(ua);

                                let device = "Desktop 💻";
                                if (/Mobi|Android|iPhone|iPad/i.test(ua)) {
                                  device = "Mobile 📱";
                                } else if (/Tablet/i.test(ua)) {
                                  device = "Tablet 📟";
                                }

                                const isLive = new Date(v.created_at) >= fiveMinsAgo;

                                return (
                                  <tr key={v.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: isLive ? "rgba(34,197,94,0.015)" : "none" }}>
                                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: v.email ? 700 : 400, color: v.email ? "#4ade80" : "rgba(255,255,255,0.4)" }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        {v.email ? v.email : "Guest Visitor"}
                                        {isLive && <span className="live-indicator-dot" title="Active Online Right Now" />}
                                      </div>
                                    </td>
                                    <td style={{ padding: "14px 16px", fontSize: 13 }}>
                                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                        <span style={{ color: "#60a5fa", fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{v.page_paths[0]}</span>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
                                          {v.page_paths.slice(0, 3).map((path, idx) => (
                                            <span key={path} style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontFamily: "monospace" }}>
                                              {path} {idx < v.page_paths.slice(0, 3).length - 1 && "➔"}
                                            </span>
                                          ))}
                                          {v.page_paths.length > 3 && (
                                            <span 
                                              title={v.page_paths.join(" ➔ ")} 
                                              style={{ fontSize: 9, background: "rgba(245,197,24,0.1)", color: "#f5c518", padding: "1px 4px", borderRadius: 3, cursor: "help", fontWeight: 700 }}
                                            >
                                              +{v.page_paths.length - 3} more
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{v.ip_address}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{device}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 12, color: "rgba(255,255,255,0.4)" }} title={v.user_agent}>{browser}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "#f5c518", fontWeight: 700 }}>{v.total_views}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 11, color: isLive ? "#22c55e" : "rgba(255,255,255,0.25)", fontWeight: isLive ? 600 : 400 }}>
                                      {new Date(v.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      );
                    })() : (
                      <div style={{ overflowX: "auto" }}>
                        <table className="table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
                          <thead>
                            <tr style={{ background: "rgba(255,255,255,0.02)", textAlign: "left" }}>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Identity</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Page Path</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>IP Address</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Device</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Browser</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Referrer</th>
                              <th style={{ padding: "12px 16px", fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pageViews
                              .filter(pv => !pageViewSearch || pv.page_path?.toLowerCase().includes(pageViewSearch.toLowerCase()) || pv.ip_address?.includes(pageViewSearch) || pv.email?.toLowerCase().includes(pageViewSearch.toLowerCase()))
                              .slice(0, 100)
                              .map(pv => {
                                const ua = pv.user_agent || "";
                                let browser = parseBrowser(ua);

                                let device = "Desktop 💻";
                                if (/Mobi|Android|iPhone|iPad/i.test(ua)) {
                                  device = "Mobile 📱";
                                } else if (/Tablet/i.test(ua)) {
                                  device = "Tablet 📟";
                                }

                                const isLive = new Date(pv.created_at) >= fiveMinsAgo;

                                return (
                                  <tr key={pv.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: isLive ? "rgba(34,197,94,0.015)" : "none" }}>
                                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: pv.email ? 700 : 400, color: pv.email ? "#4ade80" : "rgba(255,255,255,0.4)" }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        {pv.email ? pv.email : "Guest Visitor"}
                                        {isLive && <span className="live-indicator-dot" title="Active Online Right Now" />}
                                      </div>
                                    </td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "#60a5fa", fontFamily: "monospace" }}>{pv.page_path}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{pv.ip_address}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{device}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 12, color: "rgba(255,255,255,0.4)" }} title={pv.user_agent}>{browser}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{pv.referrer || "Direct"}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 11, color: isLive ? "#22c55e" : "rgba(255,255,255,0.25)", fontWeight: isLive ? 600 : 400 }}>
                                      {new Date(pv.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

          </main>
        </div>
      </div>

      {/* Floating Real-Time Notifications Overlay */}
      <div style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: 360,
        pointerEvents: "none"
      }}>
        {toasts.map(t => (
          <div 
            key={t.id}
            style={{
              pointerEvents: "all",
              background: t.type === "alarm" 
                ? "linear-gradient(135deg, #ef4444, #991b1b)" 
                : t.type === "success"
                  ? "linear-gradient(135deg, #22c55e, #166534)"
                  : "linear-gradient(135deg, #1e293b, #0f172a)",
              border: `1px solid ${t.type === "alarm" ? "#fecaca" : t.type === "success" ? "#bbf7d0" : "rgba(255,255,255,0.15)"}`,
              borderRadius: 12,
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
              padding: "16px 20px",
              color: "white",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 12,
              animation: "toast-slide-in 0.35s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            <span style={{ fontSize: 18 }}>
              {t.type === "alarm" ? "⏰" : t.type === "success" ? "📞" : "ℹ️"}
            </span>
            <div style={{ flex: 1, lineHeight: 1.4 }}>{t.message}</div>
            <button 
              onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}
              style={{
                background: "none",
                border: "none",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                fontSize: 14,
                padding: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* ── CALLBACK MANAGEMENT MODAL ── */}
      {callbackModal.open && callbackModal.callback && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setCallbackModal({ open: false, callback: null }); }}>
          <div className="modal-box" style={{ maxWidth: 460 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="modal-title" style={{ fontSize: 22 }}>MANAGE <span>LEAD CALLBACK</span></div>
              <button className="btn-action btn-red" style={{ padding: "6px 12px" }} onClick={() => setCallbackModal({ open: false, callback: null })}>✕</button>
            </div>
            
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: 14, marginBottom: 18 }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>Phone number:</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#f5c518" }}>{callbackModal.callback.phone}</div>
              {callbackModal.callback.email && (
                <>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 10, marginBottom: 4 }}>Email:</div>
                  <div style={{ fontSize: 14, color: "white" }}>{callbackModal.callback.email}</div>
                </>
              )}
              {callbackModal.callback.page_url && (
                <>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 10, marginBottom: 4 }}>Requested From page:</div>
                  <div style={{ fontSize: 12, color: "#60a5fa", wordBreak: "break-all" }}>{callbackModal.callback.page_url}</div>
                </>
              )}
            </div>

            <label className="f-label">Call Status</label>
            <select className="f-input" value={callbackStatus} onChange={e => setCallbackStatus(e.target.value)} style={{ background: "#0d1117", color: "white" }}>
              <option value="pending">Pending ⏳</option>
              <option value="called">Called / Contacted 📞</option>
              <option value="no_answer">No Answer 🔇</option>
              <option value="completed">Completed / Converted ✅</option>
              <option value="cancelled">Cancelled ❌</option>
            </select>

            <label className="f-label">Admin Notes (outcome, requirements, etc.)</label>
            <textarea className="f-input" rows={4} placeholder="What did the client say?" value={callbackNotes} onChange={e => setCallbackNotes(e.target.value)} style={{ resize: "none" }} />

            <label className="f-label">⏰ Schedule Callback Reminder (Optional)</label>
            <input type="datetime-local" className="f-input" value={callbackReminder} onChange={e => setCallbackReminder(e.target.value)} />
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginTop: -6, marginBottom: 20 }}>
              If scheduled, you will receive an email notification reminder at this date/time.
            </div>

            <button className="btn-gold-full" disabled={callbackSaving} onClick={saveCallbackLead}>
              {callbackSaving ? "Saving details..." : "💾 Save Callback Details"}
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* PROJECT DETAIL MODAL                                              */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {selectedProject && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setSelectedProject(null); }}>
          <div className="modal-box modal-box-lg">

            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
              <div>
                <div className="modal-title">PROJECT <span>DETAILS</span></div>
                <div className="modal-sub">{selectedProject.title}</div>
              </div>
              <button className="btn-action btn-red" style={{ padding: "6px 12px" }} onClick={() => setSelectedProject(null)}>✕</button>
            </div>

            {/* Locked banner */}
            {selectedProject.is_completed && (
              <div className="locked-banner">
                ✅ Project completed {selectedProject.completed_at ? "on " + new Date(selectedProject.completed_at).toLocaleDateString("en-IN") : ""}
                {profile.role === "super_admin" && (
                  <button className="btn-action btn-gold" style={{ marginLeft: "auto", padding: "5px 12px", fontSize: 10 }} onClick={completeProject}>🔓 Reopen</button>
                )}
              </div>
            )}

            {/* Modal tabs */}
            <div className="proj-modal-tabs">
              {[
                { id: "overview",  label: "Overview",  icon: "📊" },
                { id: "payments",  label: "Payments",  icon: "💳" },
                { id: "features",  label: "Features",  icon: "🔧" },
                { id: "milestones",label: "Milestones", icon: "🏁" },
                { id: "chat",      label: "Chat",      icon: "💬" },
                { id: "completion",label: "Completion", icon: "✅" },
              ].map(t => (
                <button key={t.id} className={`proj-tab ${projectModalTab === t.id ? "active" : ""}`} onClick={() => setProjectModalTab(t.id)}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* ── Overview Tab ── */}
            {projectModalTab === "overview" && (
              <div>
                <div className="totals-row">
                  <div className="total-box highlight">
                    <div className="total-val" style={{ color: "#f5c518" }}>{fmt(Number(selectedProject.total_price) || 0)}</div>
                    <div className="total-lbl">Total Price</div>
                  </div>
                  <div className="total-box">
                    <div className="total-val" style={{ color: "#22c55e" }}>{fmt(selTotalPaid)}</div>
                    <div className="total-lbl">Total Paid</div>
                  </div>
                  <div className="total-box">
                    <div className="total-val" style={{ color: selRemaining > 0 ? "#f97316" : "#10b981" }}>{fmt(selRemaining)}</div>
                    <div className="total-lbl">Remaining</div>
                  </div>
                </div>

                {profile.role === "super_admin" && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "rgba(245,197,24,0.06)",
                    border: "1px solid rgba(245,197,24,0.15)",
                    borderRadius: 8,
                    padding: "10px 14px",
                    marginBottom: 16,
                    marginTop: 10
                  }}>
                    <input
                      type="checkbox"
                      id="price_locked_toggle"
                      checked={selectedProject.price_locked || false}
                      onChange={async (e) => {
                        const isChecked = e.target.checked;
                        setSelectedProject({ ...selectedProject, price_locked: isChecked });
                        const { error } = await supabase
                          .from("projects")
                          .update({ price_locked: isChecked })
                          .eq("id", selectedProject.id);
                        if (!error) {
                          loadAdminData();
                        } else {
                          alert("❌ " + error.message);
                        }
                      }}
                      style={{ width: "auto", margin: 0, cursor: "pointer", accentColor: "#f5c518" }}
                    />
                    <label htmlFor="price_locked_toggle" style={{ color: "#f5c518", fontSize: 12, fontWeight: 700, cursor: "pointer", userSelect: "none" }}>
                      🔒 Lock pricing and project details for ordinary Admins
                    </label>
                  </div>
                )}

                {isLocked && selectedProject.price_locked && (
                  <div style={{
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.25)",
                    borderRadius: 8,
                    padding: "10px 14px",
                    color: "#ef4444",
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 16,
                    marginTop: 10,
                    textAlign: "center"
                  }}>
                    🔒 Pricing and edits are locked by Super Admin
                  </div>
                )}

                <label className="f-label">Project Title</label>
                <input className="f-input" value={selectedProject.title || ""} disabled={isLocked}
                  onChange={e => setSelectedProject({ ...selectedProject, title: e.target.value })} />

                <div className="f-row">
                  <div>
                    <label className="f-label">Status</label>
                    <select className="f-select" value={selectedProject.status || "planning"} disabled={isLocked}
                      onChange={e => setSelectedProject({ ...selectedProject, status: e.target.value })}>
                      {PROJECT_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="f-label">Total Price (₹)</label>
                    <input className="f-input" type="number" value={selectedProject.total_price || ""} disabled={isLocked}
                      onChange={e => setSelectedProject({ ...selectedProject, total_price: e.target.value })} />
                  </div>
                </div>

                <label className="f-label">Progress: {selectedProject.progress || 0}%</label>
                <div className="progress-track" style={{ marginBottom: 8 }}>
                  <div className="progress-fill" style={{ width: `${selectedProject.progress || 0}%` }} />
                </div>
                {/* <input type="range" min={0} max={100} value={selectedProject.progress || 0} disabled={isLocked}
                  className="progress-slider" style={{ width: "100%", marginBottom: 10 }}
                  onChange={e => setSelectedProject({ ...selectedProject, progress: Number(e.target.value) })} /> */}
                  <div style={{ marginTop: 12 }}>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={selectedProject.progress || 0}
                      disabled={isLocked}
                      className="progress-slider"
                      onChange={async (e) => {
                        const newProgress = Number(e.target.value);

                        setSelectedProject({
                          ...selectedProject,
                          progress: newProgress,
                          progress_mode: "manual"
                        });

                        await supabase
                          .from("projects")
                          .update({
                            progress: newProgress,
                            progress_mode: "manual"
                          })
                          .eq("id", selectedProject.id);

                        if (newProgress === 100) {
                          await supabase.from("projects").update({
                            status: "completed",
                            is_completed: true,
                            completed_at: new Date().toISOString()
                          }).eq("id", selectedProject.id);
                        }

                        if (newProgress < 100) {
                          await supabase.from("projects").update({
                            is_completed: false
                          }).eq("id", selectedProject.id);
                        }
                      }}
                    />
                  </div>
                  <button
                    className="btn-action btn-blue"
                    style={{ marginTop: 8 }}
                    onClick={async () => {
                      await supabase
                        .from("projects")
                        .update({ progress_mode: "auto" })
                        .eq("id", selectedProject.id);

                      loadAdminData();
                    }}
                  >
                    🔄 Switch Back to Auto
                  </button>

                <button className="btn-gold-full" disabled={isLocked} onClick={saveProjectOverview}>💾 Save Overview</button>
              </div>
            )}

            {/* ── Payments Tab ── */}
            {projectModalTab === "payments" && (
              <div>
                <div className="totals-row">
                  <div className="total-box highlight">
                    <div className="total-val" style={{ color: "#f5c518" }}>{fmt(Number(selectedProject.total_price) || 0)}</div>
                    <div className="total-lbl">Total Price</div>
                  </div>
                  <div className="total-box">
                    <div className="total-val" style={{ color: "#22c55e" }}>{fmt(selTotalPaid)}</div>
                    <div className="total-lbl">Paid</div>
                  </div>
                  <div className="total-box">
                    <div className="total-val" style={{ color: selRemaining > 0 ? "#f97316" : "#10b981" }}>{fmt(selRemaining)}</div>
                    <div className="total-lbl">Remaining</div>
                  </div>
                </div>

                {!isLocked && (
                  <div style={{ background: "rgba(34,197,94,0.04)", border: "1px solid rgba(34,197,94,0.12)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                    <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(34,197,94,0.6)", marginBottom: 14 }}>Add Payment</div>
                    <div className="f-row">
                      <div>
                        <label className="f-label">Amount (₹)</label>
                        <input className="f-input" type="number" min={1} placeholder="0" value={paymentForm.amount}
                          onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
                      </div>
                      <div>
                        <label className="f-label">Payment Type</label>
                        <select className="f-select" value={paymentForm.payment_type}
                          onChange={e => setPaymentForm({ ...paymentForm, payment_type: e.target.value })}>
                          <option value="bank_transfer">Bank Transfer</option>
                          <option value="upi">UPI</option>
                          <option value="cash">Cash</option>
                          <option value="cheque">Cheque</option>
                          <option value="card">Card</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="f-row">
                      <div>
                        <label className="f-label">Receipt Number</label>
                        <input className="f-input" placeholder="Optional" value={paymentForm.receipt_number}
                          onChange={e => setPaymentForm({ ...paymentForm, receipt_number: e.target.value })} />
                      </div>
                      <div>
                        <label className="f-label">Note</label>
                        <input className="f-input" placeholder="e.g. Advance payment" value={paymentForm.note}
                          onChange={e => setPaymentForm({ ...paymentForm, note: e.target.value })} />
                      </div>
                    </div>
                    <button className="btn-action btn-green" style={{ width: "100%", padding: 11, justifyContent: "center" }} onClick={addPayment}>
                      ➕ Record Payment
                    </button>
                  </div>
                )}

                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 12 }}>
                  Payment History ({selProjectPayments.length})
                </div>
                {selProjectPayments.length === 0 && <div className="empty-msg" style={{ padding: "24px 0" }}>No payments recorded yet</div>}
                <div className="scroll-area">
                  {selProjectPayments.map(pay => (
                    <div key={pay.id} className="payment-row">
                      <div>
                        <div className="payment-amount">{fmt(Number(pay.amount))}</div>
                        <div className="payment-meta">
                          {pay.payment_type} {pay.receipt_number ? `· #${pay.receipt_number}` : ""}
                          {pay.note ? ` · ${pay.note}` : ""}
                        </div>
                        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.18)", marginTop: 2 }}>
                          {new Date(pay.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", padding: "3px 8px", borderRadius: 4, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", color: "#4ade80" }}>
                        PAID
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Features Tab ── */}
            {projectModalTab === "features" && (
              <div>
                <div style={{ background: "rgba(168,85,247,0.04)", border: "1px solid rgba(168,85,247,0.12)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                  <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(168,85,247,0.6)", marginBottom: 14 }}>Add Feature Change</div>
                  <label className="f-label">Feature Name</label>
                  <input className="f-input" placeholder="e.g. Add payment gateway" value={featureForm.name} disabled={isLocked}
                    onChange={e => setFeatureForm({ ...featureForm, name: e.target.value })} />
                  <div className="f-row">
                    <div>
                      <label className="f-label">Cost Change (₹)</label>
                      <input className="f-input" type="number" min={0} placeholder="0" value={featureForm.cost_change} disabled={isLocked}
                        onChange={e => setFeatureForm({ ...featureForm, cost_change: e.target.value })} />
                    </div>
                    <div>
                      <label className="f-label">Change Type</label>
                      <select className="f-select" value={featureForm.change_type} disabled={isLocked}
                        onChange={e => setFeatureForm({ ...featureForm, change_type: e.target.value })}>
                        <option value="add">Add Feature (+cost)</option>
                        <option value="remove">Remove Feature (-cost)</option>
                        <option value="modify">Modify (no cost change)</option>
                      </select>
                    </div>
                  </div>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "rgba(255,255,255,0.4)", cursor: "pointer", marginBottom: 12 }}>
                    <input type="checkbox" checked={featureForm.approved_by_user} disabled={isLocked}
                      onChange={e => setFeatureForm({ ...featureForm, approved_by_user: e.target.checked })}
                      style={{ accentColor: "#f5c518" }} />
                    Approved by client
                  </label>
                  <button className="btn-action btn-purple" style={{ width: "100%", padding: 11 }} disabled={isLocked} onClick={addFeatureChange}>
                    ➕ Add Feature Change
                  </button>
                </div>

                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 12 }}>
                  Feature History ({selProjectFeatures.length})
                </div>
                {selProjectFeatures.length === 0 && <div className="empty-msg" style={{ padding: "24px 0" }}>No feature changes yet</div>}
                <div className="scroll-area">
                  {selProjectFeatures.map(fc => (
                    <div key={fc.id} className="feature-row">
                      <div>
                        <div className="feature-name">{fc.name}</div>
                        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", marginTop: 2 }}>
                          {fc.change_type} · {fc.approved_by_user ? "✅ Approved" : "⏳ Pending approval"} · {new Date(fc.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </div>
                      </div>
                      <div className="feature-cost" style={{ color: Number(fc.cost_change) >= 0 ? "#22c55e" : "#f87171" }}>
                        {Number(fc.cost_change) >= 0 ? "+" : ""}{fmt(Number(fc.cost_change) || 0)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Milestones Tab ── */}
            {projectModalTab === "milestones" && (
              <div>
                {!isLocked && (
                  <div style={{ background: "rgba(6,182,212,0.04)", border: "1px solid rgba(6,182,212,0.12)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                    <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(6,182,212,0.6)", marginBottom: 14 }}>Add Milestone</div>
                    <label className="f-label">Milestone Title</label>
                    <input className="f-input" placeholder="e.g. Design mockups approved" value={milestoneForm.title}
                      onChange={e => setMilestoneForm({ ...milestoneForm, title: e.target.value })} />
                    <div className="f-row">
                      <div>
                        <label className="f-label">Due Date</label>
                        <input className="f-input" type="date" value={milestoneForm.due_date}
                          onChange={e => setMilestoneForm({ ...milestoneForm, due_date: e.target.value })} />
                      </div>
                      <div>
                        <label className="f-label">Description</label>
                        <input className="f-input" placeholder="Optional" value={milestoneForm.description}
                          onChange={e => setMilestoneForm({ ...milestoneForm, description: e.target.value })} />
                      </div>
                    </div>
                    <button className="btn-action btn-teal" style={{ width: "100%", padding: 11 }} onClick={addMilestone}>
                      ➕ Add Milestone
                    </button>
                  </div>
                )}

                {/* Progress auto summary */}
                {selProjectMilestones.length > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", marginBottom: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.round((selProjectMilestones.filter(m => m.completed).length / selProjectMilestones.length) * 100)}%` }} />
                      </div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#f5c518", whiteSpace: "nowrap" }}>
                      {selProjectMilestones.filter(m => m.completed).length}/{selProjectMilestones.length} Done
                    </div>
                  </div>
                )}

                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 12 }}>
                  Milestones ({selProjectMilestones.length})
                </div>
                {selProjectMilestones.length === 0 && <div className="empty-msg" style={{ padding: "24px 0" }}>No milestones yet</div>}
                <div className="scroll-area">
                  {selProjectMilestones.map(m => (
                    <div key={m.id} className="milestone-row">
                      <button className={`milestone-check ${m.completed ? "done" : ""}`} onClick={() => toggleMilestone(m)}>
                        {m.completed ? "✓" : ""}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div className={`milestone-title ${m.completed ? "done" : ""}`}>{m.title}</div>
                        {m.description && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{m.description}</div>}
                      </div>
                      {m.due_date && (
                        <div className="milestone-due">
                          📅 {new Date(m.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Chat Tab ── */}
            {projectModalTab === "chat" && (
              <div>
                <div style={{ display: "flex", flexDirection: "column", gap: 0, marginBottom: 16, maxHeight: 360, overflowY: "auto", paddingRight: 4 }}
                  className="scroll-area">
                  {selProjectMessages.length === 0 && <div className="empty-msg" style={{ padding: "24px 0" }}>No messages yet</div>}
                  {selProjectMessages.map(m => {
                    const isAdmin = m.sender_type === "admin" || m.sender === "admin";
                    return (
                      <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: isAdmin ? "flex-end" : "flex-start", marginBottom: 10 }}>
                        <div className={`msg-bubble ${isAdmin ? "msg-admin" : "msg-user"}`}>
                          <div className="msg-sender" style={{ color: isAdmin ? "#f5c518" : "rgba(255,255,255,0.4)" }}>
                            {isAdmin ? "Admin" : (m.sender || "Client")}
                          </div>
                          {m.message}
                          {!m.seen && !isAdmin && (
                            <span style={{ fontSize: 9, background: "rgba(59,130,246,0.2)", color: "#60a5fa", padding: "2px 6px", borderRadius: 4, marginLeft: 6, fontWeight: 800 }}>NEW</span>
                          )}
                          <div className="msg-time">{new Date(m.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button className="btn-action btn-purple" style={{ width: "100%", padding: 11 }} onClick={sendAdminMessage}>
                  ➕ Send Reply to Client
                </button>
              </div>
            )}

            {/* ── Completion Tab ── */}
            {projectModalTab === "completion" && (
              <div>
                <div style={{ textAlign: "center", padding: "20px 0 28px" }}>
                  <div style={{ fontSize: 64, marginBottom: 16 }}>{selectedProject.is_completed ? "✅" : "🚀"}</div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: selectedProject.is_completed ? "#10b981" : "white", marginBottom: 8 }}>
                    {selectedProject.is_completed ? "PROJECT COMPLETED" : "MARK AS COMPLETED"}
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 24, maxWidth: 380, margin: "0 auto 24px" }}>
                    {selectedProject.is_completed
                      ? `Completed on ${selectedProject.completed_at ? new Date(selectedProject.completed_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—"}`
                      : "Once marked complete, editing is locked. Only Super Admin can reopen."}
                  </div>

                  {/* Final summary */}
                  <div className="totals-row" style={{ marginBottom: 24 }}>
                    <div className="total-box">
                      <div className="total-val" style={{ color: "#f5c518" }}>{fmt(Number(selectedProject.total_price) || 0)}</div>
                      <div className="total-lbl">Total Value</div>
                    </div>
                    <div className="total-box">
                      <div className="total-val" style={{ color: "#22c55e" }}>{fmt(selTotalPaid)}</div>
                      <div className="total-lbl">Collected</div>
                    </div>
                    <div className="total-box">
                      <div className="total-val" style={{ color: selRemaining > 0 ? "#f97316" : "#10b981" }}>{fmt(selRemaining)}</div>
                      <div className="total-lbl">Outstanding</div>
                    </div>
                  </div>

                  {!selectedProject.is_completed && (
                    <button className="btn-gold-full" onClick={completeProject} style={{ maxWidth: 300, margin: "0 auto" }}>
                      ✅ Complete Project
                    </button>
                  )}
                  {selectedProject.is_completed && profile.role === "super_admin" && (
                    <button className="btn-action btn-gold" style={{ padding: "12px 24px" }} onClick={completeProject}>
                      🔓 Reopen Project
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ── ROLE MODAL ── */}
      {roleModal.open && roleModal.user && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setRoleModal({ open: false, user: null }); }}>
          <div className="modal-box">
            <div className="modal-title">CHANGE <span>ROLE</span></div>
            <div className="modal-sub">Updating: <strong style={{ color: "white" }}>{roleModal.user.name || roleModal.user.email}</strong></div>
            <div className="role-options">
              {[
                { value: "user",  dot: "rgba(255,255,255,0.3)", name: "User",  desc: "Standard access — submit project requests" },
                { value: "admin", dot: "#f5c518",               name: "Admin", desc: "Manage inquiries, pricing, and blog posts" },
              ].map(r => (
                <div key={r.value} className={`role-option ${selectedRole === r.value ? "selected" : ""}`} onClick={() => setSelectedRole(r.value)}>
                  <div className="role-dot" style={{ background: r.dot }} />
                  <div><div className="role-option-name">{r.name}</div><div className="role-option-desc">{r.desc}</div></div>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-confirm" onClick={changeUserRole}>Confirm Change →</button>
              <button className="btn-cancel-modal" onClick={() => setRoleModal({ open: false, user: null })}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── STATUS MODAL ── */}
      {statusModal.open && statusModal.inquiry && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setStatusModal({ open: false, inquiry: null }); }}>
          <div className="modal-box" style={{ maxWidth: 520 }}>
            <div className="modal-title">UPDATE <span>STATUS</span></div>
            <div className="modal-sub">{statusModal.inquiry.name} · {statusModal.inquiry.business_type}</div>
            <div className="stage-grid">
              {PROJECT_STAGES.filter(s => s.value !== "converted").map(s => (
                <div key={s.value} className={`stage-option ${selectedStatus === s.value ? "selected" : ""}`}
                  style={selectedStatus === s.value ? { borderColor: s.color, background: `${s.color}10` } : {}}
                  onClick={() => setSelectedStatus(s.value)}>
                  <span style={{ fontSize: 18 }}>{s.icon}</span>
                  <div>
                    <div className="stage-option-label">{s.label}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", marginTop: 1 }}>{s.value}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-confirm" onClick={async () => { await updateStatus(statusModal.inquiry.id, selectedStatus); setStatusModal({ open: false, inquiry: null }); }}>Apply Status →</button>
              <button className="btn-cancel-modal" onClick={() => setStatusModal({ open: false, inquiry: null })}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
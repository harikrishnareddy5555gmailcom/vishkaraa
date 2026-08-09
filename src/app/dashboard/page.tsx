"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useHaptics } from "@/hooks/useHaptics";

const PROJECT_STAGES = [
  { value: "planning", label: "Planning", color: "#f5c518", icon: "📝" },
  { value: "design", label: "Design", color: "#a855f7", icon: "🎨" },
  { value: "development", label: "Development", color: "#06b6d4", icon: "💻" },
  { value: "review", label: "Review", color: "#f97316", icon: "👁" },
  { value: "completed", label: "Completed", color: "#10b981", icon: "✅" },
  { value: "on_hold", label: "On Hold", color: "#6b7280", icon: "⏸" },
];

const PROJECT_STATUS_OPTIONS = [
  { value: "planning",  label: "Planning",  color: "#f5c518" },
  { value: "active",    label: "Active",    color: "#3b82f6" },
  { value: "review",    label: "Review",    color: "#f97316" },
  { value: "completed", label: "Completed", color: "#10b981" },
  { value: "on_hold",   label: "On Hold",   color: "#6b7280" },
];

export default function Dashboard() {
  const router = useRouter();

  const [loading, setLoading]     = useState(true);
  const [user, setUser]           = useState<any>(null);
  const [profile, setProfile]     = useState<any>(null);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [projects, setProjects]   = useState<any[]>([]);
  const [payments, setPayments]   = useState<any[]>([]);
  const [featureChanges, setFeatureChanges] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [messages, setMessages]   = useState<any[]>([]);

  const [showForm, setShowForm]   = useState(false);
  const [formData, setFormData]   = useState({ business_type: "", budget_range: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");

  const [passwordValue, setPasswordValue] = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [projTab, setProjTab]       = useState("overview");
  const [newMessage, setNewMessage] = useState("");

  // Reminders states
  const [reminders, setReminders] = useState<any[]>([]);
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderDueDate, setNewReminderDueDate] = useState("");

  const { triggerRipple } = useHaptics();
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadData = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) { router.push("/login"); return; }
      setUser(authUser);

      const { data: profileData } = await supabase
        .from("profiles").select("*").eq("id", authUser.id).maybeSingle();
      setProfile(profileData);

      const { data: userInquiries } = await supabase
        .from("inquiries").select("*")
        .or(`user_id.eq.${authUser.id},email.eq.${authUser.email}`)
        .order("created_at", { ascending: false });
      setInquiries(userInquiries || []);

      const { data: userProjects } = await supabase
        .from("projects").select("*")
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false });
      setProjects(userProjects || []);

      if (userProjects && userProjects.length > 0) {
        const ids = userProjects.map((p: any) => p.id);
        const [{ data: pays }, { data: fcs }, { data: mils }, { data: msgs }, { data: rems }] = await Promise.all([
          supabase.from("project_payments").select("*").in("project_id", ids).order("created_at", { ascending: false }),
          supabase.from("project_feature_changes").select("*").in("project_id", ids).order("created_at", { ascending: false }),
          supabase.from("project_milestones").select("*").in("project_id", ids).order("due_date", { ascending: true }),
          supabase.from("project_messages").select("*").in("project_id", ids).order("created_at", { ascending: true }),
          supabase.from("project_reminders").select("*").in("project_id", ids).order("created_at", { ascending: true }),
        ]);
        setPayments(pays || []);
        setFeatureChanges(fcs || []);
        setMilestones(mils || []);
        setMessages(msgs || []);
        setReminders(rems || []);
      }
    } catch (err) {
      console.error("Load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const getProjectTotalPaid = (projectId: string) =>
    payments.filter(p => p.project_id === projectId).reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const getProjectRemaining = (project: any) =>
    Math.max(0, (Number(project.total_price) || 0) - getProjectTotalPaid(project.id));

  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");

  const totalRevenue = projects.reduce((s, p) => s + getProjectTotalPaid(p.id), 0);
  const totalPending = projects.reduce((s, p) => s + getProjectRemaining(p), 0);
  const totalValue   = projects.reduce((s, p) => s + (Number(p.total_price) || 0), 0);

  const filteredInquiries = activeFilter === "all"
    ? inquiries
    : inquiries.filter(i => i.status === activeFilter);

  const getStage = (status: string) => PROJECT_STAGES.find(s => s.value === status) || PROJECT_STAGES[0];

  const selPayments   = selectedProject ? payments.filter(p => p.project_id === selectedProject.id)       : [];
  const selFeatures   = selectedProject ? featureChanges.filter(f => f.project_id === selectedProject.id) : [];
  const selMilestones = selectedProject ? milestones.filter(m => m.project_id === selectedProject.id)     : [];
  const selMessages   = selectedProject ? messages.filter(m => m.project_id === selectedProject.id)       : [];
  const selReminders  = selectedProject ? reminders.filter(r => r.project_id === selectedProject.id)      : [];
  const selTotalPaid  = selPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const selRemaining  = selectedProject ? Math.max(0, (Number(selectedProject.total_price) || 0) - selTotalPaid) : 0;

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const inquiryData = {
        name: profile?.name || "Dashboard User",
        email: user?.email || "",
        phone: profile?.phone || "",
        business_type: formData.business_type,
        budget_range:  formData.budget_range,
        description:   formData.description,
        status:        "new",
        user_id:       user?.id,
      };
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(inquiryData) });
      if (!response.ok) {
        const { error } = await supabase.from("inquiries").insert(inquiryData);
        if (error) { alert(`❌ ${error.message}`); setSubmitting(false); return; }
      }
      setShowForm(false);
      setFormData({ business_type: "", budget_range: "", description: "" });
      loadData();
    } catch { alert("❌ Network error"); }
    setSubmitting(false);
  };

  const handleChangePassword = async () => {
    if (!passwordValue || passwordValue.length < 6) { alert("Password must be at least 6 characters"); return; }
    setPasswordSaving(true);
    const { error } = await supabase.auth.updateUser({ password: passwordValue });
    setPasswordSaving(false);
    if (error) { alert(error.message); } else { alert("✅ Password updated!"); setPasswordValue(""); }
  };

  const sendMessage = async () => {
    if (!selectedProject || !newMessage.trim()) return;
    setSendingMsg(true);
    await supabase.from("project_messages").insert({
      project_id:  selectedProject.id,
      sender:      profile?.name || user?.email || "Client",
      sender_type: "user",
      message:     newMessage.trim(),
      seen:        false,
    });
    setNewMessage("");
    loadData();
    setSendingMsg(false);
  };

  const openProject = (p: any) => {
    setSelectedProject(p);
    setProjTab("overview");
    supabase.from("project_messages").update({ seen: true }).eq("project_id", p.id).eq("sender_type", "admin");
  };

  const addReminder = async () => {
    if (!selectedProject || !newReminderTitle.trim()) return;
    const { data, error } = await supabase
      .from("project_reminders")
      .insert({
        project_id: selectedProject.id,
        user_id: user.id,
        title: newReminderTitle.trim(),
        due_date: newReminderDueDate ? new Date(newReminderDueDate).toISOString() : null,
        is_completed: false,
      })
      .select()
      .single();

    if (!error && data) {
      setReminders([...reminders, data]);
      setNewReminderTitle("");
      setNewReminderDueDate("");
    } else if (error) {
      alert("❌ " + error.message);
    }
  };

  const toggleReminder = async (reminder: any) => {
    const { error } = await supabase
      .from("project_reminders")
      .update({ is_completed: !reminder.is_completed })
      .eq("id", reminder.id);

    if (!error) {
      setReminders(reminders.map(r => r.id === reminder.id ? { ...r, is_completed: !r.is_completed } : r));
    }
  };

  const deleteReminder = async (id: string) => {
    const { error } = await supabase
      .from("project_reminders")
      .delete()
      .eq("id", id);

    if (!error) {
      setReminders(reminders.filter(r => r.id !== id));
    }
  };

  if (loading) return <Loader />;

  const totalProjects   = inquiries.length;
  const inProgressCount = projects.filter(p =>["planning","design","development","review"].includes(p.status)).length;
  const completedCount  = inquiries.filter(i => i.status === "completed").length;
  const unreadMessages  = messages.filter(m => m.sender_type === "admin" && !m.seen).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .dash-root { font-family: 'Outfit', sans-serif; min-height: 100vh; background: #020408; color: white; }
        .grid-bg { background-image: linear-gradient(rgba(245,197,24,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(245,197,24,0.018) 1px, transparent 1px); background-size: 65px 65px; }
        .orb { position: fixed; border-radius: 50%; filter: blur(100px); pointer-events: none; z-index: 0; }
        .top-nav { position: sticky; top: 0; z-index: 100; background: rgba(2,4,8,0.88); backdrop-filter: blur(24px); border-bottom: 1px solid rgba(245,197,24,0.08); padding: 0 32px; height: 68px; display: flex; align-items: center; justify-content: space-between; }
        .nav-brand { font-family: 'Bebas Neue', sans-serif; font-size: 24px; color: white; letter-spacing: 0.06em; }
        .nav-brand span { color: #f5c518; }
        .nav-right { display: flex; align-items: center; gap: 14px; }
        .avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #f5c518, #ff9500); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px; color: #020408; flex-shrink: 0; }
        .logout-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #f87171; font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 8px 18px; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
        .logout-btn:hover { background: rgba(239,68,68,0.2); }
        .notif-btn { position: relative; width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; font-size: 16px; cursor: pointer; }
        .notif-dot { position: absolute; top: 4px; right: 4px; width: 8px; height: 8px; border-radius: 50%; background: #f97316; border: 2px solid #020408; }
        .dash-layout { position: relative; z-index: 1; max-width: 1300px; margin: 0 auto; padding: 36px 32px; display: grid; grid-template-columns: 280px 1fr; gap: 26px; align-items: start; }

        @media (max-width: 900px) {
          .dash-layout {
            grid-template-columns: 1fr;
            padding: 20px 16px;
          }
        }
        @media (max-width: 900px) {
          .top-nav {
            padding: 0 16px;
          }
        }

        .sidebar { display: flex; flex-direction: column; gap: 16px; }
        @media (min-width: 901px) {
          .sidebar {
            position: sticky;
            top: 84px;
          }
        }
        .panel { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.09); border-radius: 16px; overflow: hidden; }
        .panel-head { padding: 16px 22px 14px; border-bottom: 1px solid rgba(245,197,24,0.06); font-size: 10px; font-weight: 900; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(245,197,24,0.55); }
        .panel-body { padding: 20px 22px; }
        .profile-avatar { width: 66px; height: 66px; border-radius: 16px; background: linear-gradient(135deg, #f5c518, #ff9500); display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: 30px; color: #020408; margin-bottom: 16px; }
        .profile-name { font-weight: 700; font-size: 17px; color: white; margin-bottom: 2px; }
        .profile-email { font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 12px; word-break: break-all; }
        .role-badge { display: inline-block; font-size: 9px; font-weight: 900; letter-spacing: 0.18em; text-transform: uppercase; color: #f5c518; background: rgba(245,197,24,0.1); border: 1px solid rgba(245,197,24,0.2); padding: 4px 10px; border-radius: 4px; }
        .info-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: rgba(255,255,255,0.28); font-weight: 600; flex-shrink: 0; }
        .info-val { color: rgba(255,255,255,0.7); word-break: break-all; }
        .fin-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .fin-row:last-child { border-bottom: none; }
        .fin-label { font-size: 12px; color: rgba(255,255,255,0.3); font-weight: 600; }
        .fin-val { font-family: 'Bebas Neue', sans-serif; font-size: 20px; }
        .pass-wrap { position: relative; }
        .pass-input { width: 100%; padding: 11px 40px 11px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.1); border-radius: 8px; color: white; font-family: 'Outfit', sans-serif; font-size: 14px; outline: none; transition: all 0.3s; margin-bottom: 10px; }
        .pass-input:focus { border-color: rgba(245,197,24,0.4); }
        .pass-input::placeholder { color: rgba(255,255,255,0.18); }
        .eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-56%); background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.22); font-size: 14px; }
        .eye-btn:hover { color: #f5c518; }
        .btn-gold { width: 100%; padding: 12px; background: #f5c518; color: #020408; font-family: 'Outfit', sans-serif; font-weight: 900; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; border: none; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .btn-gold:hover { transform: translateY(-1px); box-shadow: 0 12px 30px rgba(245,197,24,0.35); }
        .btn-gold:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
        .main-content { display: flex; flex-direction: column; gap: 22px; }
        .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .stat-card { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.07); border-radius: 14px; padding: 22px 18px; position: relative; overflow: hidden; transition: all 0.3s; }
        .stat-card:hover { border-color: rgba(245,197,24,0.2); transform: translateY(-4px); }
        .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; }
        .stat-card.gold::before { background: linear-gradient(90deg, #f5c518, transparent); }
        .stat-card.blue::before { background: linear-gradient(90deg, #3b82f6, transparent); }
        .stat-card.teal::before { background: linear-gradient(90deg, #10b981, transparent); }
        .stat-card.orange::before { background: linear-gradient(90deg, #f97316, transparent); }
        .stat-num { font-family: 'Bebas Neue', sans-serif; font-size: 48px; line-height: 1; margin-bottom: 4px; }
        .stat-card.gold .stat-num { color: #f5c518; }
        .stat-card.blue .stat-num { color: #3b82f6; }
        .stat-card.teal .stat-num { color: #10b981; }
        .stat-card.orange .stat-num { color: #f97316; }
        .stat-label { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.24); }
        .tab-row { display: flex; gap: 0; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 4px; margin-bottom: 20px; overflow-x: auto; }
        .tab-pill { flex-shrink: 0; padding: 8px 18px; border-radius: 7px; border: none; background: none; color: rgba(255,255,255,0.3); font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .tab-pill.active { background: rgba(245,197,24,0.12); color: #f5c518; border: 1px solid rgba(245,197,24,0.2); }
        .tab-pill:hover:not(.active) { background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.6); }
        .new-req-btn { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 16px 32px; background: linear-gradient(135deg, rgba(245,197,24,0.1), rgba(245,197,24,0.05)); border: 1px solid rgba(245,197,24,0.22); border-radius: 12px; color: #f5c518; font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: all 0.3s; width: 100%; }
        .new-req-btn:hover { background: #f5c518; color: #020408; transform: translateY(-2px); box-shadow: 0 16px 40px rgba(245,197,24,0.28); }
        .section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .section-title { font-family: 'Bebas Neue', sans-serif; font-size: 34px; color: white; }
        .section-title span { color: #f5c518; }
        .count-badge { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); padding: 4px 12px; border-radius: 20px; }
        .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
        .proj-card { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px solid rgba(245,197,24,0.07); border-radius: 16px; padding: 22px; transition: all 0.3s; position: relative; overflow: hidden; cursor: pointer; }
        .proj-card:hover { border-color: rgba(245,197,24,0.25); transform: translateY(-5px); box-shadow: 0 24px 50px rgba(0,0,0,0.5); }
        .proj-card.has-project { border-color: rgba(59,130,246,0.15); }
        .proj-card.has-project:hover { border-color: rgba(59,130,246,0.35); }
        .proj-card.completed-card { border-color: rgba(16,185,129,0.15); }
        .proj-status-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .proj-status-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 9px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; padding: 5px 12px; border-radius: 20px; }
        .proj-date-badge { font-size: 10px; color: rgba(255,255,255,0.2); font-weight: 600; }
        .proj-budget { font-family: 'Bebas Neue', sans-serif; font-size: 30px; color: white; margin-bottom: 6px; }
        .proj-type { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(245,197,24,0.5); margin-bottom: 10px; }
        .proj-desc { font-size: 13px; color: rgba(255,255,255,0.38); line-height: 1.65; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 14px; }
        .proj-fin { display: grid; grid-template-columns: repeat(3,1fr); gap: 6px; margin-bottom: 14px; }
        .proj-fin-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 8px 10px; }
        .proj-fin-val { font-family: 'Bebas Neue', sans-serif; font-size: 16px; }
        .proj-fin-lbl { font-size: 8px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-top: 2px; }
        .prog-track { height: 5px; background: rgba(255,255,255,0.05); border-radius: 10px; overflow: hidden; margin-bottom: 6px; }
        .prog-fill { height: 100%; background: linear-gradient(90deg, #f5c518, #f97316); border-radius: 10px; transition: width 0.5s; }
        .proj-track { display: flex; align-items: center; gap: 3px; flex-wrap: wrap; }
        .track-dot { width: 6px; height: 6px; border-radius: 50%; transition: all 0.3s; }
        .open-hint { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 14px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.2); padding: 8px; border-top: 1px solid rgba(255,255,255,0.04); transition: color 0.2s; }
        .proj-card:hover .open-hint { color: rgba(245,197,24,0.6); }
        .unread-dot { width: 8px; height: 8px; border-radius: 50%; background: #f97316; flex-shrink: 0; }
        .empty-state { background: linear-gradient(145deg, rgba(13,17,23,0.95), rgba(8,12,18,0.98)); border: 1px dashed rgba(245,197,24,0.1); border-radius: 18px; padding: 60px 32px; text-align: center; }
        .empty-icon { width: 72px; height: 72px; border-radius: 18px; background: rgba(245,197,24,0.05); border: 1px solid rgba(245,197,24,0.1); display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 20px; }
        .empty-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: white; margin-bottom: 8px; }
        .empty-sub { font-size: 14px; color: rgba(255,255,255,0.24); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(16px); z-index: 200; display: flex; align-items: flex-start; justify-content: center; padding: 24px; animation: fade-in 0.2s ease; overflow-y: auto; }
        @media (max-width: 600px) {.modal-overlay {padding: 12px;}}
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .modal-card { background: linear-gradient(145deg, #0d1117, #0a0f18); border: 1px solid rgba(245,197,24,0.15); border-radius: 22px; padding: 36px; width: 100%; max-width: 640px; animation: slide-up 0.28s ease; position: relative; margin: auto; }
        @media (max-width: 600px) {.modal-card {padding: 20px 16px;border-radius: 16px;}}
        .modal-card::before { content: ''; position: absolute; top: 0; left: 12%; right: 12%; height: 1px; background: linear-gradient(90deg, transparent, rgba(245,197,24,0.4), transparent); }
        @keyframes slide-up { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .modal-title { font-family: 'Bebas Neue', sans-serif; font-size: 34px; color: white; }
        @media (max-width: 600px) {.modal-title {font-size: 26px;}}
        .modal-title span { color: #f5c518; }
        .close-btn { width: 32px; height: 32px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.4); font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
        .close-btn:hover { background: rgba(239,68,68,0.1); color: #f87171; }
        .proj-modal-tabs { display: flex; gap: 4px; margin-bottom: 24px; flex-wrap: wrap; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 4px; }
        @media (max-width: 600px) {.proj-modal-tabs {flex-wrap: nowrap;overflow-x: auto;}.ptab {font-size: 10px;padding: 8px 12px;}}
        .ptab { flex: 1; min-width: 70px; padding: 8px 10px; border-radius: 7px; border: none; background: none; color: rgba(255,255,255,0.3); font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; white-space: nowrap; text-align: center; }
        .ptab.active { background: rgba(245,197,24,0.12); color: #f5c518; border: 1px solid rgba(245,197,24,0.2); }
        .totals-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 20px; }
        .total-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 14px 16px; }
        .total-box.hl { border-color: rgba(245,197,24,0.2); background: rgba(245,197,24,0.04); }
        .total-val { font-family: 'Bebas Neue', sans-serif; font-size: 24px; }
        .total-lbl { font-size: 9px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.25); margin-top: 3px; }
        .pay-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); gap: 10px; }
        .pay-row:last-child { border-bottom: none; }
        .pay-amount { font-family: 'Bebas Neue', sans-serif; font-size: 22px; color: #22c55e; }
        .pay-meta { font-size: 11px; color: rgba(255,255,255,0.28); margin-top: 2px; }
        .feat-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04); gap: 10px; }
        .feat-row:last-child { border-bottom: none; }
        .feat-name { font-weight: 600; font-size: 13px; color: white; }
        .feat-cost { font-family: 'Bebas Neue', sans-serif; font-size: 18px; }
        .ms-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .ms-row:last-child { border-bottom: none; }
        .ms-check { width: 22px; height: 22px; border-radius: 6px; border: 2px solid rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 12px; }
        .ms-check.done { background: rgba(16,185,129,0.15); border-color: #10b981; color: #34d399; }
        .ms-title { font-weight: 600; font-size: 13px; color: white; flex: 1; }
        .ms-title.done { text-decoration: line-through; color: rgba(255,255,255,0.3); }
        .ms-due { font-size: 11px; color: rgba(255,255,255,0.25); flex-shrink: 0; }
        .chat-area { display: flex; flex-direction: column; gap: 0; max-height: 340px; overflow-y: auto; margin-bottom: 14px; padding-right: 4px; }
        .chat-area::-webkit-scrollbar { width: 4px; }
        .chat-area::-webkit-scrollbar-thumb { background: rgba(245,197,24,0.2); border-radius: 4px; }
        .msg-wrap { display: flex; flex-direction: column; margin-bottom: 10px; }
        .msg-wrap.me { align-items: flex-end; }
        .msg-wrap.them { align-items: flex-start; }
        .msg-bubble { max-width: 80%; padding: 10px 14px; border-radius: 12px; font-size: 13px; line-height: 1.5; }
        .msg-bubble.me   { background: rgba(245,197,24,0.1); border: 1px solid rgba(245,197,24,0.15); color: white; border-bottom-right-radius: 4px; }
        .msg-bubble.them { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.8); border-bottom-left-radius: 4px; }
        .msg-sender { font-size: 9px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 4px; }
        .msg-time { font-size: 10px; color: rgba(255,255,255,0.2); margin-top: 4px; }
        .msg-new-badge { font-size: 9px; background: rgba(249,115,22,0.2); color: #f97316; padding: 2px 6px; border-radius: 4px; font-weight: 800; margin-left: 6px; }
        .msg-input-row {display: flex;gap: 8px;}

        @media (max-width: 480px) {.msg-input-row {flex-direction: column;}

        .msg-send-btn {width: 100%;}}
        .msg-input { flex: 1; padding: 11px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.12); border-radius: 8px; color: white; font-family: 'Outfit', sans-serif; font-size: 13px; outline: none; transition: all 0.3s; }
        .msg-input:focus { border-color: rgba(245,197,24,0.35); }
        .msg-input::placeholder { color: rgba(255,255,255,0.2); }
        .msg-send-btn { padding: 11px 18px; background: #f5c518; color: #020408; font-family: 'Outfit', sans-serif; font-weight: 900; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; border: none; border-radius: 8px; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .msg-send-btn:hover { box-shadow: 0 8px 20px rgba(245,197,24,0.3); }
        .msg-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .field { margin-bottom: 18px; }
        .field label { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.28); margin-bottom: 7px; }
        .field input, .field textarea { width: 100%; padding: 13px 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(245,197,24,0.1); border-radius: 8px; color: white; font-family: 'Outfit', sans-serif; font-size: 14px; outline: none; transition: all 0.3s; }
        .field input:focus, .field textarea:focus { border-color: rgba(245,197,24,0.4); background: rgba(245,197,24,0.02); }
        .field input::placeholder, .field textarea::placeholder { color: rgba(255,255,255,0.18); }
        .field textarea { resize: vertical; }
        .modal-actions { display: flex; gap: 12px; margin-top: 10px; }
        .btn-submit { flex: 1; padding: 14px; background: #f5c518; color: #020408; font-family: 'Outfit', sans-serif; font-weight: 900; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; border: none; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .btn-submit:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(245,197,24,0.35); }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .btn-cancel { flex: 1; padding: 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.4); font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
        .btn-cancel:hover { background: rgba(255,255,255,0.08); color: white; }
        .spinner { display: inline-block; width: 13px; height: 13px; border: 2px solid rgba(2,4,8,0.3); border-top-color: #020408; border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 7px; vertical-align: middle; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .scroll-area { max-height: 300px; overflow-y: auto; padding-right: 4px; }
        .scroll-area::-webkit-scrollbar { width: 4px; }
        .scroll-area::-webkit-scrollbar-thumb { background: rgba(245,197,24,0.2); border-radius: 4px; }
        .done-banner { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: rgba(16,185,129,0.07); border: 1px solid rgba(16,185,129,0.2); border-radius: 10px; margin-bottom: 16px; font-size: 13px; color: #34d399; font-weight: 600; }
        .empty-msg { padding: 28px 0; text-align: center; color: rgba(255,255,255,0.18); font-size: 13px; }

        /* ALL RESPONSIVE STYLES GROUPED AT THE END */
        @media (max-width: 900px) {
          .dash-layout { grid-template-columns: 1fr; padding: 20px 16px; }
          .top-nav { padding: 0 16px; }
          .sidebar { position: static; }
          .nav-user-name { display: none; }
        }
        @media (max-width: 800px) {
          .stats-row { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .projects-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .stats-row { grid-template-columns: 1fr; }
          .modal-overlay { padding: 12px; }
          .modal-card { padding: 24px 16px; border-radius: 16px; }
          .modal-title { font-size: 26px; }
          .totals-row { grid-template-columns: 1fr; gap: 8px; }
        }
      `}</style>

      <div className="dash-root grid-bg">
        <div className="orb" style={{ width: 500, height: 500, background: "#f5c518", opacity: 0.035, top: "-8%", right: "-8%" }} />
        <div className="orb" style={{ width: 380, height: 380, background: "#3b82f6", opacity: 0.035, bottom: "8%", left: "-5%" }} />

        <nav className="top-nav">
          <div className="nav-brand">VISH<span>KARAA</span></div>
          <div className="nav-right">
            <div className="nav-user-name" style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>{profile?.name || user?.email}</div>
            {profile && (profile.role === "admin" || profile.role === "super_admin") && (
              <Link href="/admin" style={{
                padding: '8px 16px', borderRadius: '6px',
                fontSize: '11px', fontWeight: 700,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                color: '#a78bfa', background: 'rgba(167,139,250,0.08)',
                border: '1px solid rgba(167,139,250,0.2)',
                textDecoration: 'none', marginRight: '6px'
              }}>Admin Panel</Link>
            )}
            {unreadMessages > 0 && (
              <div className="notif-btn" title={`${unreadMessages} unread messages`}>💬<span className="notif-dot" /></div>
            )}
            <div className="avatar">{(profile?.name || user?.email || "U")[0].toUpperCase()}</div>
            <button className="logout-btn" onClick={() => supabase.auth.signOut().then(() => router.push("/"))}>Logout</button>
          </div>
        </nav>

        <div className="dash-layout">
          <aside className="sidebar">
            <div className="panel">
              <div className="panel-head">Your Profile</div>
              <div className="panel-body">
                <div className="profile-avatar">{(profile?.name || user?.email || "U")[0].toUpperCase()}</div>
                <div className="profile-name">{profile?.name || "User"}</div>
                <div className="profile-email">{user?.email}</div>
                <span className="role-badge">{profile?.role || "user"}</span>
                <div style={{ marginTop: 18 }}>
                  {[
                    { label: "📱 Phone",    val: profile?.phone || "—" },
                    { label: "📋 Requests", val: `${inquiries.length} total` },
                    { label: "🚀 Projects", val: `${projects.length} active` },
                    { label: "📅 Joined",   val: user?.created_at ? new Date(user.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—" },
                  ].map(({ label, val }) => (
                    <div key={label} className="info-row">
                      <span className="info-label">{label}</span>
                      <span className="info-val">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {projects.length > 0 && (
              <div className="panel">
                <div className="panel-head">Financials</div>
                <div className="panel-body" style={{ padding: "14px 22px" }}>
                  <div className="fin-row"><span className="fin-label">Total Value</span><span className="fin-val" style={{ color: "#f5c518" }}>{fmt(totalValue)}</span></div>
                  <div className="fin-row"><span className="fin-label">Total Paid</span><span className="fin-val" style={{ color: "#22c55e" }}>{fmt(totalRevenue)}</span></div>
                  <div className="fin-row"><span className="fin-label">Outstanding</span><span className="fin-val" style={{ color: totalPending > 0 ? "#f97316" : "#10b981" }}>{fmt(totalPending)}</span></div>
                </div>
              </div>
            )}

            <div className="panel">
              <div className="panel-head">Change Password</div>
              <div className="panel-body">
                <div className="pass-wrap">
                  <input type={showPass ? "text" : "password"} value={passwordValue} onChange={e => setPasswordValue(e.target.value)} placeholder="New password (min 6 chars)" className="pass-input" />
                  <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>{showPass ? "🙈" : "👁"}</button>
                </div>
                <button onClick={handleChangePassword} disabled={!passwordValue || passwordSaving} className="btn-gold">
                  {passwordSaving ? <><span className="spinner" />Saving...</> : "Update Password →"}
                </button>
              </div>
            </div>

            <div className="panel">
              {/* <div className="panel-head">Request Stages</div> */}
              <div className="panel-body" style={{ padding: "14px 20px" }}>
                {PROJECT_STAGES.filter(s => inquiries.some(i => i.status === s.value)).map(s => {
                  const count = inquiries.filter(i => i.status === s.value).length;
                  return (
                    <div key={s.value} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", display: "flex", alignItems: "center", gap: 7 }}><span>{s.icon}</span>{s.label}</span>
                      <span style={{ fontSize: 14, fontWeight: 800, color: s.color }}>{count}</span>
                    </div>
                  );
                })}
                {!inquiries.length && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", textAlign: "center", padding: "12px 0" }}>No requests yet</div>}
              </div>
            </div>
          </aside>

          <main className="main-content">
            <div className="stats-row">
              <div className="stat-card gold"><div className="stat-num">{totalProjects}</div><div className="stat-label">Total Requests</div></div>
              <div className="stat-card blue"><div className="stat-num">{inProgressCount}</div><div className="stat-label">In Progress</div></div>
              <div className="stat-card teal"><div className="stat-num">{completedCount}</div><div className="stat-label">Completed</div></div>
              <div className="stat-card orange"><div className="stat-num" style={{ fontSize: 28 }}>{fmt(totalPending)}</div><div className="stat-label">Outstanding</div></div>
            </div>

            <button className="new-req-btn" onClick={() => setShowForm(true)}>
              <span style={{ fontSize: 20, lineHeight: 1 }}>+</span>New Project Request
            </button>

            <div>
              <div className="section-head">
                <div className="section-title">MY <span>PROJECTS</span></div>
                <span className="count-badge">{filteredInquiries.length} shown</span>
              </div>

              <div className="tab-row">
                <button className={`tab-pill ${activeFilter === "all" ? "active" : ""}`} onClick={() => setActiveFilter("all")}>All ({inquiries.length})</button>
                {PROJECT_STAGES.filter(s => inquiries.some(i => i.status === s.value)).map(s => (
                  <button key={s.value} className={`tab-pill ${activeFilter === s.value ? "active" : ""}`} onClick={() => setActiveFilter(s.value)}>
                    {s.icon} {s.label} ({inquiries.filter(i => i.status === s.value).length})
                  </button>
                ))}
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <div className="empty-title">No Projects Yet</div>
                  <div className="empty-sub">Submit your first project request above to get started.</div>
                </div>
              ) : (
                <div className="projects-grid">
                  {filteredInquiries.map(item => {

                    const project = projects.find(p => p.inquiry_id === item.id);

                    const stage = project
                      ? getStage(project.status)
                      : { label: "Waiting Approval", color: "#6b7280", icon: "⏳" };

                    const stageIdx = PROJECT_STAGES.findIndex(s =>
                      project ? s.value === project.status : false
                    );

                    const paid = project ? getProjectTotalPaid(project.id) : 0;
                    const remaining = project ? getProjectRemaining(project) : 0;

                    const projectUnread = project
                      ? messages.filter(m =>
                          m.project_id === project.id &&
                          m.sender_type === "admin" &&
                          !m.seen
                        ).length
                      : 0;

                    const isCompleted = project?.is_completed;



                    return (
                      <div key={item.id}
                        className={`proj-card ${project ? "has-project" : ""} ${isCompleted ? "completed-card" : ""}`}
                        onClick={() => project ? openProject(project) : undefined}
                      >
                        <div className="proj-status-row">
                          <div className="proj-status-badge" style={{ background: `${stage.color}18`, color: stage.color }}>
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: stage.color, display: "inline-block" }} />
                            {stage.label}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            {projectUnread > 0 && <div className="unread-dot" />}
                            <span className="proj-date-badge">{new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                          </div>
                        </div>

                        <div className="proj-budget">₹{item.budget_range}</div>
                        <div className="proj-type">{item.business_type}</div>
                        <div className="proj-desc">{item.description}</div>

                        {project && (
                          <>
                            <div className="proj-fin">
                              <div className="proj-fin-box"><div className="proj-fin-val" style={{ color: "#f5c518" }}>{fmt(Number(project.total_price) || 0)}</div><div className="proj-fin-lbl">Total</div></div>
                              <div className="proj-fin-box"><div className="proj-fin-val" style={{ color: "#22c55e" }}>{fmt(paid)}</div><div className="proj-fin-lbl">Paid</div></div>
                              <div className="proj-fin-box"><div className="proj-fin-val" style={{ color: remaining > 0 ? "#f97316" : "#10b981" }}>{fmt(remaining)}</div><div className="proj-fin-lbl">Due</div></div>
                            </div>
                            <div>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>
                                <span>Progress</span><span>{project.progress || 0}%</span>
                              </div>
                              <div className="prog-track"><div className="prog-fill" style={{ width: `${project.progress || 0}%` }} /></div>
                            </div>
                          </>
                        )}

                        <div className="proj-track" style={{ marginTop: 10 }}>
                          {PROJECT_STAGES.map((s, idx) => (
                            <div key={s.value} className="track-dot" style={{
                              background: idx < stageIdx ? s.color : idx === stageIdx ? stage.color : "rgba(255,255,255,0.08)",
                              width: idx === stageIdx ? 10 : 6, height: idx === stageIdx ? 10 : 6,
                              boxShadow: idx === stageIdx ? `0 0 8px ${stage.color}` : "none",
                            }} />
                          ))}
                          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", marginLeft: 8, fontWeight: 700 }}>Step {stageIdx + 1}/{PROJECT_STAGES.length}</span>
                        </div>

                        {project && (
                          <div className="open-hint">
                            {projectUnread > 0 ? `💬 ${projectUnread} new message${projectUnread > 1 ? "s" : ""}` : "📂 Open Project Details →"}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* PROJECT DETAIL MODAL */}
      {selectedProject && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setSelectedProject(null); }}>
          <div className="modal-card">
            <div className="modal-head">
              <div>
                <div className="modal-title">PROJECT <span>DETAILS</span></div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{selectedProject.title}</div>
              </div>
              <button className="close-btn" onClick={() => setSelectedProject(null)}>✕</button>
            </div>

            {selectedProject.is_completed && (
              <div className="done-banner">✅ Project completed {selectedProject.completed_at ? "on " + new Date(selectedProject.completed_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""}</div>
            )}

            <div className="proj-modal-tabs">
              {[
                { id: "overview",   label: "Overview",   icon: "📊" },
                { id: "payments",   label: "Payments",   icon: "💳" },
                { id: "features",   label: "Features",   icon: "🔧" },
                { id: "milestones", label: "Milestones", icon: "🏁" },
                { id: "reminders",  label: "Reminders",  icon: "⏰" },
                { id: "chat",       label: `Chat${selMessages.filter(m => m.sender_type === "admin" && !m.seen).length > 0 ? " 🔴" : ""}`, icon: "💬" },
              ].map(t => (
                <button key={t.id} className={`ptab ${projTab === t.id ? "active" : ""}`} onClick={() => setProjTab(t.id)}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {projTab === "overview" && (
              <div>
                <div className="totals-row">
                  <div className="total-box hl"><div className="total-val" style={{ color: "#f5c518" }}>{fmt(Number(selectedProject.total_price) || 0)}</div><div className="total-lbl">Project Value</div></div>
                  <div className="total-box"><div className="total-val" style={{ color: "#22c55e" }}>{fmt(selTotalPaid)}</div><div className="total-lbl">Total Paid</div></div>
                  <div className="total-box"><div className="total-val" style={{ color: selRemaining > 0 ? "#f97316" : "#10b981" }}>{fmt(selRemaining)}</div><div className="total-lbl">Outstanding</div></div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>
                    <span>Overall Progress</span><span style={{ color: "#f5c518", fontWeight: 800 }}>{selectedProject.progress || 0}%</span>
                  </div>
                  <div className="prog-track" style={{ height: 10 }}><div className="prog-fill" style={{ width: `${selectedProject.progress || 0}%` }} /></div>
                </div>
                <div style={{display: "grid",gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",gap: 10}}>
                  {[
                    { label: "Status", val: (() => { const s = PROJECT_STATUS_OPTIONS.find(o => o.value === selectedProject.status); return <span style={{ color: s?.color || "#f5c518" }}>{s?.label || selectedProject.status}</span>; })() },
                    { label: "Milestones Done", val: `${selMilestones.filter(m => m.completed).length}/${selMilestones.length}` },
                    { label: "Payments Made",   val: selPayments.length },
                    { label: "Feature Changes", val: selFeatures.length },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 8, padding: "12px 14px" }}>
                      <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "white" }}>{val}</div>
                    </div>
                  ))}
                </div>
                {selectedProject.description && (
                  <div style={{ marginTop: 16, padding: "14px 16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.65 }}>
                    {selectedProject.description}
                  </div>
                )}
              </div>
            )}

            {projTab === "payments" && (
              <div>
                <div className="totals-row">
                  <div className="total-box hl"><div className="total-val" style={{ color: "#f5c518" }}>{fmt(Number(selectedProject.total_price) || 0)}</div><div className="total-lbl">Project Value</div></div>
                  <div className="total-box"><div className="total-val" style={{ color: "#22c55e" }}>{fmt(selTotalPaid)}</div><div className="total-lbl">Paid</div></div>
                  <div className="total-box"><div className="total-val" style={{ color: selRemaining > 0 ? "#f97316" : "#10b981" }}>{fmt(selRemaining)}</div><div className="total-lbl">Remaining</div></div>
                </div>
                {selPayments.length === 0 ? <div className="empty-msg">No payments recorded yet</div> : (
                  <div className="scroll-area">
                    {selPayments.map(pay => (
                      <div key={pay.id} className="pay-row">
                        <div>
                          <div className="pay-amount">{fmt(Number(pay.amount))}</div>
                          <div className="pay-meta">{pay.payment_type}{pay.receipt_number ? ` · #${pay.receipt_number}` : ""}{pay.note ? ` · ${pay.note}` : ""}</div>
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.18)", marginTop: 2 }}>{new Date(pay.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                        </div>
                        <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", padding: "3px 8px", borderRadius: 4, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", color: "#4ade80" }}>RECEIVED</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {projTab === "features" && (
              <div>
                <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(168,85,247,0.05)", border: "1px solid rgba(168,85,247,0.12)", borderRadius: 10, fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
                  Feature changes are managed by your project team. Use Chat to request modifications.
                </div>
                {selFeatures.length === 0 ? <div className="empty-msg">No feature changes recorded</div> : (
                  <div className="scroll-area">
                    {selFeatures.map(fc => (
                      <div key={fc.id} className="feat-row">
                        <div>
                          <div className="feat-name">{fc.name}</div>
                          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", marginTop: 3 }}>
                            {fc.change_type === "add" ? "➕ Added" : fc.change_type === "remove" ? "➖ Removed" : "✏️ Modified"} ·{" "}
                            {fc.approved_by_user ? <span style={{ color: "#4ade80" }}>✅ Approved</span> : <span style={{ color: "#f97316" }}>⏳ Pending approval</span>} ·{" "}
                            {new Date(fc.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </div>
                        </div>
                        <div className="feat-cost" style={{ color: Number(fc.cost_change) >= 0 ? "#22c55e" : "#f87171" }}>
                          {Number(fc.cost_change) >= 0 ? "+" : ""}{fmt(Number(fc.cost_change) || 0)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {projTab === "milestones" && (
              <div>
                {selMilestones.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>
                      <span>Milestone Progress</span>
                      <span style={{ color: "#f5c518", fontWeight: 800 }}>{selMilestones.filter(m => m.completed).length}/{selMilestones.length} complete</span>
                    </div>
                    <div className="prog-track"><div className="prog-fill" style={{ width: `${Math.round((selMilestones.filter(m => m.completed).length / selMilestones.length) * 100)}%` }} /></div>
                  </div>
                )}
                {selMilestones.length === 0 ? <div className="empty-msg">No milestones set yet</div> : (
                  <div className="scroll-area">
                    {selMilestones.map(m => (
                      <div key={m.id} className="ms-row">
                        <div className={`ms-check ${m.completed ? "done" : ""}`}>{m.completed ? "✓" : ""}</div>
                        <div style={{ flex: 1 }}>
                          <div className={`ms-title ${m.completed ? "done" : ""}`}>{m.title}</div>
                          {m.description && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{m.description}</div>}
                        </div>
                        {m.due_date && <div className="ms-due">📅 {new Date(m.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {projTab === "reminders" && (
              <div>
                <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                  <input
                    className="msg-input"
                    style={{ flex: 2, padding: "10px 14px" }}
                    placeholder="Add task reminder..."
                    value={newReminderTitle}
                    onChange={e => setNewReminderTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") addReminder(); }}
                  />
                  <input
                    type="date"
                    className="msg-input"
                    style={{ flex: 1, padding: "10px 14px", color: "rgba(255,255,255,0.7)" }}
                    value={newReminderDueDate}
                    onChange={e => setNewReminderDueDate(e.target.value)}
                  />
                  <button className="logout-btn" style={{ background: "#f5c518", color: "#020408", padding: "10px 18px", borderRadius: 8, fontWeight: 700 }} onClick={addReminder}>
                    Add
                  </button>
                </div>

                {selReminders.length === 0 ? <div className="empty-msg">No reminders set for this project yet. Add one above!</div> : (
                  <div className="scroll-area" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {selReminders.map(rem => (
                      <div key={rem.id} className="ms-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
                          <button
                            onClick={() => toggleReminder(rem)}
                            style={{
                              width: 20, height: 20, borderRadius: 6, border: "2px solid",
                              borderColor: rem.is_completed ? "#10b981" : "rgba(255,255,255,0.2)",
                              background: rem.is_completed ? "#10b981" : "none",
                              color: "black", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 12, cursor: "pointer", outline: "none", padding: 0
                            }}
                          >
                            {rem.is_completed ? "✓" : ""}
                          </button>
                          <span style={{
                            fontSize: 13,
                            color: rem.is_completed ? "rgba(255,255,255,0.25)" : "white",
                            textDecoration: rem.is_completed ? "line-through" : "none",
                            fontWeight: 500
                          }}>{rem.title}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {rem.due_date && (
                            <span style={{ fontSize: 10, color: "#f97316", background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", padding: "4px 8px", borderRadius: 6, fontWeight: 700 }}>
                              📅 {new Date(rem.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                            </span>
                          )}
                          <button
                            onClick={() => deleteReminder(rem.id)}
                            style={{
                              background: "none", border: "none", color: "rgba(239,68,68,0.5)",
                              cursor: "pointer", fontSize: 16, transition: "color 0.2s", padding: 0
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = "rgba(239,68,68,1)"}
                            onMouseLeave={e => e.currentTarget.style.color = "rgba(239,68,68,0.5)"}
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {projTab === "chat" && (
              <div>
                <div className="chat-area">
                  {selMessages.length === 0 && <div className="empty-msg">No messages yet — send one below!</div>}
                  {selMessages.map(m => {
                    const isMe = m.sender_type === "user";
                    return (
                      <div key={m.id} className={`msg-wrap ${isMe ? "me" : "them"}`}>
                        <div className={`msg-bubble ${isMe ? "me" : "them"}`}>
                          <div className="msg-sender" style={{ color: isMe ? "#f5c518" : "rgba(255,255,255,0.4)" }}>
                            {isMe ? "You" : "Team Vishkaraa"}
                            {!isMe && !m.seen && <span className="msg-new-badge">NEW</span>}
                          </div>
                          {m.message}
                          <div className="msg-time">{new Date(m.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="msg-input-row">
                  <input className="msg-input" placeholder="Type your message..." value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} />
                  <button className="msg-send-btn" disabled={!newMessage.trim() || sendingMsg} onClick={sendMessage}>
                    {sendingMsg ? "..." : "Send →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NEW REQUEST MODAL */}
      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-card" style={{ maxWidth: 490 }}>
            <div className="modal-head">
              <div className="modal-title">NEW <span>REQUEST</span></div>
              <button className="close-btn" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitInquiry}>
              <div className="field"><label>Business Type</label><input required placeholder="E.g. Retail, Healthcare, Education..." value={formData.business_type} onChange={e => setFormData({ ...formData, business_type: e.target.value })} /></div>
              <div className="field"><label>Budget Range (₹)</label><input required placeholder="E.g. ₹50,000 – ₹2,00,000" value={formData.budget_range} onChange={e => setFormData({ ...formData, budget_range: e.target.value })} /></div>
              <div className="field"><label>Project Description</label><textarea required rows={5} placeholder="Describe your project goals, key features, and timeline..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} /></div>
              <div className="modal-actions">
                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? <><span className="spinner" />Submitting...</> : "Submit Request →"}</button>
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
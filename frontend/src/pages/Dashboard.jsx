import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/EmptyState";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
    LineChart, Line,
} from "recharts";
import {
    Briefcase, Users, IndianRupee, TrendingUp, Plus, ArrowRight, Star,
    MapPin, Clock, ShieldCheck, Sparkles, Wallet, CheckCircle2, ClipboardList,
} from "lucide-react";

export default function Dashboard() {
    const { user } = useAuth();
    const { t } = useI18n();
    if (user?.role === "admin") return <AdminRedirect />;
    return (
        <Layout>
            {user?.role === "farm_owner" ? <OwnerDash /> : <PartnerDash />}
        </Layout>
    );
}

const AdminRedirect = () => {
    const navigate = useNavigate();
    useEffect(() => { navigate("/admin", { replace: true }); }, [navigate]);
    return null;
};

const OwnerDash = () => {
    const { user } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [recent, setRecent] = useState([]);
    const [stats, setStats] = useState({ active: 0, proposals: 0, awaiting: 0, spent: 0 });

    useEffect(() => {
        (async () => {
            try {
                const [mine, notifs, payments] = await Promise.all([
                    api.get("/jobs/mine"),
                    api.get("/notifications"),
                    api.get("/payments/history"),
                ]);
                setJobs(mine.data);
                setRecent(notifs.data.slice(0, 5));
                const active = mine.data.filter((j) => ["published", "in_progress"].includes(j.status)).length;
                let propCount = 0;
                for (const j of mine.data.slice(0, 10)) {
                    try {
                        const r = await api.get(`/jobs/${j.job_id}/proposals`);
                        propCount += r.data.length;
                    } catch (e) {}
                }
                const spent = payments.data.reduce((s, p) => s + (p.amount || 0), 0);
                setStats({ active, proposals: propCount, awaiting: mine.data.filter(j => j.status === "draft").length, spent });
            } catch (e) {}
        })();
    }, []);

    const firstName = user?.full_name?.split(" ")[0] || "farmer";
    const chartData = [
        { m: "Jan", v: 2 }, { m: "Feb", v: 5 }, { m: "Mar", v: 4 },
        { m: "Apr", v: 8 }, { m: "May", v: 6 }, { m: "Jun", v: 9 },
    ];

    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Welcome banner */}
            <div className="relative overflow-hidden rounded-3xl brand-gradient text-white p-7 md:p-10">
                <div className="relative z-10 max-w-2xl">
                    <div className="text-xs uppercase tracking-[0.18em] text-accent font-bold">Farm Owner Dashboard</div>
                    <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight">
                        {t("dash.welcome_owner")} {firstName} 👋
                    </h1>
                    <p className="mt-2 text-white/85 text-sm md:text-base">
                        You have {stats.active} active job{stats.active !== 1 && "s"} and {stats.proposals} proposals waiting for review.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button
                            onClick={() => navigate("/owner/post")}
                            className="rounded-full bg-white text-primary hover:bg-white/90 h-11 px-6 font-semibold"
                            data-testid="dash-owner-post-cta"
                        >
                            <Plus className="mr-1.5 h-4 w-4" /> {t("dash.post_cta")}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => navigate("/owner/jobs")}
                            className="rounded-full bg-transparent text-white border-white/60 hover:bg-white hover:text-primary h-11 px-6"
                        >
                            View all jobs
                        </Button>
                    </div>
                </div>
                <Briefcase className="absolute -right-6 -bottom-6 h-48 w-48 text-white/10" />
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Kpi icon={Briefcase} label={t("dash.active_jobs")} value={stats.active} tone="primary" />
                <Kpi icon={Users} label={t("dash.new_applications")} value={stats.proposals} tone="accent" />
                <Kpi icon={ClipboardList} label={t("dash.pending_approvals")} value={stats.awaiting} tone="primary" />
                <Kpi icon={IndianRupee} label="Total spent" value={`₹${stats.spent.toLocaleString()}`} tone="accent" />
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
                {/* Recent jobs */}
                <Card className="p-5 lg:col-span-2 border-border/60">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">Recent jobs</h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate("/owner/jobs")} className="text-xs">View all</Button>
                    </div>
                    {jobs.length === 0 ? (
                        <EmptyState
                            icon={Briefcase}
                            title={t("common.no_jobs_yet")}
                            description="Post your first job to start receiving proposals from Farm Partners."
                            action={() => navigate("/owner/post")}
                            actionLabel={t("dash.post_cta")}
                            testId="owner-no-jobs"
                        />
                    ) : (
                        <div className="grid sm:grid-cols-2 gap-3">
                            {jobs.slice(0, 4).map((j) => (
                                <JobCard key={j.job_id} job={j} to={`/owner/jobs/${j.job_id}`} compact />
                            ))}
                        </div>
                    )}
                </Card>

                {/* Recent activity */}
                <Card className="p-5 border-border/60">
                    <h3 className="font-semibold mb-4">{t("dash.recent_activity")}</h3>
                    {recent.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-6 text-center">No activity yet</p>
                    ) : (
                        <div className="space-y-3">
                            {recent.map((n) => (
                                <div key={n.notif_id} className="flex items-start gap-3 text-sm">
                                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                                        <Sparkles className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-medium truncate">{n.title}</div>
                                        <div className="text-muted-foreground text-xs line-clamp-2">{n.body}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            {/* Chart */}
            <Card className="p-5 border-border/60">
                <h3 className="font-semibold">{t("dash.payments_overview")}</h3>
                <div className="mt-4 h-60">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10 }} />
                            <Bar dataKey="v" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </motion.div>
    );
};

const PartnerDash = () => {
    const { user } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [proposals, setProposals] = useState([]);
    const [earnings, setEarnings] = useState(0);

    useEffect(() => {
        (async () => {
            const [rec, mine, pay] = await Promise.all([
                api.get("/jobs/recommended"),
                api.get("/proposals/mine"),
                api.get("/payments/history"),
            ]);
            setJobs(rec.data);
            setProposals(mine.data);
            setEarnings(pay.data.filter(p => p.payee_user_id === user?.user_id).reduce((s, p) => s + (p.amount || 0), 0));
        })();
    }, [user]);

    const firstName = user?.full_name?.split(" ")[0] || "there";
    const profilePct = 65;
    const trustScore = 4.6;
    const chart = [
        { m: "Jan", v: 1200 }, { m: "Feb", v: 2100 }, { m: "Mar", v: 1800 },
        { m: "Apr", v: 2600 }, { m: "May", v: 2900 }, { m: "Jun", v: 3400 },
    ];

    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-card border border-border/60 p-7 md:p-10">
                <div className="text-xs uppercase tracking-[0.18em] text-primary font-bold">Farm Partner Dashboard</div>
                <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight">
                    {t("dash.welcome_partner")} {firstName} 🌾
                </h1>
                <p className="mt-2 text-muted-foreground text-sm md:text-base max-w-xl">
                    You have {proposals.filter(p => p.status === "pending").length} pending proposals and {jobs.length} new recommendations today.
                </p>
                <div className="mt-6 flex gap-3 flex-wrap">
                    <Button onClick={() => navigate("/partner/find")} className="rounded-full h-11 px-6" data-testid="dash-partner-find-cta">
                        {t("nav.find_work")} <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                    <Button variant="outline" onClick={() => navigate("/partner/proposals")} className="rounded-full h-11 px-6">
                        My proposals
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Kpi icon={Briefcase} label={t("dash.jobs_near_me")} value={jobs.length} tone="primary" />
                <Kpi icon={ClipboardList} label={t("dash.proposals_sent")} value={proposals.length} tone="primary" />
                <Kpi icon={Wallet} label={t("dash.earnings")} value={`₹${earnings.toLocaleString()}`} tone="accent" />
                <Kpi icon={Star} label={t("dash.trust_score")} value={trustScore.toFixed(1)} tone="accent" />
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
                <Card className="p-5 lg:col-span-2 border-border/60">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">{t("dash.recommended_jobs")}</h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate("/partner/find")} className="text-xs">View all</Button>
                    </div>
                    {jobs.length === 0 ? (
                        <EmptyState icon={Briefcase} title="No recommendations yet" description="Complete your profile and preferences to get job recommendations." testId="partner-no-recs" />
                    ) : (
                        <div className="grid sm:grid-cols-2 gap-3">
                            {jobs.slice(0, 4).map((j) => (
                                <JobCard key={j.job_id} job={j} to={`/partner/jobs/${j.job_id}`} compact />
                            ))}
                        </div>
                    )}
                </Card>

                <Card className="p-5 border-border/60">
                    <h3 className="font-semibold">{t("dash.profile_completion")}</h3>
                    <div className="mt-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold">{profilePct}%</span>
                        </div>
                        <Progress value={profilePct} className="mt-2 h-2" />
                    </div>
                    <Button variant="outline" className="mt-5 w-full rounded-full" onClick={() => navigate("/profile")}>
                        Complete profile
                    </Button>
                    <div className="mt-5 pt-5 border-t space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-foreground/80">
                            <ShieldCheck className="h-4 w-4 text-primary" /> Mobile verified
                        </div>
                        <div className="flex items-center gap-2 text-foreground/80">
                            <CheckCircle2 className="h-4 w-4 text-primary" /> Skills added
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/40" /> ID verification (pending)
                        </div>
                    </div>
                </Card>
            </div>

            <Card className="p-5 border-border/60">
                <h3 className="font-semibold">{t("dash.earnings")} – last 6 months</h3>
                <div className="mt-4 h-60">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chart}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10 }} />
                            <Line type="monotone" dataKey="v" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </motion.div>
    );
};

const Kpi = ({ icon: Icon, label, value, tone = "primary" }) => (
    <Card className="p-5 border-border/60" data-testid={`kpi-${label.toLowerCase().replace(/\s+/g, "-")}`}>
        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${tone === "accent" ? "bg-accent/20 text-foreground" : "bg-primary/10 text-primary"}`}>
            <Icon className="h-4 w-4" />
        </div>
        <div className="mt-4 text-2xl font-semibold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </Card>
);

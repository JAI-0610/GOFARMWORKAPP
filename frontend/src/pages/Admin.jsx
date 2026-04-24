import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
    PieChart, Pie, Cell, Legend,
} from "recharts";
import {
    Users, Briefcase, FolderKanban, IndianRupee, ShieldCheck, AlertTriangle,
} from "lucide-react";

const PIE_COLORS = ["hsl(142 60% 35%)", "hsl(43 90% 50%)", "hsl(90 35% 45%)", "hsl(25 60% 55%)", "hsl(200 55% 45%)"];

export default function Admin() {
    const [overview, setOverview] = useState(null);
    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [payments, setPayments] = useState([]);
    const [analytics, setAnalytics] = useState({ categories: [], districts: [] });

    useEffect(() => {
        (async () => {
            const [o, u, j, p, a] = await Promise.all([
                api.get("/admin/overview"),
                api.get("/admin/users"),
                api.get("/admin/jobs"),
                api.get("/admin/payments"),
                api.get("/admin/analytics"),
            ]);
            setOverview(o.data); setUsers(u.data); setJobs(j.data); setPayments(p.data); setAnalytics(a.data);
        })();
    }, []);

    return (
        <Layout>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Admin overview</h1>
                    <p className="mt-1 text-muted-foreground">Go Farm Work — operational intelligence.</p>
                </div>
                <Badge variant="secondary" className="rounded-full px-3 py-1">Admin mode</Badge>
            </div>

            {overview && (
                <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Kpi icon={Users} label="Total users" value={overview.total_users} />
                    <Kpi icon={Briefcase} label="Jobs posted" value={overview.total_jobs} />
                    <Kpi icon={FolderKanban} label="Active contracts" value={overview.active_contracts} />
                    <Kpi icon={IndianRupee} label="GMV" value={`₹${(overview.gmv || 0).toLocaleString()}`} />
                    <Kpi icon={Users} label="Farm Owners" value={overview.farm_owners} tone="accent" />
                    <Kpi icon={Users} label="Farm Partners" value={overview.farm_partners} tone="accent" />
                    <Kpi icon={ShieldCheck} label="Verifications" value={overview.verifications_pending} tone="accent" />
                    <Kpi icon={AlertTriangle} label="Disputes" value={overview.pending_disputes} tone="accent" />
                </div>
            )}

            <div className="mt-6 grid lg:grid-cols-2 gap-4">
                <Card className="p-5 border-border/60">
                    <h3 className="font-semibold">Top categories</h3>
                    <div className="h-64 mt-3">
                        <ResponsiveContainer>
                            <BarChart data={analytics.categories}>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                <XAxis dataKey="category_id" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                                <Tooltip />
                                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
                <Card className="p-5 border-border/60">
                    <h3 className="font-semibold">District demand</h3>
                    <div className="h-64 mt-3">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={analytics.districts.filter(d => d.district)} dataKey="count" nameKey="district" outerRadius={90} label>
                                    {analytics.districts.map((e, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <Tabs defaultValue="users" className="mt-6">
                <TabsList>
                    <TabsTrigger value="users" data-testid="admin-tab-users">Users</TabsTrigger>
                    <TabsTrigger value="jobs" data-testid="admin-tab-jobs">Jobs</TabsTrigger>
                    <TabsTrigger value="payments" data-testid="admin-tab-payments">Payments</TabsTrigger>
                </TabsList>
                <TabsContent value="users" className="mt-4">
                    <Card className="border-border/60 divide-y">
                        {users.map(u => (
                            <div key={u.user_id} className="p-4 flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-sm">{u.full_name || u.email}</div>
                                    <div className="text-xs text-muted-foreground">{u.email} · {u.auth_provider}</div>
                                </div>
                                <Badge variant="secondary">{u.role || "—"}</Badge>
                            </div>
                        ))}
                        {users.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No users</div>}
                    </Card>
                </TabsContent>
                <TabsContent value="jobs" className="mt-4">
                    <Card className="border-border/60 divide-y">
                        {jobs.map(j => (
                            <div key={j.job_id} className="p-4 flex items-center justify-between">
                                <div className="min-w-0">
                                    <div className="font-medium text-sm truncate">{j.title}</div>
                                    <div className="text-xs text-muted-foreground truncate">{j.district || "—"} · ₹{j.budget_min}-{j.budget_max}</div>
                                </div>
                                <Badge variant="secondary">{j.status}</Badge>
                            </div>
                        ))}
                        {jobs.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No jobs</div>}
                    </Card>
                </TabsContent>
                <TabsContent value="payments" className="mt-4">
                    <Card className="border-border/60 divide-y">
                        {payments.map(p => (
                            <div key={p.payment_id} className="p-4 flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-sm">{p.payment_type?.replace("_", " ")}</div>
                                    <div className="text-xs text-muted-foreground">{p.created_at?.split("T")[0]}</div>
                                </div>
                                <div className="font-semibold text-sm">₹{p.amount}</div>
                            </div>
                        ))}
                        {payments.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No payments yet</div>}
                    </Card>
                </TabsContent>
            </Tabs>
        </Layout>
    );
}

const Kpi = ({ icon: Icon, label, value, tone = "primary" }) => (
    <Card className="p-5 border-border/60" data-testid={`admin-kpi-${label.toLowerCase().replace(/\s+/g, "-")}`}>
        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${tone === "accent" ? "bg-accent/20 text-foreground" : "bg-primary/10 text-primary"}`}>
            <Icon className="h-4 w-4" />
        </div>
        <div className="mt-4 text-2xl font-semibold">{value}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </Card>
);

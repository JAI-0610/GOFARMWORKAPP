import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { Textarea } from "../components/ui/textarea";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "../components/ui/dialog";
import { toast } from "sonner";
import {
    ArrowLeft, MapPin, IndianRupee, Users, Clock, Star, Bookmark, Send,
    CheckCircle2, XCircle, MessageSquare,
} from "lucide-react";

export default function JobDetail({ mode }) {
    // mode = "owner" | "partner"
    const { jobId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bid, setBid] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/jobs/${jobId}`);
            setData(data);
            if (user?.user_id === data.job?.owner_user_id || user?.role === "admin") {
                const p = await api.get(`/jobs/${jobId}/proposals`);
                setProposals(p.data);
            }
        } finally { setLoading(false); }
    };
    useEffect(() => { load(); }, [jobId]);

    const submit = async () => {
        setSaving(true);
        try {
            await api.post(`/jobs/${jobId}/proposals`, {
                bid_amount: Number(bid),
                message,
            });
            toast.success("Proposal sent!");
            navigate("/partner/proposals");
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Failed");
        } finally { setSaving(false); }
    };

    const accept = async (pid) => {
        try {
            await api.post(`/proposals/${pid}/accept`);
            toast.success("Proposal accepted. Contract created.");
            load();
        } catch (e) {
            if (e?.response?.status === 402) {
                // Cash mode booking fee required
                setPendingAcceptId(pid);
                setBookingFeeOpen(true);
            } else {
                toast.error(e?.response?.data?.detail || "Failed");
            }
        }
    };

    const payBookingFeeAndAccept = async () => {
        setPaying(true);
        try {
            await api.post(`/jobs/${jobId}/pay-booking-fee`);
            toast.success("₹400 booking fee paid (mock Razorpay)");
            await api.post(`/proposals/${pendingAcceptId}/accept`);
            toast.success("Hire confirmed. Contract created.");
            setBookingFeeOpen(false);
            setPendingAcceptId(null);
            load();
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Payment failed");
        } finally { setPaying(false); }
    };
    const reject = async (pid) => {
        try { await api.post(`/proposals/${pid}/reject`); toast.success("Proposal rejected"); load(); }
        catch (e) { toast.error("Failed"); }
    };

    const openChat = async (otherId) => {
        const { data: th } = await api.post("/chats", { other_user_id: otherId, job_id: jobId });
        navigate(`/messages?thread=${th.thread_id}`);
    };

    if (loading) return <Layout><div className="skeleton h-20 w-full rounded-2xl" /></Layout>;
    if (!data) return <Layout><div>Job not found</div></Layout>;

    const { job, owner, proposal_count } = data;
    const isOwner = user?.user_id === job.owner_user_id;

    return (
        <Layout>
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4" data-testid="job-detail-back">
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
            </Button>
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 md:p-7 border-border/60">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{job.title}</h1>
                                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{[job.village, job.taluk, job.district].filter(Boolean).join(", ") || "Karnataka"}</span>
                                    <span>·</span>
                                    <span>{job.status}</span>
                                </div>
                            </div>
                            {job.urgency === "urgent" && <Badge className="bg-accent text-accent-foreground">Urgent</Badge>}
                            {job.payment_mode === "cash" && <Badge variant="outline" className="border-amber-500/40 text-amber-700 bg-amber-50">Cash mode · Offline pay</Badge>}
                        </div>
                        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <Info icon={IndianRupee} label="Budget" value={`₹${job.budget_min || 0} – ₹${job.budget_max || 0}`} />
                            <Info icon={Users} label="Workers" value={job.workers_needed || 1} />
                            <Info icon={Clock} label="Start" value={job.start_date || "Flexible"} />
                            <Info icon={Star} label="Pay type" value={job.budget_type} />
                        </div>
                        <div className="mt-6 pt-6 border-t">
                            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Description</h3>
                            <p className="mt-2.5 text-foreground/90 leading-relaxed whitespace-pre-wrap">{job.description}</p>
                        </div>
                        {job.crop_type && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                <Badge variant="secondary">{job.crop_type}</Badge>
                            </div>
                        )}
                    </Card>

                    {isOwner && (
                        <Card className="p-6 border-border/60">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold">Proposals ({proposals.length})</h3>
                            </div>
                            {proposals.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-8 text-center">No proposals yet. Keep sharing to attract Farm Partners.</p>
                            ) : (
                                <div className="space-y-3">
                                    {proposals.map(p => (
                                        <div key={p.proposal_id} className="p-4 rounded-xl border border-border/60 bg-card" data-testid={`proposal-${p.proposal_id}`}>
                                            <div className="flex items-start gap-3">
                                                <Avatar className="h-10 w-10">
                                                    {p.partner?.picture && <AvatarImage src={p.partner.picture} />}
                                                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                                        {(p.partner?.full_name || "P").charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <div className="font-semibold text-sm">{p.partner?.full_name || "Farm Partner"}</div>
                                                            <div className="text-xs text-muted-foreground">Bid ₹{p.bid_amount} · {p.estimated_days ? `~${p.estimated_days} days` : "Any duration"}</div>
                                                        </div>
                                                        <Badge variant={p.status === "accepted" ? "default" : p.status === "rejected" ? "destructive" : "secondary"}>
                                                            {p.status}
                                                        </Badge>
                                                    </div>
                                                    <p className="mt-2 text-sm text-foreground/80">{p.message}</p>
                                                    {p.status === "pending" && (
                                                        <div className="mt-3 flex gap-2">
                                                            <Button size="sm" onClick={() => accept(p.proposal_id)} data-testid={`accept-${p.proposal_id}`}>
                                                                <CheckCircle2 className="h-4 w-4 mr-1" /> Accept
                                                            </Button>
                                                            <Button size="sm" variant="outline" onClick={() => reject(p.proposal_id)} data-testid={`reject-${p.proposal_id}`}>
                                                                <XCircle className="h-4 w-4 mr-1" /> Reject
                                                            </Button>
                                                            <Button size="sm" variant="ghost" onClick={() => openChat(p.partner_user_id)} data-testid={`chat-${p.proposal_id}`}>
                                                                <MessageSquare className="h-4 w-4 mr-1" /> Chat
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    )}
                </div>

                <div className="space-y-5">
                    <Card className="p-5 border-border/60">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-12 w-12">
                                {owner?.picture && <AvatarImage src={owner.picture} />}
                                <AvatarFallback className="bg-primary text-primary-foreground">{(owner?.full_name || "O").charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="font-semibold text-sm">{owner?.full_name || "Farm Owner"}</div>
                                <div className="text-xs text-muted-foreground">Farm Owner · Karnataka</div>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t text-sm space-y-2 text-muted-foreground">
                            <div>Posted on {job.created_at?.split("T")[0]}</div>
                            <div>{proposal_count} proposal{proposal_count !== 1 && "s"} received</div>
                        </div>
                    </Card>

                    {!isOwner && user?.role === "farm_partner" && (
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="w-full rounded-full h-12" data-testid="apply-btn">
                                    <Send className="h-4 w-4 mr-1.5" /> Send proposal
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Send your proposal</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label>Bid amount (₹)</Label>
                                        <Input type="number" value={bid} onChange={e => setBid(e.target.value)} placeholder="e.g. 1500" className="h-12" data-testid="bid-input" />
                                    </div>
                                    {Number(bid) > 0 && (
                                        <div className="p-4 rounded-xl bg-secondary/60 border border-border/40 text-sm space-y-1.5" data-testid="fee-preview">
                                            <div className="flex justify-between"><span className="text-muted-foreground">Your bid</span><span className="font-medium">₹{Number(bid).toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Platform fee (5%)</span><span className="font-medium text-destructive">– ₹{feeCalc.fee_amount}</span></div>
                                            <div className="flex justify-between pt-1.5 border-t border-border/40 mt-1.5"><span className="font-semibold">You receive</span><span className="font-bold text-primary">₹{feeCalc.worker_net_amount}</span></div>
                                        </div>
                                    )}
                                    <div>
                                        <Label>Message</Label>
                                        <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={4} placeholder="Why you're the right fit..." data-testid="proposal-msg" />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={submit} disabled={saving || !bid || !message} data-testid="submit-proposal">
                                        {saving ? "Sending..." : "Send proposal"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )}

                    <Button variant="outline" className="w-full rounded-full h-12" onClick={() => api.post(`/jobs/${jobId}/save`).then(() => toast.success("Saved"))}>
                        <Bookmark className="h-4 w-4 mr-1.5" /> Save job
                    </Button>
                </div>
            </div>

            {/* Cash mode booking fee dialog */}
            <Dialog open={bookingFeeOpen} onOpenChange={setBookingFeeOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm hire — pay ₹400 booking fee</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 text-sm">
                        <p>
                            This is a <strong>cash-mode job</strong> — the salary will be paid offline directly to the worker.
                        </p>
                        <p>
                            To officially confirm this hire and unlock the worker&apos;s contact, Go Farm Work requires a one-time
                            <strong> ₹400 platform booking fee</strong>. This is a separate payment from the worker&apos;s wages.
                        </p>
                        <div className="p-3 rounded-lg bg-secondary/60 border border-border/40">
                            <div className="flex justify-between"><span className="text-muted-foreground">Booking fee</span><span className="font-semibold">₹400</span></div>
                            <div className="flex justify-between mt-1"><span className="text-muted-foreground">Worker salary (cash, offline)</span><span className="font-semibold">As agreed</span></div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBookingFeeOpen(false)}>Cancel</Button>
                        <Button onClick={payBookingFeeAndAccept} disabled={paying} data-testid="pay-booking-fee">
                            {paying ? "Processing..." : "Pay ₹400 via Razorpay"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Layout>
    );
}

const Info = ({ icon: Icon, label, value }) => (
    <div className="p-3 rounded-xl bg-secondary/50 border border-border/40">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Icon className="h-3.5 w-3.5" /> {label}
        </div>
        <div className="mt-1.5 font-semibold text-sm">{value}</div>
    </div>
);

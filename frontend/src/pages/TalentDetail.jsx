import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { toast } from "sonner";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import {
    ArrowLeft, MapPin, Star, IndianRupee, Shield, Zap, Award, MessageSquare, UserPlus, Bookmark,
} from "lucide-react";

const BADGE_META = {
    available_now: { label: "Available Now", icon: Zap, cls: "bg-green-100 text-green-800" },
    available_this_week: { label: "This Week", icon: Zap, cls: "bg-emerald-100 text-emerald-800" },
    top_rated: { label: "Top Rated", icon: Award, cls: "bg-amber-100 text-amber-800" },
    rising_talent: { label: "Rising Talent", icon: Star, cls: "bg-blue-100 text-blue-800" },
    equipment_ready: { label: "Equipment Ready", icon: Shield, cls: "bg-violet-100 text-violet-800" },
    complete_profile: { label: "Verified Profile", icon: Shield, cls: "bg-primary/10 text-primary" },
};

export default function TalentDetail() {
    const { workerId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [myJobs, setMyJobs] = useState([]);
    const [inviteJob, setInviteJob] = useState("");
    const [inviteMsg, setInviteMsg] = useState("");

    useEffect(() => {
        api.get(`/workers/${workerId}`).then((r) => setData(r.data));
        if (user?.role === "farm_owner") {
            api.get("/jobs/mine").then((r) => setMyJobs(r.data.filter((j) => ["published", "partially_filled"].includes(j.status))));
        }
    }, [workerId, user]);

    const invite = async () => {
        if (!inviteJob) return toast.error("Pick a job to invite to");
        try {
            await api.post(`/workers/${workerId}/invite`, { job_id: inviteJob, message: inviteMsg });
            toast.success("Invitation sent");
            setInviteJob(""); setInviteMsg("");
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Failed");
        }
    };

    const openChat = async () => {
        const { data: th } = await api.post("/chats", { other_user_id: workerId });
        navigate(`/messages?thread=${th.thread_id}`);
    };

    if (!data) return <Layout><div className="skeleton h-32 rounded-2xl" /></Layout>;
    const { profile, user: u, location, rating, badges, reviews } = data;
    const initials = (u?.full_name || "?").charAt(0).toUpperCase();

    return (
        <Layout>
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4" data-testid="talent-detail-back">
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Talent
            </Button>
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 md:p-7 border-border/60">
                        <div className="flex items-start gap-4">
                            <Avatar className="h-20 w-20">
                                {u?.picture && <AvatarImage src={u.picture} />}
                                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">{initials}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{u?.full_name || "Farm Partner"}</h1>
                                <div className="mt-1 text-muted-foreground">{profile?.public_title || "Skilled Farm Partner"}</div>
                                {(location?.village || location?.district) && (
                                    <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                                        <MapPin className="h-4 w-4" />
                                        {[location.village, location.taluk, location.district].filter(Boolean).join(", ")}
                                    </div>
                                )}
                                {rating?.count > 0 && (
                                    <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
                                        <Star className="h-4 w-4 fill-accent text-accent" />
                                        {rating.avg.toFixed(1)} · {rating.count} reviews
                                    </div>
                                )}
                            </div>
                        </div>
                        {(badges || []).length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-2">
                                {badges.map((b) => {
                                    const m = BADGE_META[b]; if (!m) return null;
                                    const Icon = m.icon;
                                    return (
                                        <span key={b} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${m.cls}`}>
                                            <Icon className="h-3 w-3" /> {m.label}
                                        </span>
                                    );
                                })}
                            </div>
                        )}
                        {profile?.short_pitch && (
                            <div className="mt-6 pt-6 border-t">
                                <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-bold">About</h3>
                                <p className="mt-2 text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">{profile.short_pitch}</p>
                            </div>
                        )}
                        {(profile?.skill_tags || []).length > 0 && (
                            <div className="mt-6 pt-6 border-t">
                                <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Skills</h3>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {profile.skill_tags.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                                </div>
                            </div>
                        )}
                        {(profile?.equipment || []).length > 0 && (
                            <div className="mt-6 pt-6 border-t">
                                <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Equipment</h3>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {profile.equipment.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                                </div>
                            </div>
                        )}
                    </Card>

                    {reviews?.length > 0 && (
                        <Card className="p-6 border-border/60">
                            <h3 className="font-semibold mb-4">Recent reviews</h3>
                            <div className="space-y-4">
                                {reviews.slice(0, 5).map((r) => (
                                    <div key={r.review_id} className="pb-4 border-b border-border/40 last:border-0">
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-accent text-accent" : "text-muted-foreground/30"}`} />
                                            ))}
                                        </div>
                                        <p className="mt-1.5 text-sm">{r.comment}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>

                <div className="space-y-4">
                    {(profile?.expected_fare_min || profile?.expected_fare_max) && (
                        <Card className="p-5 border-border/60">
                            <div className="text-xs uppercase tracking-wider text-muted-foreground">Expected fare</div>
                            <div className="mt-2 flex items-baseline gap-1">
                                <IndianRupee className="h-5 w-5 text-primary" />
                                <span className="text-2xl font-semibold">{profile.expected_fare_min || 0} – {profile.expected_fare_max || 0}</span>
                                <span className="text-sm text-muted-foreground ml-1">/ {profile.fare_unit || "day"}</span>
                            </div>
                            <div className="mt-3 text-xs text-muted-foreground">
                                Travel radius: {profile.travel_radius_km || 0} km
                            </div>
                        </Card>
                    )}

                    {user?.role === "farm_owner" && (
                        <>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button className="w-full rounded-full h-12" data-testid="invite-worker-btn">
                                        <UserPlus className="h-4 w-4 mr-1.5" /> Invite to a job
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Invite {u?.full_name} to apply</DialogTitle></DialogHeader>
                                    <div className="space-y-3">
                                        <Label>Select your active job</Label>
                                        <Select value={inviteJob} onValueChange={setInviteJob}>
                                            <SelectTrigger className="h-11" data-testid="invite-job-select"><SelectValue placeholder="Pick a job..." /></SelectTrigger>
                                            <SelectContent>
                                                {myJobs.length === 0 && <div className="p-3 text-xs text-muted-foreground">No active jobs. Post one first.</div>}
                                                {myJobs.map((j) => <SelectItem key={j.job_id} value={j.job_id}>{j.title}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <Label>Personal message (optional)</Label>
                                        <Textarea rows={3} value={inviteMsg} onChange={(e) => setInviteMsg(e.target.value)} placeholder="Hi! I think you'd be a great fit..." />
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={invite} data-testid="send-invite">Send invitation</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                            <Button variant="outline" className="w-full rounded-full h-12" onClick={openChat} data-testid="msg-worker-btn">
                                <MessageSquare className="h-4 w-4 mr-1.5" /> Message
                            </Button>
                        </>
                    )}
                    <Button
                        variant="outline" className="w-full rounded-full h-12"
                        onClick={async () => { await api.post(`/workers/${workerId}/save`); toast.success("Saved"); }}
                    >
                        <Bookmark className="h-4 w-4 mr-1.5" /> Save profile
                    </Button>
                </div>
            </div>
        </Layout>
    );
}

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { EmptyState } from "../components/EmptyState";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { FolderKanban, Plus, IndianRupee, CheckCircle2, Clock } from "lucide-react";

export default function Contracts() {
    const [items, setItems] = useState([]);
    const [selected, setSelected] = useState(null);
    const [milestones, setMilestones] = useState([]);
    const [ms, setMs] = useState({ title: "", description: "", amount: "", due_date: "" });
    const { user } = useAuth();
    const navigate = useNavigate();

    const load = async () => {
        const { data } = await api.get("/contracts");
        setItems(data);
    };
    useEffect(() => { load(); }, []);

    const openContract = async (c) => {
        setSelected(c);
        const { data } = await api.get(`/contracts/${c.contract_id}`);
        setMilestones(data.milestones || []);
    };

    const addMs = async () => {
        try {
            await api.post(`/contracts/${selected.contract_id}/milestones`, {
                ...ms, amount: Number(ms.amount),
            });
            toast.success("Milestone added");
            const { data } = await api.get(`/contracts/${selected.contract_id}`);
            setMilestones(data.milestones);
            setMs({ title: "", description: "", amount: "", due_date: "" });
        } catch (e) { toast.error("Failed"); }
    };
    const fund = async (mid) => {
        await api.post(`/milestones/${mid}/fund`);
        toast.success("Funded (mock Razorpay)");
        const { data } = await api.get(`/contracts/${selected.contract_id}`);
        setMilestones(data.milestones);
    };
    const approve = async (mid) => {
        await api.post(`/milestones/${mid}/approve`);
        const { data } = await api.get(`/contracts/${selected.contract_id}`);
        setMilestones(data.milestones);
    };
    const release = async (mid) => {
        await api.post(`/milestones/${mid}/release`);
        toast.success("Payment released");
        const { data } = await api.get(`/contracts/${selected.contract_id}`);
        setMilestones(data.milestones);
    };

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Contracts</h1>
            <p className="mt-1 text-muted-foreground">Active engagements between Farm Owners and Farm Partners.</p>

            {items.length === 0 ? (
                <div className="mt-8">
                    <EmptyState icon={FolderKanban} title="No contracts yet" description="Contracts are created when a proposal is accepted." testId="no-contracts" />
                </div>
            ) : (
                <div className="mt-8 grid lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-1 space-y-3">
                        {items.map(c => (
                            <Card
                                key={c.contract_id}
                                className={`p-4 cursor-pointer border-border/60 hover:border-primary/40 transition-colors ${selected?.contract_id === c.contract_id ? "border-primary/70 shadow-sm" : ""}`}
                                onClick={() => openContract(c)}
                                data-testid={`contract-${c.contract_id}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="font-semibold truncate">{c.job?.title || "Contract"}</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            with {user?.user_id === c.owner_user_id ? c.partner?.full_name : c.owner?.full_name}
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="shrink-0">{c.status}</Badge>
                                </div>
                                <div className="mt-3 text-sm font-semibold text-primary">₹{c.agreed_amount}</div>
                            </Card>
                        ))}
                    </div>
                    <div className="lg:col-span-2">
                        {selected ? (
                            <Card className="p-6 border-border/60">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-xl font-semibold">{selected.job?.title}</h3>
                                        <div className="text-sm text-muted-foreground mt-1">
                                            Agreed amount: ₹{selected.agreed_amount} · {selected.payment_model}
                                        </div>
                                    </div>
                                    {user?.user_id === selected.owner_user_id && (
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button size="sm" className="rounded-full" data-testid="add-milestone">
                                                    <Plus className="h-4 w-4 mr-1" /> Add milestone
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader><DialogTitle>Add milestone</DialogTitle></DialogHeader>
                                                <div className="space-y-3">
                                                    <div><Label>Title</Label><Input value={ms.title} onChange={e => setMs({ ...ms, title: e.target.value })} /></div>
                                                    <div><Label>Description</Label><Textarea value={ms.description} onChange={e => setMs({ ...ms, description: e.target.value })} rows={3} /></div>
                                                    <div><Label>Amount (₹)</Label><Input type="number" value={ms.amount} onChange={e => setMs({ ...ms, amount: e.target.value })} /></div>
                                                    <div><Label>Due date</Label><Input type="date" value={ms.due_date} onChange={e => setMs({ ...ms, due_date: e.target.value })} /></div>
                                                </div>
                                                <DialogFooter>
                                                    <Button onClick={addMs}>Add</Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                </div>
                                <div className="mt-6 space-y-3">
                                    <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Milestones</h4>
                                    {milestones.length === 0 ? (
                                        <p className="text-sm text-muted-foreground py-6 text-center">No milestones yet.</p>
                                    ) : milestones.map(m => (
                                        <div key={m.milestone_id} className="p-4 rounded-xl border border-border/60" data-testid={`ms-${m.milestone_id}`}>
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <div className="font-semibold">{m.title}</div>
                                                    <div className="text-xs text-muted-foreground mt-1">{m.description}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-semibold text-primary">₹{m.amount}</div>
                                                    <Badge variant="secondary" className="mt-1 text-xs">{m.status}</Badge>
                                                </div>
                                            </div>
                                            <div className="mt-3 flex gap-2 flex-wrap">
                                                {user?.user_id === selected.owner_user_id && m.status === "pending" && (
                                                    <Button size="sm" onClick={() => fund(m.milestone_id)} data-testid={`fund-${m.milestone_id}`}>
                                                        <IndianRupee className="h-3.5 w-3.5 mr-1" /> Fund via Razorpay
                                                    </Button>
                                                )}
                                                {m.status === "funded" && (
                                                    <Button size="sm" variant="outline" onClick={() => approve(m.milestone_id)}>
                                                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark approved
                                                    </Button>
                                                )}
                                                {m.status === "approved" && user?.user_id === selected.owner_user_id && (
                                                    <Button size="sm" onClick={() => release(m.milestone_id)} data-testid={`release-${m.milestone_id}`}>
                                                        Release to Partner
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        ) : (
                            <Card className="p-10 text-center border-border/60 border-dashed">
                                <p className="text-muted-foreground text-sm">Select a contract to view details</p>
                            </Card>
                        )}
                    </div>
                </div>
            )}
        </Layout>
    );
}

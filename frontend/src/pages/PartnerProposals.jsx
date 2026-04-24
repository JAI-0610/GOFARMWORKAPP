import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { FileText, ClipboardList, MapPin } from "lucide-react";

export default function PartnerProposals() {
    const [items, setItems] = useState([]);
    const navigate = useNavigate();
    useEffect(() => { api.get("/proposals/mine").then(r => setItems(r.data)); }, []);

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">My proposals</h1>
            <p className="mt-1 text-muted-foreground">Track your submissions and outcomes.</p>

            <div className="mt-8 space-y-3">
                {items.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title="No proposals yet"
                        description="Find nearby jobs and send your first proposal."
                        action={() => navigate("/partner/find")}
                        actionLabel="Browse jobs"
                    />
                ) : items.map(p => (
                    <Card key={p.proposal_id} className="p-5 border-border/60 hover:border-primary/40 transition-colors" data-testid={`prop-${p.proposal_id}`}>
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div>
                                <h3 className="font-semibold">{p.job?.title || "Job"}</h3>
                                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {[p.job?.village, p.job?.taluk, p.job?.district].filter(Boolean).join(", ") || "—"}
                                </div>
                                <p className="mt-2 text-sm text-foreground/80 line-clamp-2">{p.message}</p>
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-semibold">₹{p.bid_amount}</div>
                                <Badge className="mt-1" variant={
                                    p.status === "accepted" ? "default" :
                                    p.status === "rejected" ? "destructive" : "secondary"
                                }>{p.status}</Badge>
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => navigate(`/partner/jobs/${p.job_id}`)}>View job</Button>
                            {p.status === "pending" && (
                                <Button variant="ghost" size="sm" onClick={async () => {
                                    await api.post(`/proposals/${p.proposal_id}/withdraw`);
                                    setItems(items.map(x => x.proposal_id === p.proposal_id ? { ...x, status: "withdrawn" } : x));
                                }}>Withdraw</Button>
                            )}
                        </div>
                    </Card>
                ))}
            </div>
        </Layout>
    );
}

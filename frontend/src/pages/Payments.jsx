import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { EmptyState } from "../components/EmptyState";
import { Wallet } from "lucide-react";

export default function Payments() {
    const [items, setItems] = useState([]);
    const { user } = useAuth();
    useEffect(() => { api.get("/payments/history").then(r => setItems(r.data)); }, []);

    const inflow = items.filter(p => p.payee_user_id === user?.user_id).reduce((s, p) => s + (p.amount || 0), 0);
    const outflow = items.filter(p => p.payer_user_id === user?.user_id).reduce((s, p) => s + (p.amount || 0), 0);

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Payments</h1>
            <p className="mt-1 text-muted-foreground">Powered by Razorpay. (Mock environment — add RAZORPAY_KEY_ID/SECRET in backend/.env.)</p>

            <div className="mt-6 grid sm:grid-cols-3 gap-4">
                <Card className="p-5 border-border/60">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Inflow</div>
                    <div className="mt-2 text-2xl font-semibold text-primary">₹{inflow.toLocaleString()}</div>
                </Card>
                <Card className="p-5 border-border/60">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Outflow</div>
                    <div className="mt-2 text-2xl font-semibold">₹{outflow.toLocaleString()}</div>
                </Card>
                <Card className="p-5 border-border/60">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Total transactions</div>
                    <div className="mt-2 text-2xl font-semibold">{items.length}</div>
                </Card>
            </div>

            <div className="mt-8">
                <h3 className="font-semibold">Transaction history</h3>
                <div className="mt-3 space-y-2">
                    {items.length === 0 ? (
                        <EmptyState icon={Wallet} title="No payments yet" description="Payments will appear here once contracts are funded." />
                    ) : items.map(p => (
                        <Card key={p.payment_id} className="p-4 border-border/60 flex items-center justify-between" data-testid={`pay-${p.payment_id}`}>
                            <div>
                                <div className="text-sm font-semibold">{p.payment_type?.replace("_", " ")}</div>
                                <div className="text-xs text-muted-foreground">{p.created_at?.split("T")[0]} · {p.razorpay_payment_id || "—"}</div>
                            </div>
                            <div className="text-right">
                                <div className={`font-semibold ${p.payee_user_id === user?.user_id ? "text-primary" : ""}`}>
                                    {p.payee_user_id === user?.user_id ? "+" : "-"} ₹{p.amount}
                                </div>
                                <Badge variant="secondary" className="text-xs mt-0.5">{p.payment_status}</Badge>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </Layout>
    );
}

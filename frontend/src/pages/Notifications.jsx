import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { Bell, CheckCheck } from "lucide-react";

export default function Notifications() {
    const [items, setItems] = useState([]);
    const load = () => api.get("/notifications").then(r => setItems(r.data));
    useEffect(() => { load(); }, []);

    const markAllRead = async () => {
        await api.post("/notifications/mark-all-read");
        load();
    };

    return (
        <Layout>
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-semibold tracking-tight">Notifications</h1>
                {items.some(n => !n.read) && (
                    <Button variant="outline" size="sm" onClick={markAllRead} data-testid="mark-all-read">
                        <CheckCheck className="h-4 w-4 mr-1.5" /> Mark all read
                    </Button>
                )}
            </div>
            <div className="mt-6 space-y-2">
                {items.length === 0 ? (
                    <EmptyState icon={Bell} title="No notifications" description="Activity alerts will show up here." />
                ) : items.map(n => (
                    <Card key={n.notif_id} className={`p-4 border-border/60 ${!n.read ? "bg-primary/5 border-primary/20" : ""}`} data-testid={`notif-${n.notif_id}`}>
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="font-semibold text-sm">{n.title}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{n.body}</div>
                                <div className="text-[10px] text-muted-foreground mt-1.5">{n.created_at?.split("T")[0]}</div>
                            </div>
                            {!n.read && <Badge className="bg-primary text-primary-foreground text-[10px]">New</Badge>}
                        </div>
                    </Card>
                ))}
            </div>
        </Layout>
    );
}

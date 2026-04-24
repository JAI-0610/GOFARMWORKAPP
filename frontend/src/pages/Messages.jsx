import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { EmptyState } from "../components/EmptyState";
import { MessageSquare, Send } from "lucide-react";

export default function Messages() {
    const [threads, setThreads] = useState([]);
    const [active, setActive] = useState(null);
    const [msgs, setMsgs] = useState([]);
    const [text, setText] = useState("");
    const { user } = useAuth();
    const endRef = useRef(null);
    const [sp] = useSearchParams();

    useEffect(() => {
        api.get("/chats").then(r => {
            setThreads(r.data);
            const threadId = sp.get("thread");
            const pick = threadId ? r.data.find(t => t.thread_id === threadId) : r.data[0];
            if (pick) setActive(pick);
        });
    }, [sp]);

    useEffect(() => {
        if (!active) return;
        api.get(`/chats/${active.thread_id}/messages`).then(r => setMsgs(r.data));
    }, [active]);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

    const send = async () => {
        if (!text.trim()) return;
        const { data } = await api.post(`/chats/${active.thread_id}/messages`, { text });
        setMsgs([...msgs, data]);
        setText("");
    };

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Messages</h1>

            {threads.length === 0 ? (
                <div className="mt-8">
                    <EmptyState icon={MessageSquare} title="No conversations yet" description="Start a chat from a job or proposal." />
                </div>
            ) : (
                <div className="mt-6 grid lg:grid-cols-3 gap-4 h-[calc(100vh-200px)]">
                    <Card className="border-border/60 overflow-y-auto">
                        {threads.map(t => (
                            <button
                                key={t.thread_id}
                                onClick={() => setActive(t)}
                                className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-secondary transition-colors ${active?.thread_id === t.thread_id ? "bg-secondary" : ""}`}
                                data-testid={`thread-${t.thread_id}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                        {t.other_user?.picture && <AvatarImage src={t.other_user.picture} />}
                                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                            {(t.other_user?.full_name || "U").charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <div className="font-medium text-sm truncate">{t.other_user?.full_name || "User"}</div>
                                        <div className="text-xs text-muted-foreground truncate">{t.last_message || t.job?.title || "—"}</div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </Card>
                    <Card className="lg:col-span-2 border-border/60 flex flex-col">
                        {active ? (
                            <>
                                <div className="p-4 border-b border-border/50 flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                        {active.other_user?.picture && <AvatarImage src={active.other_user.picture} />}
                                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                            {(active.other_user?.full_name || "U").charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-semibold text-sm">{active.other_user?.full_name || "User"}</div>
                                        <div className="text-xs text-muted-foreground">{active.job?.title || ""}</div>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-background/40">
                                    {msgs.map(m => {
                                        const mine = m.sender_user_id === user?.user_id;
                                        return (
                                            <div key={m.message_id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                                                <div className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                                                    {m.text}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={endRef} />
                                </div>
                                <div className="p-3 border-t flex gap-2">
                                    <Input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Type a message..." className="h-11" data-testid="msg-input" />
                                    <Button onClick={send} className="rounded-full" data-testid="msg-send">
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Select a conversation</div>
                        )}
                    </Card>
                </div>
            )}
        </Layout>
    );
}

import React, { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

const WELCOME = {
    role: "bot",
    text: "Hi! I'm the Go Farm Work helper. Ask me about platform fees, the ₹400 cash booking fee, posting jobs, wallets, or anything else. I'll point you to the right place.",
};

export default function ChatbotWidget() {
    const [open, setOpen] = useState(false);
    const [msgs, setMsgs] = useState([WELCOME]);
    const [faqs, setFaqs] = useState([]);
    const [input, setInput] = useState("");
    const [busy, setBusy] = useState(false);
    const endRef = useRef(null);

    useEffect(() => {
        if (open && faqs.length === 0) {
            api.get("/chatbot/faq").then((r) => setFaqs(r.data));
        }
    }, [open, faqs.length]);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

    const send = async (text) => {
        const q = (text ?? input).trim();
        if (!q) return;
        setMsgs((m) => [...m, { role: "user", text: q }]);
        setInput(""); setBusy(true);
        try {
            const { data } = await api.post("/chatbot/message", {
                message: q,
                context_page: window.location.pathname,
            });
            setMsgs((m) => [...m, {
                role: "bot",
                text: data.reply,
                suggestions: data.suggestions,
            }]);
        } catch (e) {
            setMsgs((m) => [...m, { role: "bot", text: "Sorry, something went wrong. Please try again." }]);
        } finally { setBusy(false); }
    };

    return (
        <>
            <button
                onClick={() => setOpen((o) => !o)}
                className="fixed bottom-20 right-5 md:bottom-24 md:right-6 h-14 w-14 rounded-full brand-gradient text-white shadow-xl hover:scale-105 transition-transform z-50 flex items-center justify-center"
                aria-label="Open helper chat"
                data-testid="chatbot-toggle"
            >
                {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="fixed bottom-40 right-5 md:right-6 z-50 w-[calc(100vw-2.5rem)] sm:w-[380px] max-h-[70vh]"
                    >
                        <Card className="flex flex-col h-[520px] max-h-[70vh] border-border/60 shadow-2xl overflow-hidden">
                            <div className="brand-gradient text-white p-4 flex items-start gap-3">
                                <div className="h-9 w-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center">
                                    <Sparkles className="h-4 w-4 text-accent" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-sm">Go Farm Work Helper</div>
                                    <div className="text-[11px] text-white/80">
                                        Answers based on our FAQ — for human support, tap &quot;Talk to support&quot; below.
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-background/50">
                                {msgs.map((m, i) => (
                                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                                            m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                                        }`}>
                                            {m.text}
                                            {m.suggestions && m.suggestions.length > 0 && (
                                                <div className="mt-2.5 flex flex-col gap-1.5">
                                                    {m.suggestions.map((s) => (
                                                        <button
                                                            key={s.id} onClick={() => send(s.q)}
                                                            className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-card border border-border/60 hover:border-primary/40 transition-colors"
                                                        >
                                                            {s.q}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {msgs.length === 1 && faqs.length > 0 && (
                                    <div className="pt-2">
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 px-1">
                                            Quick questions
                                        </div>
                                        <div className="space-y-1.5">
                                            {faqs.slice(0, 5).map((f) => (
                                                <button
                                                    key={f.id} onClick={() => send(f.q)}
                                                    className="w-full text-left text-xs px-3 py-2 rounded-lg bg-card border border-border/60 hover:border-primary/40 hover:bg-secondary/50 transition-colors"
                                                    data-testid={`chatbot-faq-${f.id}`}
                                                >
                                                    {f.q}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div ref={endRef} />
                            </div>
                            <div className="p-3 border-t border-border/60 bg-card">
                                <div className="flex gap-2">
                                    <Input
                                        value={input} onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && send()}
                                        placeholder="Ask a question..." className="h-10"
                                        data-testid="chatbot-input"
                                    />
                                    <Button onClick={() => send()} disabled={busy} size="icon" className="rounded-full h-10 w-10" data-testid="chatbot-send">
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="mt-1.5 text-[10px] text-muted-foreground text-center">
                                    Powered by our FAQ knowledge base · not a generative AI
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

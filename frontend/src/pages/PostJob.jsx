import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, MapPin, IndianRupee, Clock, FileText } from "lucide-react";

export default function PostJob() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [categories, setCategories] = useState([]);
    const [crops, setCrops] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [taluks, setTaluks] = useState([]);
    const [villages, setVillages] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        title: "", description: "", category_id: "",
        crop_type: "", work_type: "", land_size: "",
        budget_type: "fixed", budget_min: "", budget_max: "",
        payment_mode: "online",
        urgency: "normal", start_date: "", end_date: "",
        district: "", taluk: "", village: "",
        workers_needed: 1, status: "published",
    });

    useEffect(() => {
        (async () => {
            const [c, cr, d] = await Promise.all([
                api.get("/categories"), api.get("/crops"), api.get("/locations/districts"),
            ]);
            setCategories(c.data); setCrops(cr.data); setDistricts(d.data);
        })();
    }, []);

    useEffect(() => {
        if (form.district) {
            const d = districts.find(x => x.name === form.district);
            if (d) api.get("/locations/taluks", { params: { district_id: d.district_id } }).then(r => setTaluks(r.data));
        }
    }, [form.district, districts]);

    useEffect(() => {
        if (form.taluk) {
            const tl = taluks.find(x => x.name === form.taluk);
            if (tl) api.get("/locations/villages", { params: { taluk_id: tl.taluk_id } }).then(r => setVillages(r.data));
        }
    }, [form.taluk, taluks]);

    const update = (p) => setForm(f => ({ ...f, ...p }));

    const canNext = () => {
        if (step === 1) return form.category_id && form.title;
        if (step === 2) return form.description;
        if (step === 3) return form.district;
        return true;
    };

    const submit = async () => {
        setSubmitting(true);
        try {
            const payload = {
                ...form,
                workers_needed: Number(form.workers_needed) || 1,
                budget_min: form.budget_min ? Number(form.budget_min) : null,
                budget_max: form.budget_max ? Number(form.budget_max) : null,
            };
            const { data } = await api.post("/jobs", payload);
            if (payload.status === "published") {
                await api.post(`/jobs/${data.job_id}/publish`);
            }
            toast.success("Job posted successfully!");
            navigate(`/owner/jobs/${data.job_id}`, { replace: true });
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Failed to post job");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-3xl mx-auto">
                <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4" data-testid="post-back">
                    <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
                </Button>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Post new work</h1>
                <p className="mt-2 text-muted-foreground">Describe the work. Farm Partners near you will apply.</p>

                <div className="mt-6 flex items-center gap-2">
                    {[1, 2, 3, 4].map(n => (
                        <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-primary" : "bg-muted"}`} />
                    ))}
                </div>
                <div className="mt-2 text-xs text-muted-foreground">Step {step} of 4</div>

                <motion.div key={step} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="mt-8">
                    {step === 1 && (
                        <div className="space-y-5">
                            <h2 className="text-xl font-semibold">Category & title</h2>
                            <F label="Category">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-2">
                                    {categories.map(c => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => update({ category_id: c.id })}
                                            data-testid={`post-cat-${c.id}`}
                                            className={`text-left px-3 py-2.5 rounded-lg border text-sm transition-all ${
                                                form.category_id === c.id ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40"
                                            }`}
                                        >
                                            {c.name}
                                        </button>
                                    ))}
                                </div>
                            </F>
                            <F label="Job title">
                                <Input className="h-12" value={form.title} onChange={e => update({ title: e.target.value })} placeholder="E.g. 2 acres paddy harvesting – need 4 workers" data-testid="post-title" />
                            </F>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-5">
                            <h2 className="text-xl font-semibold">Details</h2>
                            <F label="Description">
                                <Textarea value={form.description} onChange={e => update({ description: e.target.value })} rows={6} placeholder="Describe the work, timing, tools needed, expectations..." data-testid="post-description" />
                            </F>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <F label="Crop type (optional)">
                                    <Select value={form.crop_type} onValueChange={(v) => update({ crop_type: v })}>
                                        <SelectTrigger className="h-12"><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {crops.map(c => <SelectItem key={c.crop_id} value={c.name}>{c.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </F>
                                <F label="Land size (optional)">
                                    <Input className="h-12" value={form.land_size} onChange={e => update({ land_size: e.target.value })} placeholder="E.g. 2 acres" />
                                </F>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <F label="Workers needed">
                                    <Input type="number" min="1" className="h-12" value={form.workers_needed} onChange={e => update({ workers_needed: e.target.value })} data-testid="post-workers" />
                                </F>
                                <F label="Urgency">
                                    <Select value={form.urgency} onValueChange={(v) => update({ urgency: v })}>
                                        <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="normal">Normal</SelectItem>
                                            <SelectItem value="urgent">Urgent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </F>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-5">
                            <h2 className="text-xl font-semibold">Location & schedule</h2>
                            <div className="grid sm:grid-cols-3 gap-4">
                                <F label="District">
                                    <Select value={form.district} onValueChange={v => update({ district: v, taluk: "", village: "" })}>
                                        <SelectTrigger className="h-12" data-testid="post-district"><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {districts.map(d => <SelectItem key={d.district_id} value={d.name}>{d.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </F>
                                <F label="Taluk">
                                    <Select value={form.taluk} onValueChange={v => update({ taluk: v, village: "" })} disabled={!form.district}>
                                        <SelectTrigger className="h-12"><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {taluks.map(x => <SelectItem key={x.taluk_id} value={x.name}>{x.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </F>
                                <F label="Village">
                                    <Select value={form.village} onValueChange={v => update({ village: v })} disabled={!form.taluk}>
                                        <SelectTrigger className="h-12"><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {villages.map(x => <SelectItem key={x.village_id} value={x.name}>{x.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </F>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <F label="Start date">
                                    <Input type="date" className="h-12" value={form.start_date} onChange={e => update({ start_date: e.target.value })} />
                                </F>
                                <F label="End date (optional)">
                                    <Input type="date" className="h-12" value={form.end_date} onChange={e => update({ end_date: e.target.value })} />
                                </F>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-5">
                            <h2 className="text-xl font-semibold">Payment</h2>
                            <F label="Payment type">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {[
                                        { k: "fixed", label: "Fixed price" },
                                        { k: "daily", label: "Daily wage" },
                                        { k: "hourly", label: "Hourly" },
                                        { k: "milestone", label: "Milestone" },
                                        { k: "seasonal", label: "Seasonal contract" },
                                    ].map(p => (
                                        <button
                                            key={p.k}
                                            type="button"
                                            onClick={() => update({ budget_type: p.k })}
                                            className={`px-4 py-3 rounded-xl border text-sm font-medium ${
                                                form.budget_type === p.k ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40"
                                            }`}
                                            data-testid={`post-btype-${p.k}`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </F>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <F label={`Minimum ₹`}>
                                    <Input type="number" className="h-12" value={form.budget_min} onChange={e => update({ budget_min: e.target.value })} data-testid="post-bmin" />
                                </F>
                                <F label={`Maximum ₹`}>
                                    <Input type="number" className="h-12" value={form.budget_max} onChange={e => update({ budget_max: e.target.value })} data-testid="post-bmax" />
                                </F>
                            </div>

                            <F label="How will you pay the worker?">
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { k: "online", t: "Pay online (via app)", d: "Funds held in escrow, released after approval. 5% platform fee on bid." },
                                        { k: "cash", t: "Pay in cash (offline)", d: "₹400 booking fee charged on hire. You hand over the salary directly to the worker." },
                                    ].map(opt => (
                                        <button
                                            key={opt.k} type="button"
                                            onClick={() => update({ payment_mode: opt.k })}
                                            className={`text-left p-4 rounded-xl border-2 transition-all ${
                                                form.payment_mode === opt.k ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                                            }`}
                                            data-testid={`post-pmode-${opt.k}`}
                                        >
                                            <div className="font-semibold text-sm">{opt.t}</div>
                                            <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{opt.d}</div>
                                        </button>
                                    ))}
                                </div>
                            </F>

                            <Card className="p-5 border-border/60 bg-secondary/40">
                                <h3 className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> Review</h3>
                                <div className="mt-3 text-sm space-y-2">
                                    <div><span className="text-muted-foreground">Title:</span> {form.title || "—"}</div>
                                    <div><span className="text-muted-foreground">Category:</span> {categories.find(c => c.id === form.category_id)?.name || "—"}</div>
                                    <div><span className="text-muted-foreground">Location:</span> {[form.village, form.taluk, form.district].filter(Boolean).join(", ") || "—"}</div>
                                    <div><span className="text-muted-foreground">Pay:</span> ₹{form.budget_min || 0} – ₹{form.budget_max || 0} ({form.budget_type})</div>
                                    <div><span className="text-muted-foreground">Workers:</span> {form.workers_needed}</div>
                                </div>
                            </Card>
                        </div>
                    )}
                </motion.div>

                <div className="mt-10 flex items-center justify-between">
                    <Button variant="ghost" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1} data-testid="post-back-step">
                        <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
                    </Button>
                    {step < 4 ? (
                        <Button
                            onClick={() => canNext() ? setStep(s => s + 1) : toast.error("Please complete required fields")}
                            className="rounded-full px-6 h-11"
                            data-testid="post-next"
                        >
                            Next <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button onClick={submit} disabled={submitting} className="rounded-full px-6 h-11" data-testid="post-submit">
                            {submitting ? "Posting..." : "Publish job"}
                        </Button>
                    )}
                </div>
            </div>
        </Layout>
    );
}

const F = ({ label, children }) => (
    <div className="space-y-1.5"><Label className="text-sm">{label}</Label>{children}</div>
);

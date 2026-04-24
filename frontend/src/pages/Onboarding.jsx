import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { api } from "../lib/api";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import { Check, Tractor, User, ArrowRight, ArrowLeft } from "lucide-react";

export default function Onboarding() {
    const navigate = useNavigate();
    const { user, completeOnboarding } = useAuth();
    const { t } = useI18n();
    const [step, setStep] = useState(user?.role ? 2 : 1);
    const [form, setForm] = useState({
        role: user?.role || "",
        full_name: user?.full_name || "",
        phone: user?.phone || "",
        district: "",
        taluk: "",
        village: "",
        preferred_language: "en",
        farm_name: "",
        main_crops: [],
        farm_type: "",
        skills: [],
        work_categories: [],
        availability: "flexible",
        languages_spoken: [],
    });
    const [districts, setDistricts] = useState([]);
    const [taluks, setTaluks] = useState([]);
    const [villages, setVillages] = useState([]);
    const [crops, setCrops] = useState([]);
    const [skills, setSkills] = useState([]);
    const [categories, setCategories] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (user?.onboarded) navigate("/dashboard", { replace: true });
    }, [user, navigate]);

    useEffect(() => {
        (async () => {
            const [dRes, cRes, cropRes, sRes] = await Promise.all([
                api.get("/locations/districts"),
                api.get("/categories"),
                api.get("/crops"),
                api.get("/skills"),
            ]);
            setDistricts(dRes.data);
            setCategories(cRes.data);
            setCrops(cropRes.data);
            setSkills(sRes.data);
        })();
    }, []);

    useEffect(() => {
        if (form.district) {
            const d = districts.find((x) => x.name === form.district);
            if (d) api.get("/locations/taluks", { params: { district_id: d.district_id } }).then((r) => setTaluks(r.data));
        } else {
            setTaluks([]); setVillages([]);
        }
    }, [form.district, districts]);

    useEffect(() => {
        if (form.taluk) {
            const tl = taluks.find((x) => x.name === form.taluk);
            if (tl) api.get("/locations/villages", { params: { taluk_id: tl.taluk_id } }).then((r) => setVillages(r.data));
        } else {
            setVillages([]);
        }
    }, [form.taluk, taluks]);

    const update = (patch) => setForm((f) => ({ ...f, ...patch }));
    const toggle = (key, val) => {
        setForm((f) => {
            const arr = f[key] || [];
            return { ...f, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
        });
    };

    const selectRole = (role) => {
        update({ role });
        setStep(2);
    };

    const canNext = () => {
        if (step === 2) return form.full_name && form.district && form.taluk && form.village;
        return true;
    };

    const finish = async () => {
        setSaving(true);
        try {
            await completeOnboarding(form);
            toast.success("Welcome to Go Farm Work!");
            navigate("/dashboard", { replace: true });
        } catch (e) {
            toast.error("Could not save. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <header className="sticky top-0 z-30 glass border-b border-border/60">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 flex h-16 items-center justify-between">
                    <Logo />
                    <LanguageSwitcher />
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-14">
                <Stepper step={step} total={form.role === "farm_owner" ? 3 : 3} />

                {step === 1 && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
                        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("onboarding.role_title")}</h1>
                        <p className="mt-2 text-muted-foreground">{t("onboarding.role_sub")}</p>
                        <div className="mt-8 grid md:grid-cols-2 gap-4">
                            <RoleCard
                                icon={<Tractor className="h-6 w-6" />}
                                title={t("onboarding.owner_card_t")}
                                desc={t("onboarding.owner_card_d")}
                                testId="role-owner"
                                onClick={() => selectRole("farm_owner")}
                            />
                            <RoleCard
                                icon={<User className="h-6 w-6" />}
                                title={t("onboarding.partner_card_t")}
                                desc={t("onboarding.partner_card_d")}
                                testId="role-partner"
                                onClick={() => selectRole("farm_partner")}
                            />
                        </div>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
                        <h1 className="text-3xl font-semibold tracking-tight">{t("onboarding.details_title")}</h1>
                        <p className="mt-2 text-muted-foreground">Basic details to personalize Go Farm Work.</p>
                        <div className="mt-8 grid gap-5 sm:grid-cols-2">
                            <Field label={t("onboarding.details_title") ? t("auth.full_name") : "Full name"}>
                                <Input value={form.full_name} onChange={(e) => update({ full_name: e.target.value })} className="h-12" data-testid="ob-full-name" />
                            </Field>
                            <Field label={t("onboarding.phone")}>
                                <Input value={form.phone} onChange={(e) => update({ phone: e.target.value })} className="h-12" data-testid="ob-phone" placeholder="+91" />
                            </Field>
                            <Field label={t("onboarding.district")}>
                                <Select value={form.district} onValueChange={(v) => update({ district: v, taluk: "", village: "" })}>
                                    <SelectTrigger className="h-12" data-testid="ob-district"><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        {districts.map((d) => <SelectItem key={d.district_id} value={d.name}>{d.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </Field>
                            <Field label={t("onboarding.taluk")}>
                                <Select value={form.taluk} onValueChange={(v) => update({ taluk: v, village: "" })} disabled={!form.district}>
                                    <SelectTrigger className="h-12" data-testid="ob-taluk"><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        {taluks.map((x) => <SelectItem key={x.taluk_id} value={x.name}>{x.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </Field>
                            <Field label={t("onboarding.village")} className="sm:col-span-2">
                                <Select value={form.village} onValueChange={(v) => update({ village: v })} disabled={!form.taluk}>
                                    <SelectTrigger className="h-12" data-testid="ob-village"><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        {villages.map((x) => <SelectItem key={x.village_id} value={x.name}>{x.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </Field>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {form.role === "farm_owner" ? "Farm details" : "Skills & availability"}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            {form.role === "farm_owner"
                                ? "Help us understand your farm to show relevant workers."
                                : "Tell us what you do best so we can recommend the right jobs."}
                        </p>
                        <div className="mt-8 space-y-6">
                            {form.role === "farm_owner" && (
                                <>
                                    <Field label={t("onboarding.farm_name")}>
                                        <Input value={form.farm_name} onChange={(e) => update({ farm_name: e.target.value })} className="h-12" data-testid="ob-farm-name" placeholder="Sharada Farms" />
                                    </Field>
                                    <Field label={t("onboarding.farm_type")}>
                                        <Select value={form.farm_type} onValueChange={(v) => update({ farm_type: v })}>
                                            <SelectTrigger className="h-12"><SelectValue placeholder="Select" /></SelectTrigger>
                                            <SelectContent>
                                                {["Row crops", "Orchard / Plantation", "Dairy", "Poultry", "Mixed", "Organic"].map((x) => (
                                                    <SelectItem key={x} value={x}>{x}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field label={t("onboarding.main_crops")}>
                                        <ChipGroup items={crops.map((c) => c.name)} selected={form.main_crops} onToggle={(v) => toggle("main_crops", v)} testPrefix="crop" />
                                    </Field>
                                </>
                            )}
                            {form.role === "farm_partner" && (
                                <>
                                    <Field label={t("onboarding.skills")}>
                                        <ChipGroup items={skills.map((s) => s.name)} selected={form.skills} onToggle={(v) => toggle("skills", v)} testPrefix="skill" />
                                    </Field>
                                    <Field label={t("onboarding.categories_you_work")}>
                                        <ChipGroup items={categories.map((c) => c.name)} selected={form.work_categories} onToggle={(v) => toggle("work_categories", v)} testPrefix="cat" />
                                    </Field>
                                    <Field label={t("onboarding.availability")}>
                                        <Select value={form.availability} onValueChange={(v) => update({ availability: v })}>
                                            <SelectTrigger className="h-12"><SelectValue placeholder="Select" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="full_time">Full-time</SelectItem>
                                                <SelectItem value="seasonal">Seasonal</SelectItem>
                                                <SelectItem value="weekends">Weekends</SelectItem>
                                                <SelectItem value="flexible">Flexible</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field label={t("onboarding.languages_spoken")}>
                                        <ChipGroup items={["Kannada", "Hindi", "English", "Telugu", "Tamil", "Marathi"]} selected={form.languages_spoken} onToggle={(v) => toggle("languages_spoken", v)} testPrefix="lang" />
                                    </Field>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}

                <div className="mt-10 flex items-center justify-between gap-3">
                    <Button
                        variant="ghost"
                        onClick={() => setStep((s) => Math.max(1, s - 1))}
                        disabled={step === 1}
                        data-testid="ob-back"
                    >
                        <ArrowLeft className="mr-1.5 h-4 w-4" /> {t("onboarding.back")}
                    </Button>
                    {step < 3 ? (
                        <Button
                            onClick={() => canNext() ? setStep((s) => s + 1) : toast.error("Please fill required fields")}
                            className="rounded-full px-6 h-11"
                            data-testid="ob-next"
                        >
                            {t("onboarding.next")} <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button onClick={finish} disabled={saving} className="rounded-full px-6 h-11" data-testid="ob-finish">
                            {saving ? "..." : t("onboarding.finish")}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

const Stepper = ({ step, total }) => (
    <div className="flex items-center gap-2">
        {Array.from({ length: total }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i + 1 <= step ? "bg-primary" : "bg-muted"}`} />
        ))}
    </div>
);

const RoleCard = ({ icon, title, desc, onClick, testId }) => (
    <Card
        onClick={onClick}
        className="group cursor-pointer p-6 border-border/60 hover:border-primary/60 hover:-translate-y-1 transition-all"
        data-testid={testId}
    >
        <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            {icon}
        </div>
        <h3 className="mt-5 text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{desc}</p>
        <div className="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            Continue <ArrowRight className="h-3.5 w-3.5" />
        </div>
    </Card>
);

const Field = ({ label, children, className = "" }) => (
    <div className={`space-y-1.5 ${className}`}>
        <Label className="text-sm">{label}</Label>
        {children}
    </div>
);

const ChipGroup = ({ items, selected, onToggle, testPrefix = "chip" }) => (
    <div className="flex flex-wrap gap-2">
        {items.map((it) => {
            const active = selected.includes(it);
            return (
                <button
                    type="button"
                    key={it}
                    onClick={() => onToggle(it)}
                    data-testid={`${testPrefix}-${it.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        active
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-foreground/80 border-border hover:border-primary/40"
                    }`}
                >
                    {active && <Check className="inline h-3 w-3 mr-1" />} {it}
                </button>
            );
        })}
    </div>
);

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import { Sparkles, Check, X } from "lucide-react";

const PRESET_SKILLS = ["Plowing", "Sowing", "Tractor driving", "Harvester", "Sugarcane cutting", "Coconut climbing", "Pruning", "Drip setup", "Spraying", "Drone", "Cattle", "Milking", "Poultry"];
const PRESET_EQUIPMENT = ["Tractor", "Rotavator", "Sprayer", "Drone", "Power tiller", "Harvester", "Plough", "Cart", "Pump"];
const PRESET_CATEGORIES = ["Land Preparation", "Sowing", "Harvesting", "Irrigation Setup", "Pesticide Spraying", "Tractor Services", "Drone Spraying", "Coconut Climbing", "Orchard Work", "Dairy Support"];

export default function HireMe() {
    const navigate = useNavigate();
    const [p, setP] = useState({
        public_title: "",
        short_pitch: "",
        skill_tags: [],
        service_categories: [],
        expected_fare_min: "",
        expected_fare_max: "",
        fare_unit: "day",
        travel_radius_km: 25,
        profile_visibility: "public",
        open_to_work_status: "immediate",
        languages: [],
        equipment: [],
    });
    const [saving, setSaving] = useState(false);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        api.get("/workers/profile/me").then((r) => {
            if (r.data && Object.keys(r.data).length > 0) {
                setP({ ...p, ...r.data, expected_fare_min: r.data.expected_fare_min || "", expected_fare_max: r.data.expected_fare_max || "" });
            }
            setLoaded(true);
        });
        // eslint-disable-next-line
    }, []);

    const toggle = (key, val) => {
        setP((f) => {
            const arr = f[key] || [];
            return { ...f, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
        });
    };

    const save = async () => {
        setSaving(true);
        try {
            await api.post("/workers/profile", {
                ...p,
                expected_fare_min: p.expected_fare_min ? Number(p.expected_fare_min) : null,
                expected_fare_max: p.expected_fare_max ? Number(p.expected_fare_max) : null,
                travel_radius_km: Number(p.travel_radius_km) || 25,
            });
            toast.success("Your 'Hire Me' profile is published!");
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Failed");
        } finally { setSaving(false); }
    };

    if (!loaded) return <Layout><div className="skeleton h-40 rounded-2xl" /></Layout>;

    return (
        <Layout>
            <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">Your &quot;Hire Me&quot; profile</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Be discoverable in the Talent directory. Farm Owners can search, save, and invite you directly.
                        </p>
                    </div>
                </div>

                <Card className="mt-6 p-6 border-border/60 space-y-6">
                    <F label="Public title" hint="A short headline owners will see first">
                        <Input
                            className="h-12" value={p.public_title}
                            onChange={(e) => setP({ ...p, public_title: e.target.value })}
                            placeholder="e.g. Experienced sugarcane cutter & tractor operator"
                            data-testid="hireme-title"
                        />
                    </F>
                    <F label="Short pitch" hint="2–3 sentences about your experience and what you do best">
                        <Textarea
                            rows={4} value={p.short_pitch}
                            onChange={(e) => setP({ ...p, short_pitch: e.target.value })}
                            placeholder="I have 8 years of experience operating tractors and harvesters across Mandya. I bring my own equipment and travel up to 30km..."
                            data-testid="hireme-pitch"
                        />
                    </F>

                    <div className="grid sm:grid-cols-3 gap-4">
                        <F label="Min fare (₹)">
                            <Input type="number" className="h-12" value={p.expected_fare_min} onChange={(e) => setP({ ...p, expected_fare_min: e.target.value })} data-testid="hireme-fare-min" />
                        </F>
                        <F label="Max fare (₹)">
                            <Input type="number" className="h-12" value={p.expected_fare_max} onChange={(e) => setP({ ...p, expected_fare_max: e.target.value })} data-testid="hireme-fare-max" />
                        </F>
                        <F label="Per">
                            <Select value={p.fare_unit} onValueChange={(v) => setP({ ...p, fare_unit: v })}>
                                <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="day">Day</SelectItem>
                                    <SelectItem value="hour">Hour</SelectItem>
                                    <SelectItem value="job">Per job</SelectItem>
                                    <SelectItem value="month">Month</SelectItem>
                                </SelectContent>
                            </Select>
                        </F>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <F label="Travel radius (km)">
                            <Input type="number" className="h-12" value={p.travel_radius_km} onChange={(e) => setP({ ...p, travel_radius_km: e.target.value })} />
                        </F>
                        <F label="Open to work">
                            <Select value={p.open_to_work_status} onValueChange={(v) => setP({ ...p, open_to_work_status: v })}>
                                <SelectTrigger className="h-12" data-testid="hireme-availability"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="immediate">Immediate (today)</SelectItem>
                                    <SelectItem value="this_week">This week</SelectItem>
                                    <SelectItem value="seasonal">Seasonal</SelectItem>
                                    <SelectItem value="unavailable">Currently unavailable</SelectItem>
                                </SelectContent>
                            </Select>
                        </F>
                    </div>

                    <F label="Visibility">
                        <Select value={p.profile_visibility} onValueChange={(v) => setP({ ...p, profile_visibility: v })}>
                            <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="public">Public — show in Talent directory</SelectItem>
                                <SelectItem value="invite_only">Invite only — only invited owners can see</SelectItem>
                                <SelectItem value="hidden">Hidden — not visible to anyone</SelectItem>
                            </SelectContent>
                        </Select>
                    </F>

                    <F label="Skills" hint="Tap to select your strongest skills">
                        <ChipGroup items={PRESET_SKILLS} selected={p.skill_tags} onToggle={(v) => toggle("skill_tags", v)} testPrefix="skill" />
                    </F>
                    <F label="Service categories">
                        <ChipGroup items={PRESET_CATEGORIES} selected={p.service_categories} onToggle={(v) => toggle("service_categories", v)} testPrefix="cat" />
                    </F>
                    <F label="Equipment you own / can operate">
                        <ChipGroup items={PRESET_EQUIPMENT} selected={p.equipment} onToggle={(v) => toggle("equipment", v)} testPrefix="equip" />
                    </F>
                    <F label="Languages you speak">
                        <ChipGroup items={["Kannada", "Hindi", "English", "Telugu", "Tamil"]} selected={p.languages} onToggle={(v) => toggle("languages", v)} testPrefix="lang" />
                    </F>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t">
                        <Button variant="outline" onClick={() => navigate("/dashboard")}>Cancel</Button>
                        <Button onClick={save} disabled={saving} className="rounded-full px-6" data-testid="hireme-save">
                            {saving ? "Saving..." : "Publish profile"}
                        </Button>
                    </div>
                </Card>
            </div>
        </Layout>
    );
}

const F = ({ label, hint, children }) => (
    <div className="space-y-1.5">
        <Label className="text-sm">{label}</Label>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
        {children}
    </div>
);

const ChipGroup = ({ items, selected, onToggle, testPrefix }) => (
    <div className="flex flex-wrap gap-2">
        {items.map((it) => {
            const active = selected.includes(it);
            return (
                <button
                    key={it} type="button" onClick={() => onToggle(it)}
                    data-testid={`${testPrefix}-${it.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        active ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground/80 border-border hover:border-primary/40"
                    }`}
                >
                    {active ? <Check className="inline h-3 w-3 mr-1" /> : null}
                    {it}
                </button>
            );
        })}
    </div>
);

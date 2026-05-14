import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { EmptyState } from "../components/EmptyState";
import { Search, MapPin, Star, Shield, Zap, Award, Bookmark, IndianRupee, Users } from "lucide-react";

const BADGE_META = {
    available_now: { label: "Available Now", icon: Zap, cls: "bg-green-100 text-green-800" },
    available_this_week: { label: "Available This Week", icon: Zap, cls: "bg-emerald-100 text-emerald-800" },
    top_rated: { label: "Top Rated", icon: Award, cls: "bg-amber-100 text-amber-800" },
    rising_talent: { label: "Rising Talent", icon: Star, cls: "bg-blue-100 text-blue-800" },
    equipment_ready: { label: "Equipment Ready", icon: Shield, cls: "bg-violet-100 text-violet-800" },
    complete_profile: { label: "Verified Profile", icon: Shield, cls: "bg-primary/10 text-primary" },
};

export default function Talent() {
    const navigate = useNavigate();
    const [workers, setWorkers] = useState([]);
    const [cats, setCats] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [filters, setFilters] = useState({ q: "", category: "", district: "", availability: "" });
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
        const { data } = await api.get("/workers", { params });
        setWorkers(data);
        setLoading(false);
    };
    useEffect(() => {
        api.get("/categories").then((r) => setCats(r.data));
        api.get("/locations/districts").then((r) => setDistricts(r.data));
    }, []);
    useEffect(() => { load(); /* eslint-disable-next-line */ }, [filters]);

    const update = (p) => setFilters((f) => ({ ...f, ...p }));

    return (
        <Layout>
            <div className="flex items-end justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Find Talent</h1>
                    <p className="mt-1.5 text-muted-foreground">
                        Browse skilled Farm Partners with verified profiles, availability, and equipment.
                    </p>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[260px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        className="pl-10 h-11"
                        placeholder="Search skills, name, equipment..."
                        value={filters.q}
                        onChange={(e) => update({ q: e.target.value })}
                        data-testid="talent-search"
                    />
                </div>
                <Select value={filters.category || "all"} onValueChange={(v) => update({ category: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[200px] h-11"><SelectValue placeholder="Specialty" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All specialties</SelectItem>
                        {cats.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={filters.district || "all"} onValueChange={(v) => update({ district: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[180px] h-11"><SelectValue placeholder="District" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All districts</SelectItem>
                        {districts.map((d) => <SelectItem key={d.district_id} value={d.name}>{d.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={filters.availability || "all"} onValueChange={(v) => update({ availability: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[180px] h-11"><SelectValue placeholder="Availability" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any availability</SelectItem>
                        <SelectItem value="immediate">Available now</SelectItem>
                        <SelectItem value="this_week">This week</SelectItem>
                        <SelectItem value="seasonal">Seasonal</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="mt-6">
                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-56 rounded-2xl" />)}
                    </div>
                ) : workers.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No Farm Partners match your filters yet"
                        description="Try adjusting your filters or invite workers from your network to join."
                        testId="talent-empty"
                    />
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {workers.map((w) => <WorkerCard key={w.user_id} w={w} onClick={() => navigate(`/talent/${w.user_id}`)} />)}
                    </div>
                )}
            </div>
        </Layout>
    );
}

const WorkerCard = ({ w, onClick }) => {
    const initials = (w.user?.full_name || "?").charAt(0).toUpperCase();
    return (
        <Card
            onClick={onClick}
            className="p-5 border-border/60 hover:border-primary/40 hover:-translate-y-0.5 transition-all cursor-pointer h-full"
            data-testid={`worker-card-${w.user_id}`}
        >
            <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                    {w.user?.picture && <AvatarImage src={w.user.picture} />}
                    <AvatarFallback className="bg-primary text-primary-foreground">{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">{w.user?.full_name || "Farm Partner"}</div>
                            <div className="text-xs text-muted-foreground truncate">{w.public_title || "Skilled Farm Partner"}</div>
                        </div>
                        {w.rating?.count > 0 && (
                            <div className="flex items-center gap-1 text-xs font-semibold shrink-0">
                                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                                {w.rating.avg.toFixed(1)}
                            </div>
                        )}
                    </div>
                    {(w.location?.village || w.location?.district) && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {[w.location.village, w.location.district].filter(Boolean).join(", ")}
                        </div>
                    )}
                </div>
            </div>
            {w.short_pitch && (
                <p className="mt-3 text-sm text-foreground/80 line-clamp-2 leading-relaxed">{w.short_pitch}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-1.5">
                {(w.skill_tags || []).slice(0, 4).map((s) => (
                    <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
                {(w.badges || []).slice(0, 3).map((b) => {
                    const meta = BADGE_META[b];
                    if (!meta) return null;
                    const Icon = meta.icon;
                    return (
                        <span key={b} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${meta.cls}`}>
                            <Icon className="h-2.5 w-2.5" /> {meta.label}
                        </span>
                    );
                })}
            </div>
            {(w.expected_fare_min || w.expected_fare_max) && (
                <div className="mt-4 pt-4 border-t border-border/40 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 font-semibold">
                        <IndianRupee className="h-3.5 w-3.5 text-primary" />
                        {w.expected_fare_min || 0} – {w.expected_fare_max || 0}
                        <span className="text-xs font-normal text-muted-foreground ml-1">/ {w.fare_unit || "day"}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{w.travel_radius_km || 0} km radius</span>
                </div>
            )}
        </Card>
    );
};

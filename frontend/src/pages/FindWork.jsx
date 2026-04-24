import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Search, Filter, MapPin, Layers, List, Map as MapIcon, Pin } from "lucide-react";

export default function FindWork() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [cats, setCats] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [filters, setFilters] = useState({ q: "", category_id: "", district: "", urgency: "" });
    const [view, setView] = useState("list");
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
            const { data } = await api.get("/jobs", { params });
            setJobs(data);
        } finally { setLoading(false); }
    };

    useEffect(() => {
        api.get("/categories").then(r => setCats(r.data));
        api.get("/locations/districts").then(r => setDistricts(r.data));
    }, []);
    useEffect(() => { load(); }, [filters]);

    const update = (p) => setFilters(f => ({ ...f, ...p }));

    return (
        <Layout>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Find farm work</h1>
                    <p className="mt-1 text-muted-foreground">Browse nearby jobs across Karnataka.</p>
                </div>
                <Tabs value={view} onValueChange={setView}>
                    <TabsList>
                        <TabsTrigger value="list" data-testid="view-list"><List className="h-4 w-4 mr-1.5" /> List</TabsTrigger>
                        <TabsTrigger value="map" data-testid="view-map"><MapIcon className="h-4 w-4 mr-1.5" /> Map</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        className="pl-10 h-11"
                        placeholder="Search jobs, crops, skills..."
                        value={filters.q}
                        onChange={(e) => update({ q: e.target.value })}
                        data-testid="find-search"
                    />
                </div>
                <Select value={filters.category_id || "all"} onValueChange={(v) => update({ category_id: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[200px] h-11" data-testid="find-category"><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All categories</SelectItem>
                        {cats.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={filters.district || "all"} onValueChange={(v) => update({ district: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[180px] h-11" data-testid="find-district"><SelectValue placeholder="District" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All districts</SelectItem>
                        {districts.map(d => <SelectItem key={d.district_id} value={d.name}>{d.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={filters.urgency || "all"} onValueChange={(v) => update({ urgency: v === "all" ? "" : v })}>
                    <SelectTrigger className="w-[150px] h-11"><SelectValue placeholder="Urgency" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any urgency</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="mt-6">
                {view === "list" ? (
                    loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
                        </div>
                    ) : jobs.length === 0 ? (
                        <EmptyState icon={Search} title="No jobs match" description="Try adjusting your filters or checking back later." testId="find-empty" />
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {jobs.map(j => <JobCard key={j.job_id} job={j} to={`/partner/jobs/${j.job_id}`} />)}
                        </div>
                    )
                ) : (
                    <div className="grid lg:grid-cols-5 gap-4">
                        <div className="lg:col-span-2 space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                            {jobs.map(j => <JobCard key={j.job_id} job={j} to={`/partner/jobs/${j.job_id}`} compact />)}
                        </div>
                        <div className="lg:col-span-3 relative rounded-3xl overflow-hidden border border-border/60 bg-secondary/50 min-h-[60vh]">
                            <MockMap jobs={jobs} onPick={(j) => navigate(`/partner/jobs/${j.job_id}`)} />
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

// Simple mock map – no external deps
const MockMap = ({ jobs, onPick }) => {
    return (
        <div className="absolute inset-0">
            <div className="absolute inset-0 opacity-60" style={{
                backgroundImage: "linear-gradient(hsl(var(--primary) / 0.12) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.12) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
            }} />
            <div className="absolute top-4 left-4 glass px-3 py-1.5 text-xs rounded-full border border-border/40 text-foreground">
                <MapIcon className="inline h-3.5 w-3.5 mr-1" /> Mock map (add Google Maps key in frontend/.env as REACT_APP_GOOGLE_MAPS_KEY)
            </div>
            <div className="absolute inset-0 p-8">
                <div className="relative w-full h-full">
                    {jobs.slice(0, 20).map((j, i) => {
                        const left = 10 + (i * 13) % 80;
                        const top = 15 + ((i * 17) % 70);
                        return (
                            <button
                                key={j.job_id}
                                onClick={() => onPick(j)}
                                className="absolute group"
                                style={{ left: `${left}%`, top: `${top}%` }}
                                data-testid={`map-pin-${j.job_id}`}
                            >
                                <div className="flex flex-col items-center">
                                    <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg ring-4 ring-primary/20 group-hover:scale-110 transition-transform">
                                        <MapPin className="h-4 w-4" />
                                    </div>
                                    <div className="mt-1 glass text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border/40 whitespace-nowrap max-w-[140px] truncate">
                                        {j.title}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

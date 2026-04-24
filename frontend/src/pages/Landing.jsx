import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useI18n } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import {
    Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "../components/ui/accordion";
import {
    Sprout, Tractor, Droplets, Beef, Leaf, Bug, UserPlus, Search as SearchIcon,
    Handshake, Star, Check, ArrowRight, Quote, Briefcase, Users, Award,
    IndianRupee, ShieldCheck, MessageCircle, MapPin,
} from "lucide-react";

const HERO_BG = "https://images.pexels.com/photos/19137268/pexels-photo-19137268.jpeg";
const PRODUCE_BG = "https://images.unsplash.com/photo-1488459716781-31db52582fe9";
const FARMER_1 = "https://images.pexels.com/photos/18620451/pexels-photo-18620451.jpeg";
const FARMER_2 = "https://images.unsplash.com/photo-1696371269688-99fb137d154f";
const FARMER_3 = "https://images.unsplash.com/photo-1627829382469-f4bce7df99ba";

const PARTNERS = ["Mahindra", "AgriTech", "FarmFresh", "GreenHarvest", "KrishiBandhu"];

const STATS = [
    { value: "5,000+", label: "Skilled Farmers", icon: Users },
    { value: "2,500+", label: "Farms Served", icon: Briefcase },
    { value: "15,000+", label: "Jobs Completed", icon: Award },
    { value: "₹4.5Cr+", label: "Earned by Farmers", icon: IndianRupee },
];

const CATEGORIES = [
    { title: "Crop Cultivation", desc: "Sowing, transplanting, weeding and harvesting specialists.", icon: Sprout },
    { title: "Livestock Management", desc: "Dairy, poultry, and cattle-care experts for your farm.", icon: Beef },
    { title: "Equipment Operation", desc: "Tractor, harvester, rotavator and tiller operators.", icon: Tractor },
    { title: "Irrigation Systems", desc: "Drip, sprinkler and borewell setup and maintenance.", icon: Droplets },
    { title: "Organic Farming", desc: "Natural composting, organic certification, and advisory.", icon: Leaf },
    { title: "Crop Protection", desc: "Pesticide spraying, drone operations, pest management.", icon: Bug },
];

const STEPS = [
    { title: "Create a Profile", desc: "Sign up as a Farm Owner or Farm Partner. Build your profile with skills, experience and credentials.", icon: UserPlus },
    { title: "Find Opportunities", desc: "Browse thousands of farm jobs or search for skilled agricultural workers based on your needs.", icon: SearchIcon },
    { title: "Connect & Hire", desc: "Message potential matches, negotiate terms, and secure agreements with our safe payment system.", icon: Handshake },
    { title: "Work & Review", desc: "Complete the job successfully and leave reviews to build your reputation in the farming community.", icon: Star },
];

const PLANS = [
    {
        name: "Basic", price: "₹0", period: "forever",
        features: ["Unlimited job browsing", "Up to 3 proposals / month", "Basic profile visibility", "Community support"],
        highlighted: false,
    },
    {
        name: "Professional", price: "₹499", period: "month", badge: "Most Popular",
        features: ["Unlimited proposals", "Featured profile placement", "Priority notifications", "Advanced filters", "Priority email support"],
        highlighted: true,
    },
    {
        name: "Business", price: "₹1,499", period: "month",
        features: ["Everything in Professional", "Multi-user farm account", "Bulk job posting", "Dedicated account manager", "API access"],
        highlighted: false,
    },
];

const TESTIMONIALS = [
    {
        name: "Sheshadri V Naidu",
        role: "Owner & Founder, Go Farm Work",
        initials: "SVN",
        quote: "Go Farm Work was built to solve a real problem — farmers can't always find workers when they need them most, and skilled labourers can't always find steady income. We're building the trust layer agriculture deserves.",
    },
    {
        name: "Rajesh K.",
        role: "Farm Owner, Mandya",
        initials: "RK",
        quote: "Found 4 sugarcane cutters within a day. Payment was smooth through milestones.",
    },
    {
        name: "Lakshmi D.",
        role: "Farm Partner, Hassan",
        initials: "LD",
        quote: "Steady work across seasons. I earn more than running after brokers.",
    },
];

const FAQS = [
    { q: "Is Go Farm Work free to use?", a: "Browsing is free. Our Basic plan is free forever. Upgrade to Professional or Business for featured placements and unlimited proposals." },
    { q: "How do payments work?", a: "Farm Owners fund milestones via Razorpay. Funds are released to Farm Partners only after the work is approved." },
    { q: "Which areas are covered?", a: "We launched across India with strong coverage in Karnataka, Maharashtra, Andhra Pradesh, Tamil Nadu, and Telangana." },
    { q: "How do you verify Farm Partners?", a: "Mobile verification, ID checks, skills endorsements, and ratings from past Farm Owners build a trust score." },
    { q: "Can I use the app in regional languages?", a: "Yes. Go Farm Work supports English, Kannada, and Hindi today, with more regional languages coming soon." },
];

export default function Landing() {
    const { t } = useI18n();
    const { user } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            {/* ========== HEADER ========== */}
            <header className="sticky top-0 z-40 glass border-b border-border/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center gap-4">
                    <Link to="/"><Logo /></Link>
                    <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-foreground/80 ml-4">
                        <a href="#find-talent" className="hover:text-primary" data-testid="nav-find-talent">Find Talent</a>
                        <a href="#find-work" className="hover:text-primary" data-testid="nav-find-work">Find Work</a>
                        <a href="#why" className="hover:text-primary" data-testid="nav-why">Why Go Farm Work</a>
                    </nav>
                    <div className="hidden md:flex relative flex-1 max-w-md mx-4">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search jobs, farms, farmers..."
                            className="pl-9 h-10 rounded-full bg-secondary/60 border-border/40"
                            data-testid="header-search"
                            onKeyDown={(e) => e.key === "Enter" && navigate("/auth?mode=signup")}
                        />
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                        <LanguageSwitcher />
                        <Button
                            variant="outline"
                            className="hidden sm:inline-flex rounded-full h-9"
                            onClick={() => navigate(user ? "/owner/post" : "/auth?mode=signup&role=farm_owner")}
                            data-testid="header-post-job"
                        >
                            Post a Job
                        </Button>
                        {user ? (
                            <Button onClick={() => navigate("/dashboard")} className="rounded-full h-9" data-testid="header-dashboard">
                                Dashboard
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" onClick={() => navigate("/auth")} className="hidden sm:inline-flex h-9" data-testid="header-login">
                                    Log In
                                </Button>
                                <Button onClick={() => navigate("/auth?mode=signup")} className="rounded-full h-9" data-testid="header-signup">
                                    Sign Up
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* ========== HERO ========== */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${HERO_BG})` }} />
                <div className="absolute inset-0 hero-overlay" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-3xl"
                    >
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 text-xs font-medium mb-5">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                            </span>
                            India's premier farm work marketplace
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08]">
                            Connecting farms in need with farmers who deliver
                        </h1>
                        <p className="mt-5 text-base md:text-lg text-white/85 max-w-2xl leading-relaxed">
                            The premier marketplace for farm jobs, agricultural services, and farming expertise.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button
                                size="lg"
                                className="rounded-full h-12 px-8 text-sm font-semibold bg-[#f39c12] hover:bg-[#e08e0b] text-white border-0"
                                onClick={() => navigate(user ? "/partner/find" : "/auth?mode=signup&role=farm_partner")}
                                data-testid="hero-find-work"
                            >
                                Find Work <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                            <Button
                                size="lg"
                                className="rounded-full h-12 px-8 text-sm font-semibold bg-white text-primary hover:bg-white/90"
                                onClick={() => navigate(user ? "/owner/post" : "/auth?mode=signup&role=farm_owner")}
                                data-testid="hero-hire-farmers"
                            >
                                Hire Farmers
                            </Button>
                        </div>
                        <div className="mt-10">
                            <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-3">Trusted by</div>
                            <div className="flex flex-wrap gap-2">
                                {PARTNERS.map((p) => (
                                    <div
                                        key={p}
                                        className="px-4 py-1.5 rounded-full text-xs font-medium bg-white/10 backdrop-blur-sm border border-white/15 text-white/90"
                                        data-testid={`partner-${p.toLowerCase()}`}
                                    >
                                        {p}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ========== STATS ========== */}
            <section className="relative -mt-14 md:-mt-20 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                        {STATS.map((s, i) => {
                            const Icon = s.icon;
                            return (
                                <motion.div
                                    key={s.label}
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.4, delay: i * 0.08 }}
                                >
                                    <Card className="p-5 md:p-6 border-border/60 hover:-translate-y-0.5 transition-all">
                                        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div className="mt-4 text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                                            {s.value}
                                        </div>
                                        <div className="text-xs md:text-sm text-muted-foreground mt-1">{s.label}</div>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ========== CATEGORIES ========== */}
            <section id="find-talent" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                <div className="text-center max-w-2xl mx-auto">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Categories</div>
                    <h2 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
                        Explore farming categories
                    </h2>
                    <p className="mt-3 text-muted-foreground">
                        Find skilled agricultural experts for your farming needs.
                    </p>
                </div>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {CATEGORIES.map((c, i) => {
                        const Icon = c.icon;
                        return (
                            <motion.div
                                key={c.title}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.05 }}
                            >
                                <Card
                                    className="group p-6 md:p-7 border-border/60 hover:border-primary/50 hover:-translate-y-1 transition-all cursor-pointer h-full"
                                    onClick={() => navigate(user ? "/partner/find" : "/auth?mode=signup")}
                                    data-testid={`category-${c.title.toLowerCase().replace(/\s+/g, "-")}`}
                                >
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <h3 className="mt-5 text-lg font-semibold">{c.title}</h3>
                                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
                                    <div className="mt-4 inline-flex items-center gap-1 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        Explore <ArrowRight className="h-3.5 w-3.5" />
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* ========== HOW IT WORKS ========== */}
            <section id="why" className="bg-secondary/40 border-y border-border/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                    <div className="text-center max-w-2xl mx-auto">
                        <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Simple process</div>
                        <h2 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
                            How Go Farm Work Works
                        </h2>
                        <p className="mt-3 text-muted-foreground">
                            Simple steps to connect farms with skilled agricultural workers.
                        </p>
                    </div>
                    <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {STEPS.map((s, i) => {
                            const Icon = s.icon;
                            return (
                                <Card key={s.title} className="p-7 border-border/60 relative bg-card hover:-translate-y-1 transition-all h-full">
                                    <div className="absolute -top-3 -right-3 h-10 w-10 rounded-full brand-gradient text-white font-bold flex items-center justify-center text-sm shadow-lg">
                                        {i + 1}
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ========== FIND WORK CTA STRIP ========== */}
            <section id="find-work" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="grid lg:grid-cols-2 gap-5">
                    <div className="relative overflow-hidden rounded-3xl brand-gradient p-8 md:p-10 text-white">
                        <div className="relative z-10 max-w-md">
                            <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent">For Farm Owners</div>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold">Hire skilled farmers fast</h3>
                            <p className="mt-3 text-white/85 leading-relaxed">
                                Post any work — sowing, spraying, harvesting, or machinery — and hire nearby Farm Partners quickly.
                            </p>
                            <ul className="mt-5 space-y-2 text-sm">
                                {["Post work in minutes", "Compare proposals", "Milestone-based secure payments"].map((f) => (
                                    <li key={f} className="flex gap-2 items-start">
                                        <Check className="h-4 w-4 text-accent mt-0.5" /> {f}
                                    </li>
                                ))}
                            </ul>
                            <Button
                                className="mt-7 rounded-full bg-white text-primary hover:bg-white/90"
                                onClick={() => navigate("/auth?mode=signup&role=farm_owner")}
                                data-testid="for-owners-cta"
                            >
                                Hire Farmers <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                        </div>
                        <img
                            src={FARMER_2}
                            alt=""
                            className="absolute -right-8 -bottom-8 w-72 h-72 object-cover rounded-full opacity-30 md:opacity-50 pointer-events-none"
                        />
                    </div>

                    <div className="relative overflow-hidden rounded-3xl bg-secondary p-8 md:p-10 border border-border/60">
                        <div className="max-w-md">
                            <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">For Farm Partners</div>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold text-foreground">Find steady farm work</h3>
                            <p className="mt-3 text-foreground/70 leading-relaxed">
                                Browse nearby jobs, send proposals, and build your reputation with ratings.
                            </p>
                            <ul className="mt-5 space-y-2 text-sm">
                                {["Nearby jobs, any language", "Build trust with ratings", "On-time secure earnings"].map((f) => (
                                    <li key={f} className="flex gap-2 items-start text-foreground/80">
                                        <Check className="h-4 w-4 text-primary mt-0.5" /> {f}
                                    </li>
                                ))}
                            </ul>
                            <Button
                                className="mt-7 rounded-full"
                                onClick={() => navigate("/auth?mode=signup&role=farm_partner")}
                                data-testid="for-partners-cta"
                            >
                                Find Work <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========== PRICING ========== */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
                <div className="text-center max-w-2xl mx-auto">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Pricing</div>
                    <h2 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
                        Affordable Plans For Everyone
                    </h2>
                    <p className="mt-3 text-muted-foreground">
                        Choose the plan that works best for your farming needs.
                    </p>
                </div>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {PLANS.map((p) => (
                        <Card
                            key={p.name}
                            className={`p-7 md:p-8 border-border/60 relative h-full flex flex-col ${
                                p.highlighted ? "border-primary/50 shadow-lg ring-1 ring-primary/10 md:-translate-y-3" : ""
                            }`}
                            data-testid={`plan-${p.name.toLowerCase()}`}
                        >
                            {p.badge && (
                                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                                    {p.badge}
                                </Badge>
                            )}
                            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                {p.name}
                            </div>
                            <div className="mt-4 flex items-baseline gap-1.5">
                                <span className="text-4xl md:text-5xl font-semibold tracking-tight">{p.price}</span>
                                <span className="text-sm text-muted-foreground">/ {p.period}</span>
                            </div>
                            <ul className="mt-6 space-y-3 text-sm flex-1">
                                {p.features.map((f) => (
                                    <li key={f} className="flex gap-2.5 items-start">
                                        <Check className={`h-4 w-4 mt-0.5 shrink-0 ${p.highlighted ? "text-primary" : "text-primary/80"}`} />
                                        <span className="text-foreground/80">{f}</span>
                                    </li>
                                ))}
                            </ul>
                            <Button
                                className={`mt-7 rounded-full h-11 w-full ${
                                    p.highlighted ? "" : "bg-secondary text-foreground hover:bg-secondary/80"
                                }`}
                                variant={p.highlighted ? "default" : "outline"}
                                onClick={() => navigate("/auth?mode=signup")}
                                data-testid={`plan-cta-${p.name.toLowerCase()}`}
                            >
                                Get Started
                            </Button>
                        </Card>
                    ))}
                </div>
            </section>

            {/* ========== TESTIMONIAL / FOUNDER QUOTE ========== */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 brand-gradient" />
                <div
                    className="absolute inset-0 opacity-[0.08]"
                    style={{
                        backgroundImage: "radial-gradient(circle at 1.5px 1.5px, rgba(255,255,255,0.5) 1.5px, transparent 0)",
                        backgroundSize: "22px 22px",
                    }}
                />
                <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-white text-center">
                    <Quote className="h-10 w-10 mx-auto text-accent" />
                    <blockquote className="mt-6 text-xl md:text-3xl font-medium leading-snug md:leading-relaxed">
                        {TESTIMONIALS[0].quote}
                    </blockquote>
                    <div className="mt-8 inline-flex items-center gap-3 text-left">
                        <div className="h-12 w-12 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center font-bold text-accent text-sm">
                            {TESTIMONIALS[0].initials}
                        </div>
                        <div>
                            <div className="font-semibold">{TESTIMONIALS[0].name}</div>
                            <div className="text-xs text-white/75">{TESTIMONIALS[0].role}</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========== MORE TESTIMONIALS ========== */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center max-w-2xl mx-auto">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Community</div>
                    <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">
                        Loved by farmers and farm owners
                    </h2>
                </div>
                <div className="mt-10 grid md:grid-cols-2 gap-5">
                    {TESTIMONIALS.slice(1).map((tm) => (
                        <Card key={tm.name} className="p-6 md:p-8 border-border/60">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-accent text-accent" />)}
                            </div>
                            <p className="mt-4 text-sm md:text-base text-foreground/90 leading-relaxed">{tm.quote}</p>
                            <div className="mt-5 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                                    {tm.initials}
                                </div>
                                <div>
                                    <div className="text-sm font-semibold">{tm.name}</div>
                                    <div className="text-xs text-muted-foreground">{tm.role}</div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>

            {/* ========== FAQ ========== */}
            <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="text-center">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">FAQ</div>
                    <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">
                        Frequently asked questions
                    </h2>
                </div>
                <Accordion type="single" collapsible className="mt-10">
                    {FAQS.map((f, i) => (
                        <AccordionItem key={i} value={`f-${i}`} className="border-border/60">
                            <AccordionTrigger className="text-left hover:no-underline" data-testid={`faq-${i}`}>
                                {f.q}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground leading-relaxed">
                                {f.a}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>

            {/* ========== FOOTER CTA ========== */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="relative rounded-3xl brand-gradient p-10 md:p-16 text-center text-white overflow-hidden">
                    <MapPin className="absolute -top-6 -right-6 h-40 w-40 text-white/5" />
                    <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
                        Ready to get farm work done?
                    </h2>
                    <p className="mt-3 text-white/85 max-w-xl mx-auto">
                        Join thousands of farmers and farm owners building a stronger rural economy.
                    </p>
                    <div className="mt-8 flex justify-center gap-3 flex-wrap">
                        <Button
                            size="lg"
                            className="rounded-full bg-[#f39c12] hover:bg-[#e08e0b] text-white border-0 h-12 px-8 font-semibold"
                            onClick={() => navigate("/auth?mode=signup&role=farm_partner")}
                            data-testid="footer-cta-find-work"
                        >
                            Find Work
                        </Button>
                        <Button
                            size="lg"
                            className="rounded-full bg-white text-primary hover:bg-white/90 h-12 px-8 font-semibold"
                            onClick={() => navigate("/auth?mode=signup&role=farm_owner")}
                            data-testid="footer-cta-hire"
                        >
                            Hire Farmers
                        </Button>
                    </div>
                </div>
            </section>

            {/* ========== FOOTER ========== */}
            <footer className="bg-[#0f2417] text-white/80 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="col-span-2 md:col-span-1">
                        <Logo />
                        <p className="mt-4 text-sm text-white/60 leading-relaxed">
                            India's premier marketplace for farm jobs, agricultural services, and farming expertise.
                        </p>
                    </div>
                    <FooterCol title="For Farms" items={["How to Hire", "Post a Job", "Talent Marketplace", "Success Stories"]} />
                    <FooterCol title="For Farmers" items={["How to Find Work", "Create Profile", "Find Jobs", "Skill Development"]} />
                    <FooterCol title="Company" items={["About Us", "Contact Us", "Careers", "Blog"]} />
                </div>
                <div className="border-t border-white/10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
                        <div>© {new Date().getFullYear()} Go Farm Work. All rights reserved.</div>
                        <div className="flex gap-5">
                            <a href="#" className="hover:text-white">Terms</a>
                            <a href="#" className="hover:text-white">Privacy</a>
                            <a href="#" className="hover:text-white">Refund</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ========== SUPPORT CHAT BUBBLE ========== */}
            <button
                className="fixed bottom-5 right-5 md:bottom-6 md:right-6 h-14 w-14 rounded-full brand-gradient text-white shadow-xl hover:scale-105 transition-transform z-40 flex items-center justify-center"
                onClick={() => navigate("/auth?mode=signup")}
                aria-label="Support chat"
                data-testid="support-chat-bubble"
            >
                <MessageCircle className="h-6 w-6" />
            </button>
        </div>
    );
}

const FooterCol = ({ title, items }) => (
    <div>
        <div className="text-sm font-semibold text-white mb-4">{title}</div>
        <ul className="space-y-2.5 text-sm">
            {items.map((i) => (
                <li key={i}>
                    <a href="#" className="text-white/60 hover:text-white transition-colors">{i}</a>
                </li>
            ))}
        </ul>
    </div>
);

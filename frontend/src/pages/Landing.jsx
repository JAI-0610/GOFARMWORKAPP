import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useI18n } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import {
    Tractor, Sprout, Wheat, Droplets, TreePalm, Scissors, Leaf, Truck, Plane,
    ShieldCheck, Globe, MapPin, IndianRupee, ArrowRight, Check, Quote, Star,
} from "lucide-react";

const HERO_BG = "https://images.pexels.com/photos/19137268/pexels-photo-19137268.jpeg";
const FARMER_1 = "https://images.pexels.com/photos/18620451/pexels-photo-18620451.jpeg";
const FARMER_2 = "https://images.unsplash.com/photo-1696371269688-99fb137d154f";
const FARMER_3 = "https://images.unsplash.com/photo-1627829382469-f4bce7df99ba";

const CATEGORIES = [
    { id: "land_preparation", name: "Land Preparation", icon: Tractor },
    { id: "sowing", name: "Sowing", icon: Sprout },
    { id: "harvesting", name: "Harvesting", icon: Wheat },
    { id: "irrigation_setup", name: "Irrigation", icon: Droplets },
    { id: "coconut_climbing", name: "Coconut Climbing", icon: TreePalm },
    { id: "pruning", name: "Pruning", icon: Scissors },
    { id: "organic_farming", name: "Organic Farming", icon: Leaf },
    { id: "farm_transport", name: "Farm Transport", icon: Truck },
    { id: "drone_spraying", name: "Drone Spraying", icon: Plane },
];

const STATS = [
    { label: "Districts covered", value: "30+" },
    { label: "Work categories", value: "29" },
    { label: "Languages", value: "3" },
    { label: "Avg response", value: "< 2 hrs" },
];

const TESTIMONIALS = [
    {
        name: "Rajesh K.",
        role: "Farm Owner, Mandya",
        quote: "Found 4 sugarcane cutters within a day. Payment was smooth and safe through Razorpay milestones.",
        img: FARMER_1,
    },
    {
        name: "Lakshmi D.",
        role: "Farm Partner, Hassan",
        quote: "Go Farm Work gives me steady work across seasons. I earn more than running after brokers.",
        img: FARMER_3,
    },
    {
        name: "Ashok B.",
        role: "Orchard owner, Mysuru",
        quote: "Coconut climbers, pruning teams, tractor operators — everything in one place. Highly recommended.",
        img: FARMER_2,
    },
];

const FAQS = [
    {
        q: "Is Go Farm Work free to use?",
        a: "Yes. Signing up and browsing is completely free. We charge a small platform fee only on successful contracts.",
    },
    {
        q: "How do payments work?",
        a: "Farm Owners fund milestones via Razorpay. Funds are released to Farm Partners only after the work is approved.",
    },
    {
        q: "Which areas are covered?",
        a: "We launched in Karnataka covering 30+ districts including Bengaluru, Mysuru, Mandya, Hassan, Tumakuru, and Belagavi.",
    },
    {
        q: "How do you verify Farm Partners?",
        a: "Mobile verification, ID checks, skills endorsements, and ratings from past Farm Owners build a trust score.",
    },
    {
        q: "Can I use the app in Kannada or Hindi?",
        a: "Yes. Go Farm Work supports English, Kannada, and Hindi. You can switch language anywhere in the app.",
    },
];

export default function Landing() {
    const { t } = useI18n();
    const { user } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            {/* Nav */}
            <header className="sticky top-0 z-40 glass border-b border-border/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
                    <Link to="/"><Logo /></Link>
                    <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-foreground/80">
                        <a href="#how" className="hover:text-foreground" data-testid="nav-how">{t("nav.how_it_works")}</a>
                        <a href="#owners" className="hover:text-foreground" data-testid="nav-owners">{t("nav.for_owners")}</a>
                        <a href="#partners" className="hover:text-foreground" data-testid="nav-partners">{t("nav.for_partners")}</a>
                        <a href="#categories" className="hover:text-foreground">Categories</a>
                        <a href="#faq" className="hover:text-foreground">FAQ</a>
                    </nav>
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        {user ? (
                            <Button onClick={() => navigate("/dashboard")} className="rounded-full" data-testid="hero-dashboard-btn">
                                {t("nav.dashboard")}
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" onClick={() => navigate("/auth")} className="hidden sm:flex" data-testid="hero-login-btn">
                                    {t("nav.login")}
                                </Button>
                                <Button onClick={() => navigate("/auth?mode=signup")} className="rounded-full" data-testid="hero-signup-btn">
                                    {t("nav.signup")}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${HERO_BG})` }}
                />
                <div className="absolute inset-0 hero-overlay" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36 text-white">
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
                            Now live across Karnataka
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08]">
                            {t("landing.hero_title")}
                        </h1>
                        <p className="mt-5 text-base md:text-lg text-white/85 max-w-2xl leading-relaxed">
                            {t("landing.hero_subtitle")}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button
                                size="lg"
                                className="rounded-full bg-white text-primary hover:bg-white/90 text-sm font-semibold h-12 px-7"
                                onClick={() => navigate("/auth?mode=signup&role=farm_owner")}
                                data-testid="hero-cta-post-work"
                            >
                                {t("landing.cta_post")} <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                className="rounded-full bg-transparent border-white/60 text-white hover:bg-white hover:text-primary h-12 px-7"
                                onClick={() => navigate("/auth?mode=signup&role=farm_partner")}
                                data-testid="hero-cta-find-work"
                            >
                                {t("landing.cta_find")}
                            </Button>
                        </div>
                        <div className="mt-10 flex items-center gap-2 text-sm text-white/80">
                            <ShieldCheck className="h-4 w-4 text-accent" />
                            {t("landing.trust_line")}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Stats strip */}
            <section className="border-y border-border/60 bg-card/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {STATS.map((s) => (
                        <div key={s.label}>
                            <div className="text-2xl md:text-3xl font-semibold text-foreground">{s.value}</div>
                            <div className="text-xs md:text-sm text-muted-foreground mt-0.5">{s.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* How it works */}
            <section id="how" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                <div className="max-w-2xl">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{t("nav.how_it_works")}</div>
                    <h2 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
                        {t("landing.how_title")}
                    </h2>
                    <p className="mt-3 text-muted-foreground">{t("landing.how_sub")}</p>
                </div>
                <div className="mt-10 grid md:grid-cols-3 gap-5">
                    {[
                        { k: "step1", icon: Sprout },
                        { k: "step2", icon: Check },
                        { k: "step3", icon: ShieldCheck },
                    ].map(({ k, icon: I }, idx) => (
                        <Card key={k} className="p-7 border-border/60 hover:-translate-y-0.5 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                    <I className="h-5 w-5" />
                                </div>
                                <div className="text-xs font-bold text-muted-foreground tracking-wider">STEP {idx + 1}</div>
                            </div>
                            <h3 className="mt-5 font-semibold text-xl">{t(`landing.${k}_t`)}</h3>
                            <p className="text-muted-foreground mt-1.5 leading-relaxed text-sm">{t(`landing.${k}_d`)}</p>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Role split */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
                <div className="grid lg:grid-cols-2 gap-6">
                    <div id="owners" className="relative overflow-hidden rounded-3xl brand-gradient p-8 md:p-10 text-white">
                        <div className="relative z-10 max-w-md">
                            <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent">For Farm Owners</div>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold">{t("landing.owner_title")}</h3>
                            <p className="mt-3 text-white/80 leading-relaxed">{t("landing.owner_desc")}</p>
                            <ul className="mt-5 space-y-2 text-sm">
                                {["Post work in minutes", "Compare proposals side-by-side", "Fund milestones, release on approval"].map(
                                    (f) => <li key={f} className="flex gap-2 items-start"><Check className="h-4 w-4 text-accent mt-0.5" />{f}</li>
                                )}
                            </ul>
                            <Button
                                className="mt-7 rounded-full bg-white text-primary hover:bg-white/90"
                                onClick={() => navigate("/auth?mode=signup&role=farm_owner")}
                                data-testid="role-owner-cta"
                            >
                                Post Work <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                        </div>
                        <img
                            src={FARMER_2}
                            alt="Farm Owner"
                            className="absolute -right-8 -bottom-8 w-72 h-72 object-cover rounded-full opacity-30 md:opacity-50 pointer-events-none"
                        />
                    </div>

                    <div id="partners" className="relative overflow-hidden rounded-3xl bg-secondary p-8 md:p-10 border border-border/60">
                        <div className="max-w-md">
                            <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">For Farm Partners</div>
                            <h3 className="mt-3 text-2xl md:text-3xl font-semibold text-foreground">{t("landing.partner_title")}</h3>
                            <p className="mt-3 text-foreground/70 leading-relaxed">{t("landing.partner_desc")}</p>
                            <ul className="mt-5 space-y-2 text-sm">
                                {["Nearby jobs, any language", "Build trust with ratings", "On-time secure earnings"].map(
                                    (f) => <li key={f} className="flex gap-2 items-start text-foreground/80"><Check className="h-4 w-4 text-primary mt-0.5" />{f}</li>
                                )}
                            </ul>
                            <Button
                                className="mt-7 rounded-full"
                                onClick={() => navigate("/auth?mode=signup&role=farm_partner")}
                                data-testid="role-partner-cta"
                            >
                                Find Work <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
                <div className="max-w-2xl">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Categories</div>
                    <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">{t("landing.categories_title")}</h2>
                    <p className="mt-3 text-muted-foreground">{t("landing.categories_sub")}</p>
                </div>
                <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {CATEGORIES.map((c) => {
                        const Icon = c.icon;
                        return (
                            <div
                                key={c.id}
                                className="group p-5 rounded-2xl bg-card border border-border/60 hover:border-primary/50 hover:-translate-y-0.5 transition-all cursor-pointer"
                                data-testid={`cat-${c.id}`}
                                onClick={() => navigate("/auth?mode=signup")}
                            >
                                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="mt-4 font-medium text-sm">{c.name}</div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Secure + Multi */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
                <div className="grid md:grid-cols-2 gap-5">
                    <Card className="p-8 border-border/60">
                        <div className="flex items-start gap-4">
                            <div className="h-11 w-11 rounded-xl bg-accent/20 text-foreground flex items-center justify-center shrink-0">
                                <IndianRupee className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold">{t("landing.secure_title")}</h3>
                                <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{t("landing.secure_sub")}</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-8 border-border/60">
                        <div className="flex items-start gap-4">
                            <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Globe className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold">{t("landing.multi_title")}</h3>
                                <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{t("landing.multi_sub")}</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </section>

            {/* Testimonials */}
            <section className="bg-secondary/50 border-y border-border/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="max-w-2xl">
                        <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Stories</div>
                        <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">From farmers and workers, in their own words</h2>
                    </div>
                    <div className="mt-10 grid md:grid-cols-3 gap-5">
                        {TESTIMONIALS.map((tm) => (
                            <Card key={tm.name} className="p-6 border-border/60 bg-card">
                                <Quote className="h-6 w-6 text-primary/30" />
                                <p className="mt-3 text-sm leading-relaxed text-foreground/90">{tm.quote}</p>
                                <div className="mt-5 flex items-center gap-3">
                                    <img src={tm.img} alt={tm.name} className="h-10 w-10 rounded-full object-cover" />
                                    <div>
                                        <div className="text-sm font-semibold">{tm.name}</div>
                                        <div className="text-xs text-muted-foreground">{tm.role}</div>
                                    </div>
                                    <div className="ml-auto flex">
                                        {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-accent text-accent" />)}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-center">{t("landing.faq_title")}</h2>
                <Accordion type="single" collapsible className="mt-10">
                    {FAQS.map((f, i) => (
                        <AccordionItem key={i} value={`f-${i}`} className="border-border/60">
                            <AccordionTrigger className="text-left hover:no-underline" data-testid={`faq-${i}`}>
                                {f.q}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>

            {/* CTA footer */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="relative rounded-3xl brand-gradient p-10 md:p-16 text-center text-white overflow-hidden">
                    <MapPin className="absolute -top-6 -right-6 h-40 w-40 text-white/5" />
                    <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">{t("landing.cta_footer_title")}</h2>
                    <p className="mt-3 text-white/85 max-w-xl mx-auto">{t("landing.cta_footer_sub")}</p>
                    <Button
                        size="lg"
                        className="mt-8 rounded-full bg-white text-primary hover:bg-white/90 h-12 px-8 font-semibold"
                        onClick={() => navigate("/auth?mode=signup")}
                        data-testid="footer-cta-join"
                    >
                        {t("landing.cta_join")} <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
                    <Logo />
                    <div className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} Go Farm Work · A trusted farm work marketplace for Karnataka
                    </div>
                    <div className="flex gap-5 text-xs text-muted-foreground">
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                        <a href="#">Refund</a>
                        <a href="#">Help</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

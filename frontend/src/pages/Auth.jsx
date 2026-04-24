import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Separator } from "../components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, Leaf, ShieldCheck } from "lucide-react";

export default function Auth() {
    const { login, signup, user } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            if (!user.onboarded) navigate("/onboarding", { replace: true });
            else navigate("/dashboard", { replace: true });
        }
    }, [user, navigate]);

    const googleLogin = () => {
        // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
        const redirectUrl = window.location.origin + "/auth/callback";
        window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (mode === "login") {
                await login(email.trim().toLowerCase(), password);
                toast.success("Welcome back!");
            } else {
                if (!fullName.trim()) {
                    toast.error("Please enter your full name");
                    setLoading(false);
                    return;
                }
                await signup(email.trim().toLowerCase(), password, fullName.trim());
                toast.success("Account created!");
            }
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left - brand pane */}
            <div className="hidden lg:flex relative brand-gradient text-white p-12 flex-col justify-between overflow-hidden">
                <div className="relative z-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white text-sm" data-testid="back-home-link">
                        <ArrowLeft className="h-4 w-4" /> Back to home
                    </Link>
                </div>
                <div className="relative z-10 max-w-md">
                    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 text-xs">
                        <Leaf className="h-3 w-3 text-accent" /> Karnataka's agri-work marketplace
                    </div>
                    <h1 className="mt-6 text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.1]">
                        {t("auth.welcome")}
                    </h1>
                    <p className="mt-4 text-white/85 leading-relaxed">{t("auth.sub")}</p>
                    <div className="mt-10 space-y-3 text-sm text-white/85">
                        <div className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-accent" /> Verified Farm Partners & Owners</div>
                        <div className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-accent" /> Secure payments via Razorpay</div>
                        <div className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-accent" /> Works in English, Kannada & Hindi</div>
                    </div>
                </div>
                <div className="relative z-10 text-xs text-white/70">© {new Date().getFullYear()} Go Farm Work</div>
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.4) 0, transparent 40%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0, transparent 40%)",
                }} />
            </div>

            {/* Right - form */}
            <div className="flex flex-col min-h-screen">
                <header className="flex items-center justify-between px-6 py-5 lg:hidden">
                    <Link to="/"><Logo size={32} /></Link>
                    <LanguageSwitcher />
                </header>
                <div className="hidden lg:flex items-center justify-end p-6">
                    <LanguageSwitcher />
                </div>
                <div className="flex-1 flex items-center justify-center px-6 pb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-full max-w-md"
                    >
                        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight lg:hidden">{t("auth.welcome")}</h2>
                        <p className="text-sm text-muted-foreground mt-1.5 mb-8 lg:hidden">{t("auth.sub")}</p>

                        <Tabs value={mode} onValueChange={setMode} className="w-full">
                            <TabsList className="grid w-full grid-cols-2 rounded-full bg-secondary p-1 h-11">
                                <TabsTrigger value="login" className="rounded-full text-sm" data-testid="tab-login">
                                    {t("auth.login_tab")}
                                </TabsTrigger>
                                <TabsTrigger value="signup" className="rounded-full text-sm" data-testid="tab-signup">
                                    {t("auth.signup_tab")}
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="login" className="mt-8 space-y-5">
                                <Button
                                    type="button"
                                    onClick={googleLogin}
                                    variant="outline"
                                    className="w-full h-12 rounded-xl text-sm font-medium gap-2"
                                    data-testid="google-login-btn"
                                >
                                    <GoogleIcon /> {t("auth.continue_google")}
                                </Button>
                                <Divider label={t("auth.or")} />
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <FormRow label={t("auth.email")}>
                                        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-lg" data-testid="login-email" placeholder="you@example.com" />
                                    </FormRow>
                                    <FormRow label={t("auth.password")}>
                                        <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-lg" data-testid="login-password" placeholder="••••••••" />
                                    </FormRow>
                                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-full font-semibold" data-testid="login-submit">
                                        {loading ? "..." : t("auth.continue")}
                                    </Button>
                                </form>
                            </TabsContent>

                            <TabsContent value="signup" className="mt-8 space-y-5">
                                <Button
                                    type="button"
                                    onClick={googleLogin}
                                    variant="outline"
                                    className="w-full h-12 rounded-xl text-sm font-medium gap-2"
                                    data-testid="google-signup-btn"
                                >
                                    <GoogleIcon /> {t("auth.continue_google")}
                                </Button>
                                <Divider label={t("auth.or")} />
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <FormRow label={t("auth.full_name")}>
                                        <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12 rounded-lg" data-testid="signup-name" placeholder="Your name" />
                                    </FormRow>
                                    <FormRow label={t("auth.email")}>
                                        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-lg" data-testid="signup-email" placeholder="you@example.com" />
                                    </FormRow>
                                    <FormRow label={t("auth.password")}>
                                        <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-lg" data-testid="signup-password" placeholder="Min 6 characters" />
                                    </FormRow>
                                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-full font-semibold" data-testid="signup-submit">
                                        {loading ? "..." : t("auth.continue")}
                                    </Button>
                                </form>
                            </TabsContent>
                        </Tabs>

                        <p className="mt-6 text-xs text-center text-muted-foreground">{t("auth.terms")}</p>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

const FormRow = ({ label, children }) => (
    <div className="space-y-1.5">
        <Label className="text-sm">{label}</Label>
        {children}
    </div>
);

const Divider = ({ label }) => (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" />
        <span className="uppercase tracking-widest">{label}</span>
        <Separator className="flex-1" />
    </div>
);

const GoogleIcon = () => (
    <svg className="h-4 w-4" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
);

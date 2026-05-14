import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "./ui/button";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
    DropdownMenuTrigger, DropdownMenuLabel,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import {
    LayoutDashboard, Briefcase, Search, FileText, FolderKanban, MessageSquare,
    Wallet, Bookmark, Bell, Settings, LogOut, User, ShieldCheck, BarChart3, Menu, Sparkles,
} from "lucide-react";

const NAV = {
    farm_owner: [
        { to: "/dashboard", label: "dashboard", icon: LayoutDashboard },
        { to: "/owner/post", label: "post_work", icon: Briefcase },
        { to: "/owner/jobs", label: "my_jobs", icon: FolderKanban },
        { to: "/talent", label: "find_talent", icon: User },
        { to: "/contracts", label: "contracts", icon: FileText },
        { to: "/messages", label: "messages", icon: MessageSquare },
        { to: "/payments", label: "payments", icon: Wallet },
        { to: "/saved", label: "saved", icon: Bookmark },
    ],
    farm_partner: [
        { to: "/dashboard", label: "dashboard", icon: LayoutDashboard },
        { to: "/partner/find", label: "find_work", icon: Search },
        { to: "/partner/proposals", label: "proposals", icon: FileText },
        { to: "/partner/hire-me", label: "hire_me", icon: Sparkles },
        { to: "/contracts", label: "contracts", icon: FolderKanban },
        { to: "/messages", label: "messages", icon: MessageSquare },
        { to: "/payments", label: "payments", icon: Wallet },
        { to: "/saved", label: "saved", icon: Bookmark },
    ],
    admin: [
        { to: "/admin", label: "admin", icon: ShieldCheck },
        { to: "/admin/users", label: "users", icon: User },
        { to: "/admin/jobs", label: "jobs", icon: Briefcase },
        { to: "/admin/analytics", label: "analytics", icon: BarChart3 },
    ],
};

const SideNav = ({ items, t, close }) => {
    const loc = useLocation();
    return (
        <nav className="flex flex-col gap-0.5 px-3 py-4" aria-label="sidebar">
            {items.map((item) => {
                const Icon = item.icon;
                const active = loc.pathname === item.to || loc.pathname.startsWith(item.to + "/");
                return (
                    <Link
                        key={item.to}
                        to={item.to}
                        onClick={close}
                        data-testid={`nav-${item.label}`}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                            active
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                        }`}
                    >
                        <Icon className="h-[18px] w-[18px]" />
                        <span>{t(`nav.${item.label}`)}</span>
                    </Link>
                );
            })}
        </nav>
    );
};

export const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();
    const [open, setOpen] = React.useState(false);

    const items = NAV[user?.role] || NAV.farm_owner;
    const initials = (user?.full_name || user?.email || "U").charAt(0).toUpperCase();

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Top bar */}
            <header className="sticky top-0 z-40 glass border-b border-border/60">
                <div className="flex h-16 items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center gap-3">
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="lg:hidden" data-testid="mobile-menu-btn">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-72 p-0">
                                <div className="p-5 border-b"><Logo /></div>
                                <SideNav items={items} t={t} close={() => setOpen(false)} />
                            </SheetContent>
                        </Sheet>
                        <Link to="/dashboard"><Logo /></Link>
                    </div>
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <Button variant="ghost" size="icon" onClick={() => navigate("/notifications")} data-testid="nav-notifications-btn">
                            <Bell className="h-5 w-5" />
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="rounded-full" data-testid="user-menu-btn">
                                    <Avatar className="h-8 w-8">
                                        {user?.picture && <AvatarImage src={user.picture} alt="avatar" />}
                                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel className="truncate">
                                    {user?.full_name || user?.email}
                                    <div className="text-[11px] font-normal text-muted-foreground mt-0.5">
                                        {user?.role?.replace("_", " ") || "User"}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => navigate("/profile")} data-testid="menu-profile">
                                    <User className="h-4 w-4 mr-2" /> {t("nav.profile")}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate("/settings")} data-testid="menu-settings">
                                    <Settings className="h-4 w-4 mr-2" /> {t("nav.settings")}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
                                    <LogOut className="h-4 w-4 mr-2" /> {t("nav.logout")}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Desktop sidebar */}
                <aside className="hidden lg:flex w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-border/60 bg-card/40">
                    <div className="w-full">
                        <SideNav items={items} t={t} close={() => {}} />
                    </div>
                </aside>

                {/* Content */}
                <main className="flex-1 min-w-0">
                    <div className="px-4 lg:px-8 py-6 lg:py-8 max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;

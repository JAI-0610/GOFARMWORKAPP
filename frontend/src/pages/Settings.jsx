import React from "react";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { toast } from "sonner";
import { api } from "../lib/api";

export default function Settings() {
    const { user, logout } = useAuth();
    const { lang, setLang } = useI18n();

    const switchRole = async (role) => {
        await api.patch("/auth/role", { role });
        toast.success("Role updated. Please refresh.");
        setTimeout(() => window.location.reload(), 600);
    };

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>

            <div className="mt-6 space-y-4 max-w-2xl">
                <Card className="p-6 border-border/60">
                    <h3 className="font-semibold">Language</h3>
                    <div className="mt-3 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">Choose your preferred language</div>
                        <Select value={lang} onValueChange={setLang}>
                            <SelectTrigger className="w-40 h-10"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="en">English</SelectItem>
                                <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
                                <SelectItem value="hi">हिन्दी</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </Card>

                {user?.role !== "admin" && (
                    <Card className="p-6 border-border/60">
                        <h3 className="font-semibold">Switch role</h3>
                        <p className="text-sm text-muted-foreground mt-1">Currently: {user?.role?.replace("_", " ")}</p>
                        <div className="mt-3 flex gap-2">
                            <Button variant={user?.role === "farm_owner" ? "default" : "outline"} onClick={() => switchRole("farm_owner")} data-testid="role-switch-owner">
                                Farm Owner
                            </Button>
                            <Button variant={user?.role === "farm_partner" ? "default" : "outline"} onClick={() => switchRole("farm_partner")} data-testid="role-switch-partner">
                                Farm Partner
                            </Button>
                        </div>
                    </Card>
                )}

                <Card className="p-6 border-border/60">
                    <h3 className="font-semibold">Notifications</h3>
                    <div className="mt-4 space-y-4">
                        {["Email notifications", "SMS (via provider)", "In-app alerts"].map(l => (
                            <div key={l} className="flex items-center justify-between">
                                <div className="text-sm">{l}</div>
                                <Switch defaultChecked />
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="p-6 border-border/60">
                    <h3 className="font-semibold">Account</h3>
                    <Button variant="outline" className="mt-4" onClick={logout} data-testid="settings-logout">Log out</Button>
                </Card>
            </div>
        </Layout>
    );
}

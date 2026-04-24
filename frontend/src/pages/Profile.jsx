import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Layout } from "../components/Layout";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { toast } from "sonner";

export default function Profile() {
    const { user, refreshUser } = useAuth();
    const [prof, setProf] = useState({});
    const [data, setData] = useState({ full_name: "", phone: "", preferred_language: "en", farm_name: "", availability: "" });

    useEffect(() => {
        api.get("/profile/me").then(r => {
            setProf(r.data.profile || {});
            setData({
                full_name: r.data.user?.full_name || "",
                phone: r.data.user?.phone || "",
                preferred_language: r.data.user?.preferred_language || "en",
                farm_name: r.data.profile?.farm_name || "",
                availability: r.data.profile?.availability || "",
            });
        });
    }, []);

    const save = async () => {
        await api.patch("/profile/me", data);
        toast.success("Profile updated");
        await refreshUser();
    };

    const initials = (user?.full_name || user?.email || "U").charAt(0).toUpperCase();

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>

            <div className="mt-6 grid lg:grid-cols-3 gap-5">
                <Card className="p-6 border-border/60 lg:col-span-1">
                    <div className="flex flex-col items-center text-center">
                        <Avatar className="h-24 w-24">
                            {user?.picture && <AvatarImage src={user.picture} />}
                            <AvatarFallback className="bg-primary text-primary-foreground text-2xl">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="mt-4 font-semibold text-lg">{user?.full_name || user?.email}</div>
                        <div className="text-sm text-muted-foreground">{user?.email}</div>
                        <Badge className="mt-3" variant="secondary">{user?.role?.replace("_", " ")}</Badge>
                        <div className="mt-5 text-xs text-muted-foreground">
                            <div>📍 {prof.village}, {prof.taluk}</div>
                            <div>{prof.district}, Karnataka</div>
                        </div>
                    </div>
                </Card>
                <Card className="p-6 border-border/60 lg:col-span-2">
                    <h3 className="font-semibold mb-5">Account details</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <F label="Full name"><Input className="h-11" value={data.full_name} onChange={e => setData({ ...data, full_name: e.target.value })} data-testid="profile-name" /></F>
                        <F label="Phone"><Input className="h-11" value={data.phone} onChange={e => setData({ ...data, phone: e.target.value })} /></F>
                        {user?.role === "farm_owner" && (
                            <F label="Farm name"><Input className="h-11" value={data.farm_name} onChange={e => setData({ ...data, farm_name: e.target.value })} /></F>
                        )}
                        {user?.role === "farm_partner" && (
                            <F label="Availability"><Input className="h-11" value={data.availability} onChange={e => setData({ ...data, availability: e.target.value })} /></F>
                        )}
                    </div>
                    <Button onClick={save} className="mt-6 rounded-full" data-testid="profile-save">Save changes</Button>
                </Card>
            </div>
        </Layout>
    );
}
const F = ({ label, children }) => <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;

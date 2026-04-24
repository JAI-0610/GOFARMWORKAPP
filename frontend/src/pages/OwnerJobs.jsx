import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/EmptyState";
import { Button } from "../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Briefcase, Plus } from "lucide-react";

export default function OwnerJobs() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [tab, setTab] = useState("all");

    useEffect(() => {
        api.get("/jobs/mine").then((r) => setJobs(r.data));
    }, []);

    const filtered = jobs.filter(j => {
        if (tab === "all") return true;
        if (tab === "published") return j.status === "published";
        if (tab === "in_progress") return j.status === "in_progress";
        if (tab === "draft") return j.status === "draft";
        return true;
    });

    return (
        <Layout>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">My jobs</h1>
                    <p className="mt-1 text-muted-foreground">Manage your posted work and applicants.</p>
                </div>
                <Button onClick={() => navigate("/owner/post")} className="rounded-full" data-testid="owner-jobs-post-btn">
                    <Plus className="h-4 w-4 mr-1.5" /> Post work
                </Button>
            </div>

            <Tabs value={tab} onValueChange={setTab} className="mt-6">
                <TabsList>
                    <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
                    <TabsTrigger value="published" data-testid="tab-published">Published</TabsTrigger>
                    <TabsTrigger value="in_progress" data-testid="tab-active">Active</TabsTrigger>
                    <TabsTrigger value="draft" data-testid="tab-draft">Drafts</TabsTrigger>
                </TabsList>
                <TabsContent value={tab} className="mt-6">
                    {filtered.length === 0 ? (
                        <EmptyState
                            icon={Briefcase}
                            title="No jobs here yet"
                            description="Post your first job — Farm Partners near you will apply."
                            action={() => navigate("/owner/post")}
                            actionLabel="Post work"
                            testId="owner-jobs-empty"
                        />
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filtered.map(j => <JobCard key={j.job_id} job={j} to={`/owner/jobs/${j.job_id}`} />)}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </Layout>
    );
}

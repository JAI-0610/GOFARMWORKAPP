import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/EmptyState";
import { Bookmark } from "lucide-react";

export default function Saved() {
    const [jobs, setJobs] = useState([]);
    const navigate = useNavigate();
    useEffect(() => { api.get("/saved/jobs").then(r => setJobs(r.data)); }, []);

    return (
        <Layout>
            <h1 className="text-3xl font-semibold tracking-tight">Saved jobs</h1>
            <div className="mt-6">
                {jobs.length === 0 ? (
                    <EmptyState icon={Bookmark} title="No saved jobs" description="Bookmark jobs to revisit them later." action={() => navigate("/partner/find")} actionLabel="Browse jobs" />
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.map(j => <JobCard key={j.job_id} job={j} to={`/partner/jobs/${j.job_id}`} />)}
                    </div>
                )}
            </div>
        </Layout>
    );
}

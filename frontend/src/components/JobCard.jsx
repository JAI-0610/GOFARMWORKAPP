import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { MapPin, IndianRupee, Clock, Users } from "lucide-react";

const budgetLabel = (job) => {
    if (!job.budget_min && !job.budget_max) return "Negotiable";
    if (job.budget_min === job.budget_max) return `₹${job.budget_min}`;
    return `₹${job.budget_min || 0} – ₹${job.budget_max || 0}`;
};

const budgetTypeLabel = (t) => {
    const map = {
        fixed: "fixed",
        daily: "per day",
        hourly: "per hour",
        milestone: "per milestone",
        seasonal: "seasonal",
    };
    return map[t] || t;
};

export const JobCard = ({ job, to, onClick, compact = false }) => {
    const urgentBadge = job.urgency === "urgent";
    const inner = (
        <Card
            className="p-4 md:p-5 bg-card border border-border/60 hover:border-primary/40 transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer group h-full"
            data-testid={`job-card-${job.job_id}`}
            onClick={onClick}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="font-semibold text-foreground text-base md:text-lg truncate group-hover:text-primary transition-colors">
                        {job.title}
                    </h3>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate">
                            {[job.village, job.taluk, job.district].filter(Boolean).join(", ") || "Karnataka"}
                        </span>
                    </div>
                </div>
                {urgentBadge && (
                    <Badge className="bg-accent text-accent-foreground shrink-0" data-testid="urgent-badge">
                        Urgent
                    </Badge>
                )}
            </div>
            {!compact && (
                <p className="mt-3 text-sm text-foreground/80 line-clamp-2 leading-relaxed">
                    {job.description}
                </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <IndianRupee className="h-3.5 w-3.5 text-primary" />
                    <span>{budgetLabel(job)}</span>
                    <span className="text-muted-foreground font-normal">
                        · {budgetTypeLabel(job.budget_type)}
                    </span>
                </div>
                {job.workers_needed > 1 && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3.5 w-3.5" /> {job.workers_needed} needed
                    </div>
                )}
                {job.start_date && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> Starts {job.start_date}
                    </div>
                )}
            </div>
        </Card>
    );
    if (to) return <Link to={to} className="block h-full">{inner}</Link>;
    return inner;
};

export default JobCard;

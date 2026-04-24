import React from "react";
import { Button } from "./ui/button";

export const EmptyState = ({ icon: Icon, title, description, action, actionLabel, testId = "empty-state" }) => (
    <div
        className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl border border-dashed border-border/80 bg-card/50"
        data-testid={testId}
    >
        {Icon && (
            <div className="h-14 w-14 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                <Icon className="h-6 w-6 text-primary" />
            </div>
        )}
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {description && (
            <p className="text-sm text-muted-foreground mt-1.5 max-w-md">{description}</p>
        )}
        {action && actionLabel && (
            <Button className="mt-5 rounded-full" onClick={action} data-testid={`${testId}-action`}>
                {actionLabel}
            </Button>
        )}
    </div>
);

export default EmptyState;

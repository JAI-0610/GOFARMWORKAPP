import React from "react";

const LOGO_URL =
    "https://customer-assets.emergentagent.com/job_find-farm-work-now/artifacts/jdxm0j1w_logo.jpeg";

export const Logo = ({ size = 36, withText = true, className = "" }) => (
    <div className={`flex items-center gap-2.5 ${className}`} data-testid="brand-logo">
        <img
            src={LOGO_URL}
            alt="Go Farm Work"
            className="rounded-md object-cover shadow-sm ring-1 ring-black/5"
            style={{ width: size, height: size }}
        />
        {withText && (
            <div className="flex flex-col leading-tight">
                <span className="font-semibold text-[15px] tracking-tight text-foreground">
                    Go Farm Work
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    Karnataka
                </span>
            </div>
        )}
    </div>
);

export default Logo;

import React from 'react';

interface BrandProps {
    compact?: boolean;
    showTagline?: boolean;
    className?: string;
}

/**
 * Reusable BlockVault product branding.
 * - Full mode: logo + product name + tagline
 * - Compact mode: logo + product name
 */
const Brand: React.FC<BrandProps> = ({
    compact = false,
    showTagline = true,
    className = ''
}) => {
    if (compact) {
        return (
            <div className={`flex items-center gap-2 min-w-0 ${className}`}>
                <div className="h-7 w-7 shrink-0 rounded-md bg-gradient-to-br from-primary-600 to-secondary-600 text-white text-[11px] font-bold tracking-wide flex items-center justify-center shadow-sm">
                    BV
                </div>
                <span className="text-sm font-bold tracking-tight text-slate-800 dark:text-slate-100 truncate">
                    BlockVault
                </span>
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-3 min-w-0 ${className}`}>
            <div className="h-9 w-9 shrink-0 rounded-lg bg-gradient-to-br from-primary-600 to-secondary-600 text-white text-xs font-bold tracking-wide flex items-center justify-center shadow-sm">
                BV
            </div>

            <div className="flex min-w-0 flex-col leading-tight">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                    BlockVault
                </span>
                {showTagline && (
                    <span className="text-xs text-slate-600 dark:text-slate-300 hidden sm:block truncate">
                        Trust the math, not the server.
                    </span>
                )}
            </div>
        </div>
    );
};

export default Brand;

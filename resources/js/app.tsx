import { createInertiaApp } from "@inertiajs/react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { initializeTheme } from "@/hooks/use-appearance";
import AppLayout from "@/layouts/app-layout";
import AuthLayout from "@/layouts/auth-layout";
import SettingsLayout from "@/layouts/settings/layout";

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        if (
            ["Home", "GameDetail", "TrackOrder", "InfoPage"].includes(name) ||
            name.startsWith("Admin/")
        ) {
            return null;
        }

        // Biarkan return layout bawaan starter kit tetap ada untuk halaman auth/settings
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: "#a855f7",
        showSpinner: false,
    },
});

// This will set light / dark mode on load...
initializeTheme();

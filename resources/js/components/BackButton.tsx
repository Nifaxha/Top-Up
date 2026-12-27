import { router } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
    fallbackHref?: string;
    label?: string;
    className?: string;
}

export default function BackButton({
    fallbackHref = "/#katalog",
    label = "Kembali",
    className = "",
}: BackButtonProps) {
    const handleBack = () => {
        const sameOriginReferrer =
            typeof document !== "undefined" &&
            document.referrer !== "" &&
            document.referrer.startsWith(window.location.origin);

        if (
            typeof window !== "undefined" &&
            window.history.length > 1 &&
            sameOriginReferrer
        ) {
            window.history.back();
            return;
        }

        router.visit(fallbackHref);
    };

    return (
        <button
            type="button"
            onClick={handleBack}
            className={`btn-neon-secondary min-h-[44px] px-3.5 py-2 text-xs sm:text-sm ${className}`}
        >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{label}</span>
        </button>
    );
}

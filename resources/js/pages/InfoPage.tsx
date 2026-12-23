import { Link } from "@inertiajs/react";
import StoreLayout from "@/layouts/StoreLayout";

interface InfoSection {
    heading: string;
    body: string;
}

interface InfoPageProps {
    page: {
        title: string;
        subtitle: string;
        sections: InfoSection[];
    };
}

export default function InfoPage({ page }: InfoPageProps) {
    return (
        <StoreLayout>
            <div className="mb-6">
                <Link
                    href="/"
                    className="text-xs text-cyan-400 hover:underline"
                >
                    ← Kembali ke Beranda
                </Link>
                <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">
                    {page.title}
                </h1>
                <p className="mt-1 text-sm text-gray-400">{page.subtitle}</p>
            </div>

            <div className="space-y-4">
                {page.sections.map((section) => (
                    <section
                        key={section.heading}
                        className="rounded-2xl border border-purple-500/20 bg-[#121222] p-5"
                    >
                        <h2 className="text-base font-semibold text-cyan-300">
                            {section.heading}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-gray-300">
                            {section.body}
                        </p>
                    </section>
                ))}
            </div>
        </StoreLayout>
    );
}

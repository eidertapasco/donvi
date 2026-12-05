import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DashboardNavigation } from "./DashboardNavigation";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    return (
        <div className="bg-background min-h-screen">
            <Suspense
                fallback={
                    <div
                        aria-hidden="true"
                        className="bg-surface h-16 md:fixed md:inset-y-0 md:left-0 md:h-screen md:w-64"
                    />
                }
            >
                <DashboardNavigationContent />
            </Suspense>

            <div className="min-h-screen md:pl-64">{children}</div>
        </div>
    );
}

async function DashboardNavigationContent() {
    await connection();

    const supabaseClient = await createClient();

    const {
        data: { user },
        error,
    } = await supabaseClient.auth.getUser();

    if (error || !user) {
        return null;
    }

    return <DashboardNavigation userEmail={user.email ?? ""} />;
}

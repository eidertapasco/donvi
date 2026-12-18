"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/actions/auth";

type DashboardNavigationProps = {
    userEmail: string;
};

const navigationItems = [
    { label: "Compras", href: "/purchases" },
    { label: "Ventas", href: "/sales" },
    { label: "Insumos", href: "/supplies" },
    { label: "Categorías", href: "/categories" },
    { label: "Unidades", href: "/units" },
];

export function DashboardNavigation({ userEmail }: DashboardNavigationProps) {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    function closeMenu() {
        setIsMenuOpen(false);
    }

    function isActive(href: string) {
        return pathname === href || pathname.startsWith(`${href}/`);
    }

    return (
        <>
            {/* Barra superior para dispositivos móviles */}
            <header className="border-border bg-surface flex h-16 items-center justify-between border-b px-4 md:hidden">
                <Link
                    href="/"
                    onClick={closeMenu}
                    className="text-primary text-xl font-bold tracking-tight"
                >
                    Donvi
                </Link>

                <button
                    type="button"
                    onClick={() => setIsMenuOpen((previous) => !previous)}
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={isMenuOpen}
                    aria-controls="dashboard-navigation"
                    className="border-border hover:bg-surface-secondary focus-visible:outline-primary flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    <span className="bg-foreground h-0.5 w-5 rounded-full" />
                    <span className="bg-foreground h-0.5 w-5 rounded-full" />
                    <span className="bg-foreground h-0.5 w-5 rounded-full" />
                </button>
            </header>

            {/* Fondo oscuro al abrir el menú móvil */}
            {isMenuOpen && (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    onClick={closeMenu}
                    className="fixed inset-0 z-40 bg-black/60 md:hidden"
                />
            )}

            {/* Navegación lateral */}
            <aside
                id="dashboard-navigation"
                className={`border-border bg-surface fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r transition-transform duration-200 md:translate-x-0 ${
                    isMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="border-border flex h-16 items-center justify-between border-b px-6">
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="text-primary text-2xl font-bold tracking-tight"
                    >
                        Donvi
                    </Link>

                    <button
                        type="button"
                        onClick={closeMenu}
                        aria-label="Cerrar menú"
                        className="text-muted-foreground hover:bg-surface-secondary hover:text-foreground rounded-md p-2 md:hidden"
                    >
                        ✕
                    </button>
                </div>

                <nav className="flex-1 space-y-1 p-4">
                    <p className="text-muted-foreground mb-3 px-3 text-xs font-semibold tracking-wider uppercase">
                        Administración
                    </p>

                    {navigationItems.map((item) => {
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={closeMenu}
                                aria-current={active ? "page" : undefined}
                                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    active
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-surface-secondary hover:text-foreground"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-border border-t p-4">
                    <p className="text-muted-foreground mb-2 text-xs">
                        Sesión iniciada como
                    </p>

                    <p
                        className="text-foreground mb-4 truncate text-sm font-medium"
                        title={userEmail}
                    >
                        {userEmail}
                    </p>

                    <form action={logout}>
                        <button
                            type="submit"
                            className="border-danger/40 bg-danger/10 text-danger hover:bg-danger/20 focus-visible:outline-danger w-full rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            Cerrar sesión
                        </button>
                    </form>
                </div>
            </aside>
        </>
    );
}

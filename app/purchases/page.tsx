import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { logout } from "@/actions/auth";
import { Suspense } from "react";
import Link from "next/link";

export default async function PurchasesPage() {
    return (
        <Suspense fallback={<p>Cargando Módulo: Compras...</p>}>
            <PurchasesContent />
        </Suspense>
    );
}

async function PurchasesContent() {
    await connection();

    const supabaseClient = await createClient();
    const {
        data: { user },
    } = await supabaseClient.auth.getUser();

    const { data: purchases, error: purchasesError } = await supabaseClient
        .from("purchases")
        .select(
            `
        id,
        purchase_date,
        invoice_code,
        notes,
        created_at,
        purchase_items (
            total_price
        )
    `
        )
        .order("purchase_date", { ascending: false })
        .order("created_at", { ascending: false });

    if (purchasesError) {
        return (
            <main className="min-h-screen bg-zinc-950 p-8 text-zinc-100">
                <p className="text-red-400">
                    No se pudieron cargar las compras. Intenta nuevamente.
                </p>
            </main>
        );
    }

    const purchasesWithTotal = purchases.map((purchase) => ({
        ...purchase,
        total: purchase.purchase_items.reduce(
            (sum, item) => sum + Number(item.total_price),
            0
        ),
    }));

    return (
        <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-8">
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-bold text-amber-400">
                        Módulo de Compras
                    </h1>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <Link
                            href="/purchases/new"
                            className="rounded-lg bg-amber-400 px-4 py-2 font-bold text-zinc-950 transition-colors hover:bg-amber-300"
                        >
                            + Registrar compra
                        </Link>
                        <span className="text-zinc-400">Usuario</span>
                        <span className="font-medium text-white">
                            {user?.email}
                        </span>
                        <form action={logout}>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-lg border border-red-800 bg-red-950/60 px-3 py-1.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-900/80"
                            >
                                Cerrar sesión
                            </button>
                        </form>
                    </div>
                </div>
                <div className="space-y-4">
                    {purchasesWithTotal.length === 0 ? (
                        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
                            <p className="text-zinc-300">
                                Aún no tienes compras registradas.
                            </p>
                            <Link
                                href="/purchases/new"
                                className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 font-medium text-zinc-950 hover:bg-amber-400"
                            >
                                Registrar primera compra
                            </Link>
                        </div>
                    ) : (
                        purchasesWithTotal.map((purchase) => (
                            <article
                                key={purchase.id}
                                className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="space-y-2">
                                        <p className="text-sm text-amber-400">
                                            Compra #{purchase.id}
                                        </p>

                                        <h2 className="text-lg font-semibold text-white">
                                            {purchase.invoice_code ||
                                                "Sin código de factura"}
                                        </h2>

                                        <p className="text-sm text-zinc-400">
                                            Fecha de compra:{" "}
                                            {new Intl.DateTimeFormat("es-CO", {
                                                timeZone: "America/Bogota",
                                                dateStyle: "long",
                                            }).format(
                                                new Date(
                                                    `${purchase.purchase_date}T12:00:00-05:00`
                                                )
                                            )}
                                        </p>

                                        {purchase.notes && (
                                            <p className="text-sm text-zinc-300">
                                                {purchase.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:text-right">
                                        <p className="text-sm text-zinc-400">
                                            Total de la compra
                                        </p>
                                        <p className="text-xl font-bold text-amber-400">
                                            {new Intl.NumberFormat("es-CO", {
                                                style: "currency",
                                                currency: "COP",
                                                maximumFractionDigits: 0,
                                            }).format(purchase.total)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3 text-sm text-zinc-400">
                                    <span>
                                        {purchase.purchase_items.length}{" "}
                                        productos
                                    </span>
                                    <span>
                                        Registrada:{" "}
                                        {new Intl.DateTimeFormat("es-CO", {
                                            timeZone: "America/Bogota",
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        }).format(
                                            new Date(purchase.created_at)
                                        )}
                                    </span>
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <Link
                                        href={`/purchases/${purchase.id}`}
                                        className="text-sm font-medium text-amber-400 hover:text-amber-300"
                                    >
                                        Ver detalles →
                                    </Link>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </main>
    );
}

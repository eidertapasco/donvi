import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

type PurchaseDetailPageProps = {
    params: Promise<{
        id: string;
    }>;
};

export default function PurchaseDetailPage({
    params,
}: PurchaseDetailPageProps) {
    return (
        <Suspense
            fallback={
                <p className="p-8 text-zinc-400">
                    Cargando detalles de compra...
                </p>
            }
        >
            <PurchaseDetailContent params={params} />
        </Suspense>
    );
}

async function PurchaseDetailContent({ params }: PurchaseDetailPageProps) {
    await connection();

    const { id } = await params;

    const purchaseId = Number(id);

    if (!Number.isSafeInteger(purchaseId) || purchaseId <= 0) {
        notFound();
    }

    const supabaseClient = await createClient();

    const { data: purchase, error } = await supabaseClient
        .from("purchases")
        .select(
            `
        id,
        purchase_date,
        invoice_code,
        notes,
        created_at,
        purchase_items (
        id,
        supply_id,
        unit_id,
        quantity,
        total_price,
        actual_yield,
        supplies: supplies!purchase_items_supply_id_fkey (
            name
        ),
        units: units!purchase_items_unit_id_fkey (
            name,
            code,
            dimension
        )
    )
    `
        )
        .eq("id", purchaseId)
        .maybeSingle();

    if (error) {
        throw new Error("No se pudo consultar el detalle de la compra.");
    }

    if (!purchase) {
        notFound();
    }

    console.log(
        "DETALLE DE PRODUCTOS:",
        JSON.stringify(purchase.purchase_items, null, 2)
    );

    const purchaseTotal = purchase.purchase_items.reduce(
        (sum, item) => sum + Number(item.total_price),
        0
    );

    return (
        <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-8">
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-amber-400">
                        Compra #{purchase.id}
                    </h1>

                    <Link
                        href="/purchases"
                        className="text-sm text-zinc-400 hover:text-white"
                    >
                        ← Volver a compras
                    </Link>
                </div>

                <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                    <div>
                        <p className="text-sm text-zinc-400">Fecha de compra</p>
                        <p className="font-medium">
                            {new Intl.DateTimeFormat("es-CO", {
                                timeZone: "America/Bogota",
                                dateStyle: "long",
                            }).format(
                                new Date(
                                    `${purchase.purchase_date}T12:00:00-05:00`
                                )
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-zinc-400">Factura</p>
                        <p className="font-medium">
                            {purchase.invoice_code || "Sin código de factura"}
                        </p>
                    </div>

                    {purchase.notes && (
                        <div>
                            <p className="text-sm text-zinc-400">
                                Observaciones
                            </p>
                            <p className="text-zinc-200">{purchase.notes}</p>
                        </div>
                    )}

                    <div>
                        <p className="text-sm text-zinc-400">
                            Fecha de registro
                        </p>
                        <p className="font-medium">
                            {new Intl.DateTimeFormat("es-CO", {
                                timeZone: "America/Bogota",
                                dateStyle: "medium",
                                timeStyle: "short",
                            }).format(new Date(purchase.created_at))}
                        </p>
                    </div>
                </section>

                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                    <h2 className="text-lg font-semibold text-white">
                        Productos de la compra
                    </h2>

                    {purchase.purchase_items.length === 0 ? (
                        <p className="text-sm text-zinc-400">
                            Esta compra no tiene productos registrados.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {purchase.purchase_items.map((item) => (
                                <article
                                    key={item.id}
                                    className="rounded-lg border border-zinc-800 bg-zinc-950 p-4"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h3 className="font-semibold text-white">
                                                {item.supplies?.name ??
                                                    "Insumo no disponible"}
                                            </h3>

                                            <p className="mt-1 text-sm text-zinc-400">
                                                Unidad:{" "}
                                                {item.units?.name ??
                                                    "No disponible"}{" "}
                                                ({item.units?.code ?? "—"})
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-sm text-zinc-400">
                                                Precio total
                                            </p>
                                            <p className="font-semibold text-amber-400">
                                                {new Intl.NumberFormat(
                                                    "es-CO",
                                                    {
                                                        style: "currency",
                                                        currency: "COP",
                                                        maximumFractionDigits: 0,
                                                    }
                                                ).format(
                                                    Number(item.total_price)
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-3 sm:grid-cols-3">
                                        <div>
                                            <p className="text-xs text-zinc-500">
                                                Cantidad
                                            </p>
                                            <p className="text-sm text-zinc-200">
                                                {Number(
                                                    item.quantity
                                                ).toLocaleString("es-CO")}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">
                                                Rendimiento real
                                            </p>
                                            <p className="text-sm text-zinc-200">
                                                {item.actual_yield !== null
                                                    ? Number(
                                                          item.actual_yield
                                                      ).toLocaleString("es-CO")
                                                    : "No registrado"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">
                                                Dimensión
                                            </p>
                                            <p className="text-sm text-zinc-200">
                                                {item.units?.dimension ?? "—"}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold text-white">
                            Total de la compra
                        </h2>

                        <p className="text-2xl font-bold text-amber-400">
                            {new Intl.NumberFormat("es-CO", {
                                style: "currency",
                                currency: "COP",
                                maximumFractionDigits: 0,
                            }).format(purchaseTotal)}
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}

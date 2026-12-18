import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SaleDetailPageProps = {
    params: Promise<{
        id: string;
    }>;
};

const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
});

export default function SaleDetailPage({ params }: SaleDetailPageProps) {
    return (
        <Suspense
            fallback={
                <p className="p-8 text-zinc-400">
                    Cargando detalles de venta...
                </p>
            }
        >
            <SaleDetailContent params={params} />
        </Suspense>
    );
}

async function SaleDetailContent({ params }: SaleDetailPageProps) {
    await connection();

    const { id } = await params;
    const saleId = Number(id);

    if (!Number.isSafeInteger(saleId) || saleId <= 0) {
        notFound();
    }

    const supabaseClient = await createClient();

    const { data: sale, error } = await supabaseClient
        .from("sales")
        .select(
            `
                id,
                sale_date,
                customer_name,
                notes,
                created_at,
                sale_items (
                    id,
                    quantity,
                    unit_price,
                    note,
                    product:products!sale_items_product_id_fkey (
                        name
                    )
                ),
                sale_payments (
                    id,
                    payment_type,
                    amount
                )
            `
        )
        .eq("id", saleId)
        .maybeSingle();

    if (error) {
        throw new Error("No se pudo consultar el detalle de la venta.");
    }

    if (!sale) {
        notFound();
    }

    const saleTotal = sale.sale_items.reduce(
        (sum, item) => sum + Number(item.quantity) * Number(item.unit_price),
        0
    );

    return (
        <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-8">
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold text-amber-400">
                        Venta #{sale.id}
                    </h1>

                    <Link
                        href="/sales"
                        className="text-sm text-zinc-400 hover:text-white"
                    >
                        ← Volver a ventas
                    </Link>
                </div>

                <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                    <div>
                        <p className="text-sm text-zinc-400">Fecha de venta</p>
                        <p className="font-medium">
                            {new Intl.DateTimeFormat("es-CO", {
                                timeZone: "America/Bogota",
                                dateStyle: "long",
                            }).format(
                                new Date(`${sale.sale_date}T12:00:00-05:00`)
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-zinc-400">Cliente</p>
                        <p className="font-medium">
                            {sale.customer_name || "Sin nombre del cliente"}
                        </p>
                    </div>

                    {sale.notes && (
                        <div>
                            <p className="text-sm text-zinc-400">Notas</p>
                            <p className="text-zinc-200">{sale.notes}</p>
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
                            }).format(new Date(sale.created_at))}
                        </p>
                    </div>
                </section>

                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                    <h2 className="text-lg font-semibold text-white">
                        Productos de la venta
                    </h2>

                    {sale.sale_items.length === 0 ? (
                        <p className="text-sm text-zinc-400">
                            Esta venta no tiene productos registrados.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {sale.sale_items.map((item) => {
                                const itemTotal =
                                    Number(item.quantity) *
                                    Number(item.unit_price);

                                return (
                                    <article
                                        key={item.id}
                                        className="rounded-lg border border-zinc-800 bg-zinc-950 p-4"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <h3 className="font-semibold text-white">
                                                    {item.product?.name ??
                                                        "Producto no disponible"}
                                                </h3>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-sm text-zinc-400">
                                                    Precio total
                                                </p>
                                                <p className="font-semibold text-amber-400">
                                                    {currencyFormatter.format(
                                                        itemTotal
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
                                                    Precio unitario
                                                </p>
                                                <p className="text-sm text-zinc-200">
                                                    {currencyFormatter.format(
                                                        Number(item.unit_price)
                                                    )}
                                                </p>
                                            </div>

                                            {item.note && (
                                                <div className="col-span-2 sm:col-span-1">
                                                    <p className="text-xs text-zinc-500">
                                                        Nota
                                                    </p>
                                                    <p className="text-sm text-zinc-200">
                                                        {item.note}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                    <h2 className="text-lg font-semibold text-white">Pagos</h2>

                    {sale.sale_payments.length === 0 ? (
                        <p className="text-sm text-zinc-400">
                            Esta venta no tiene pagos registrados.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {sale.sale_payments.map((payment) => (
                                <div
                                    key={payment.id}
                                    className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-3 last:border-0 last:pb-0"
                                >
                                    <p className="text-zinc-200">
                                        {payment.payment_type === "efectivo"
                                            ? "Efectivo"
                                            : payment.payment_type ===
                                                "transferencia"
                                              ? "Transferencia"
                                              : payment.payment_type}
                                    </p>
                                    <p className="font-medium text-zinc-200">
                                        {currencyFormatter.format(
                                            Number(payment.amount)
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold text-white">
                            Total de la venta
                        </h2>

                        <p className="text-2xl font-bold text-amber-400">
                            {currencyFormatter.format(saleTotal)}
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}

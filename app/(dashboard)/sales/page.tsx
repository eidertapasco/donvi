import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
});

export default async function SalesPage() {
    return (
        <Suspense fallback={<p>Cargando Módulo: Ventas...</p>}>
            <SalesContent />
        </Suspense>
    );
}

async function SalesContent() {
    await connection();

    const supabaseClient = await createClient();

    const { data: sales, error: salesError } = await supabaseClient
        .from("sales")
        .select(
            `
                id,
                sale_date,
                customer_name,
                notes,
                created_at,
                sale_items (
                    quantity,
                    unit_price
                ),
                sale_payments (
                    payment_type,
                    amount
                )
            `
        )
        .order("sale_date", { ascending: false })
        .order("created_at", { ascending: false });

    if (salesError) {
        return (
            <main className="min-h-screen bg-zinc-950 p-8 text-zinc-100">
                <p className="text-red-400">
                    No se pudieron cargar las ventas. Intenta nuevamente.
                </p>
            </main>
        );
    }

    const salesWithSummary = sales.map((sale) => ({
        ...sale,
        total: sale.sale_items.reduce(
            (sum, item) =>
                sum + Number(item.quantity) * Number(item.unit_price),
            0
        ),
        paymentSummary:
            sale.sale_payments.length === 0
                ? "Sin método de pago"
                : sale.sale_payments
                      .map((payment) => {
                          const paymentLabel =
                              payment.payment_type === "efectivo"
                                  ? "Efectivo"
                                  : payment.payment_type === "transferencia"
                                    ? "Transferencia"
                                    : payment.payment_type;

                          return `${paymentLabel}: ${currencyFormatter.format(
                              Number(payment.amount)
                          )}`;
                      })
                      .join(" · "),
    }));

    return (
        <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-8">
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-bold text-amber-400">
                        Módulo de Ventas
                    </h1>

                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <Link
                            href="/sales/new"
                            className="rounded-lg bg-amber-400 px-4 py-2 font-bold text-zinc-950 transition-colors hover:bg-amber-300"
                        >
                            + Registrar venta
                        </Link>
                    </div>
                </div>

                <div className="space-y-4">
                    {salesWithSummary.length === 0 ? (
                        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
                            <p className="text-zinc-300">
                                Aún no tienes ventas registradas.
                            </p>
                            <Link
                                href="/sales/new"
                                className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 font-medium text-zinc-950 hover:bg-amber-400"
                            >
                                Registrar primera venta
                            </Link>
                        </div>
                    ) : (
                        salesWithSummary.map((sale) => (
                            <article
                                key={sale.id}
                                className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="space-y-2">
                                        <p className="text-sm text-amber-400">
                                            Venta #{sale.id}
                                        </p>

                                        <h2 className="text-lg font-semibold text-white">
                                            {sale.customer_name ||
                                                "Sin nombre del cliente"}
                                        </h2>

                                        <p className="text-sm text-zinc-400">
                                            Fecha de venta:{" "}
                                            {new Intl.DateTimeFormat("es-CO", {
                                                timeZone: "America/Bogota",
                                                dateStyle: "long",
                                            }).format(
                                                new Date(
                                                    `${sale.sale_date}T12:00:00-05:00`
                                                )
                                            )}
                                        </p>

                                        {sale.notes && (
                                            <p className="text-sm text-zinc-300">
                                                {sale.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:text-right">
                                        <p className="text-sm text-zinc-400">
                                            Total de la venta
                                        </p>
                                        <p className="text-xl font-bold text-amber-400">
                                            {currencyFormatter.format(
                                                sale.total
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-2 border-t border-zinc-800 pt-3 text-sm sm:grid-cols-2">
                                    <p className="text-zinc-400">
                                        Método de pago:{" "}
                                        <span className="text-zinc-200">
                                            {sale.paymentSummary}
                                        </span>
                                    </p>
                                    <p className="text-zinc-400 sm:text-right">
                                        {sale.sale_items.length}{" "}
                                        {sale.sale_items.length === 1
                                            ? "producto"
                                            : "productos"}
                                    </p>
                                </div>

                                <div className="mt-3 border-t border-zinc-800 pt-3 text-right text-sm text-zinc-400">
                                    Registrada:{" "}
                                    {new Intl.DateTimeFormat("es-CO", {
                                        timeZone: "America/Bogota",
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    }).format(new Date(sale.created_at))}
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <Link
                                        href={`/sales/${sale.id}`}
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

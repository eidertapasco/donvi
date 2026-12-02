import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { supplyListSchema } from "@/schemas/supply.schema";
import Link from "next/link";

export default function SuppliesPage() {
    return (
        <Suspense fallback={<p>Cargando insumos...</p>}>
            <SuppliesContent />
        </Suspense>
    );
}

async function SuppliesContent() {
    await connection();

    const supabaseClient = await createClient();

    const { data, error } = await supabaseClient
        .from("supplies")
        .select(
            "id, name, usage_unit, portions_per_unit, categories(name), units(code)"
        )
        .order("categories(name)", { ascending: true })
        .order("name", { ascending: true });

    if (error) {
        return (
            <div>
                <h1>Error</h1>
                <pre>{error.message}</pre>
            </div>
        );
    }

    const validatedFields = supplyListSchema.safeParse(data);

    if (!validatedFields.success) {
        return (
            <div>
                <h1>Error</h1>
                <p>Los datos recibidos no tienen el formato esperado.</p>
            </div>
        );
    }

    const supplies = validatedFields.data;

    if (!supplies || supplies.length === 0) {
        return (
            <div>
                <h1>Insumos</h1>
                <p>No hay insumos o RLS bloqueó la lectura.</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-8">
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-amber-400">
                        Módulo Insumos
                    </h1>
                    <Link
                        href="/supplies/new"
                        className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300"
                    >
                        + Nuevo insumo
                    </Link>
                </div>
                <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-800 bg-zinc-950/60 text-xs text-zinc-400 uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Insumo
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Categoría
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Unidad de compra
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Unidad de uso
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Rendimiento
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {supplies.map((supply) => {
                                return (
                                    <tr
                                        key={supply.id}
                                        className="transition-colors hover:bg-zinc-800/50"
                                    >
                                        <td className="px-4 py-3 font-medium text-white">
                                            {supply.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            {supply.categories.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            {supply.units.code}
                                        </td>
                                        <td className="px-4 py-3">
                                            {supply.usage_unit}
                                        </td>
                                        <td className="px-4 py-3">
                                            {supply.portions_per_unit}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}

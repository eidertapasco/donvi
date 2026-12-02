"use client";

import { createSupply } from "@/actions/supplies";
import { CategoryOption } from "@/schemas/category.schema";
import { UnitOption } from "@/schemas/unit.schema";
import { useActionState } from "react";
import Link from "next/link";

export type SupplyFormProps = {
    categories: CategoryOption[];
    units: UnitOption[];
};

export default function SupplyFormPage({ categories, units }: SupplyFormProps) {
    const [state, formAction, isPending] = useActionState(createSupply, null);

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 text-zinc-100">
            <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h1 className="mb-6 text-xl font-bold text-amber-400">
                    Nuevo insumo
                </h1>
                <form action={formAction} className="space-y-4">
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                            Nombre
                        </label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            required
                            disabled={isPending}
                            placeholder="Ej. tomate"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:opacity-50"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="category_id"
                            className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                            Categoría
                        </label>
                        <select
                            id="category_id"
                            required
                            defaultValue=""
                            disabled={isPending}
                            name="category_id"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:opacity-50"
                        >
                            <option value="" disabled>
                                Selecciona una categoría
                            </option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="reference_unit_id"
                            className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                            Unidad de compra
                        </label>
                        <select
                            id="reference_unit_id"
                            required
                            defaultValue=""
                            disabled={isPending}
                            name="reference_unit_id"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:opacity-50"
                        >
                            <option value="" disabled>
                                Selecciona una unidad
                            </option>
                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.name} ({unit.code})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label
                            htmlFor="usage_unit"
                            className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                            Unidad de uso
                        </label>
                        <input
                            id="usage_unit"
                            type="text"
                            name="usage_unit"
                            required
                            disabled={isPending}
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:opacity-50"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="portions_per_unit"
                            className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                            Rendimiento
                        </label>
                        <input
                            id="portions_per_unit"
                            type="number"
                            step="any"
                            name="portions_per_unit"
                            required
                            disabled={isPending}
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:opacity-50"
                        />
                    </div>

                    {state?.error && (
                        <p
                            role="alert"
                            className="rounded-lg border border-red-800 bg-red-950/50 p-3 text-sm text-red-400"
                        >
                            {state.error}
                        </p>
                    )}

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 cursor-pointer rounded-lg bg-amber-400 px-4 py-2.5 font-bold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isPending ? "Guardando..." : "Guardar insumo"}
                        </button>
                        <Link
                            href="/supplies"
                            className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                        >
                            Cancelar
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}

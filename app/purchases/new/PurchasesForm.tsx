"use client";

import { SupplyPurchaseOption } from "@/schemas/supply.schema";
import { UnitOption } from "@/schemas/unit.schema";
import Link from "next/link";
import { useId, useState, useActionState } from "react";
import { createPurchase } from "@/actions/purchases";

export type PurchaseFormProps = {
    defaultDate: string;
    supplies: SupplyPurchaseOption[];
    units: UnitOption[];
};

type PurchaseItemDraft = {
    id: string;
    supply_id: string;
    unit_id: string;
    quantity: string;
    total_price: string;
    actual_yield: string;
};

function createEmptyItem(): PurchaseItemDraft {
    return {
        id: crypto.randomUUID(),
        supply_id: "",
        unit_id: "",
        quantity: "",
        total_price: "",
        actual_yield: "",
    };
}

export function PurchaseForm({
    defaultDate,
    supplies,
    units,
}: PurchaseFormProps) {
    const initialItemId = useId();

    const [items, setItems] = useState<PurchaseItemDraft[]>([
        {
            id: initialItemId,
            supply_id: "",
            unit_id: "",
            quantity: "",
            total_price: "",
            actual_yield: "",
        },
    ]);

    const [state, formAction, isPending] = useActionState(createPurchase, null);

    const [isReviewing, setIsReviewing] = useState(false);

    const [purchaseDate, setPurchaseDate] = useState(defaultDate);
    const [invoiceCode, setInvoiceCode] = useState("");
    const [notes, setNotes] = useState("");

    function addItem() {
        setItems((prev) => [...prev, createEmptyItem()]);
    }

    function removeItem(id: string) {
        setItems((prev) => {
            if (prev.length <= 1) return prev;
            return prev.filter((item) => item.id !== id);
        });
    }

    function updateItem(
        id: string,
        field: keyof PurchaseItemDraft,
        value: string
    ) {
        setItems((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;

                if (field === "supply_id") {
                    return { ...item, supply_id: value, unit_id: "" };
                }

                return { ...item, [field]: value };
            })
        );
    }

    const calculatedTotal = items.reduce(
        (total, item) => total + (Number(item.total_price) || 0),
        0
    );

    const formattedTotal = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
    }).format(calculatedTotal);

    return (
        <main className="flex min-h-screen items-start justify-center bg-zinc-950 px-4 py-8 text-zinc-100">
            <div className="w-full max-w-4xl rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl sm:p-8">
                <h1 className="mb-6 text-xl font-bold text-amber-400">
                    Nueva factura
                </h1>

                <form
                    action={formAction}
                    onSubmit={(event) => {
                        if (!isReviewing) {
                            event.preventDefault();
                            setIsReviewing(true);
                        }
                    }}
                    className="space-y-4"
                >
                    <input
                        type="hidden"
                        name="items"
                        value={JSON.stringify(
                            items.map(({ id, ...item }) => ({
                                supply_id: item.supply_id,
                                unit_id: item.unit_id,
                                quantity: item.quantity,
                                total_price: item.total_price,
                                actual_yield:
                                    item.actual_yield === ""
                                        ? null
                                        : item.actual_yield,
                            }))
                        )}
                    />

                    {state?.error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
                        >
                            {state.error}
                        </div>
                    )}

                    {isReviewing && (
                        <section className="border-border bg-card space-y-4 rounded-xl border p-6">
                            <h2 className="text-xl font-semibold">
                                Revisar compra
                            </h2>

                            <p className="text-muted-foreground text-sm">
                                Verifica los datos y productos antes de
                                confirmar el registro.
                            </p>

                            <div className="space-y-2">
                                <p>
                                    <strong>Fecha:</strong> {purchaseDate}
                                </p>

                                <p>
                                    <strong>Factura:</strong>{" "}
                                    {invoiceCode || "Sin número de factura"}
                                </p>

                                {notes && (
                                    <p>
                                        <strong>Notas:</strong> {notes}
                                    </p>
                                )}
                            </div>

                            <div className="border-border space-y-3 border-t pt-4">
                                <h3 className="font-semibold">Productos</h3>

                                {items.map((item, index) => {
                                    const selectedSupply = supplies.find(
                                        (supply) =>
                                            String(supply.id) === item.supply_id
                                    );

                                    const selectedUnit = units.find(
                                        (unit) =>
                                            String(unit.id) === item.unit_id
                                    );

                                    return (
                                        <div
                                            key={item.id}
                                            className="border-border space-y-2 rounded-lg border p-4"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="font-medium">
                                                    {index + 1}.{" "}
                                                    {selectedSupply?.name ??
                                                        "Insumo no seleccionado"}
                                                </h4>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(item.id)
                                                    }
                                                    className="text-destructive text-sm hover:underline"
                                                >
                                                    Quitar
                                                </button>
                                            </div>

                                            <p className="text-muted-foreground text-sm">
                                                Cantidad: {item.quantity}{" "}
                                                {selectedUnit?.name ?? ""}
                                            </p>

                                            <p className="text-muted-foreground text-sm">
                                                Precio total:{" "}
                                                {new Intl.NumberFormat(
                                                    "es-CO",
                                                    {
                                                        style: "currency",
                                                        currency: "COP",
                                                        maximumFractionDigits: 0,
                                                    }
                                                ).format(
                                                    Number(item.total_price) ||
                                                        0
                                                )}
                                            </p>

                                            {item.actual_yield && (
                                                <p className="text-muted-foreground text-sm">
                                                    Rendimiento:{" "}
                                                    {item.actual_yield}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}

                                <div className="border-border flex items-center justify-between border-t pt-4">
                                    <span className="font-semibold">
                                        Total de la factura
                                    </span>

                                    <span className="text-lg font-bold">
                                        {formattedTotal}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setIsReviewing(false)}
                                    className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                                >
                                    Volver a editar
                                </button>

                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isPending
                                        ? "Guardando..."
                                        : "Confirmar compra"}
                                </button>
                            </div>
                        </section>
                    )}

                    <div hidden={isReviewing}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="purchase_date"
                                    className="mb-1.5 block text-sm font-medium text-zinc-200"
                                >
                                    Fecha de compra
                                </label>

                                <input
                                    id="purchase_date"
                                    name="purchase_date"
                                    type="date"
                                    value={purchaseDate}
                                    onChange={(event) =>
                                        setPurchaseDate(event.target.value)
                                    }
                                    required
                                    disabled={isPending}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                />

                                <p className="mt-1 text-xs text-zinc-500">
                                    Día en que realizaste la compra. Puede ser
                                    una fecha anterior.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="invoice_code"
                                    className="mb-1.5 block text-sm font-medium text-zinc-200"
                                >
                                    Código de factura
                                </label>

                                <input
                                    id="invoice_code"
                                    name="invoice_code"
                                    type="text"
                                    placeholder="Ej. FAC-001 (opcional)"
                                    disabled={isPending}
                                    value={invoiceCode}
                                    onChange={(event) =>
                                        setInvoiceCode(event.target.value)
                                    }
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="notes"
                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                            >
                                Notas
                            </label>

                            <textarea
                                id="notes"
                                name="notes"
                                rows={3}
                                placeholder="Ej. Compra semanal en galería (opcional)"
                                disabled={isPending}
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                            />
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <h2 className="text-lg font-semibold text-zinc-100">
                                Productos
                            </h2>

                            <button
                                type="button"
                                onClick={addItem}
                                disabled={isPending}
                                className="cursor-pointer rounded-lg border border-amber-400/50 bg-amber-400/10 px-3 py-1.5 text-sm font-medium text-amber-400 transition-colors hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                + Agregar producto
                            </button>
                        </div>

                        <div className="space-y-4">
                            {items.map((item, index) => {
                                const selectedSupply = supplies.find(
                                    (supply) =>
                                        supply.id === Number(item.supply_id)
                                );

                                const filteredUnits = !selectedSupply
                                    ? []
                                    : selectedSupply.units.dimension ===
                                        "empaque"
                                      ? units.filter(
                                            (unit) =>
                                                unit.id ===
                                                selectedSupply.reference_unit_id
                                        )
                                      : units.filter(
                                            (unit) =>
                                                unit.dimension ===
                                                selectedSupply.units.dimension
                                        );

                                return (
                                    <div
                                        key={item.id}
                                        className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 md:grid-cols-12"
                                    >
                                        <div className="flex items-center justify-between md:col-span-12">
                                            <span className="text-sm font-medium text-zinc-400">
                                                Producto #{index + 1}
                                            </span>

                                            {items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(item.id)
                                                    }
                                                    disabled={isPending}
                                                    className="cursor-pointer text-xs font-medium text-red-400 hover:text-red-300"
                                                >
                                                    Quitar
                                                </button>
                                            )}
                                        </div>

                                        <div className="md:col-span-4">
                                            <label
                                                htmlFor={`supply-${item.id}`}
                                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                                            >
                                                Insumo
                                            </label>
                                            <select
                                                id={`supply-${item.id}`}
                                                name={`items[${index}][supply_id]`}
                                                value={item.supply_id}
                                                disabled={isPending}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "supply_id",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                            >
                                                <option value="" disabled>
                                                    Selecciona un insumo
                                                </option>
                                                {supplies.map((supply) => (
                                                    <option
                                                        key={supply.id}
                                                        value={supply.id}
                                                    >
                                                        {supply.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="md:col-span-3">
                                            <label
                                                htmlFor={`unit-${item.id}`}
                                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                                            >
                                                Unidad de compra
                                            </label>

                                            <select
                                                id={`unit-${item.id}`}
                                                name={`items[${index}][unit_id]`}
                                                value={item.unit_id}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "unit_id",
                                                        e.target.value
                                                    )
                                                }
                                                disabled={
                                                    isPending || !selectedSupply
                                                }
                                                required
                                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <option value="" disabled>
                                                    {selectedSupply
                                                        ? "Selecciona una unidad"
                                                        : "Primero selecciona un insumo"}
                                                </option>

                                                {filteredUnits.map((unit) => (
                                                    <option
                                                        key={unit.id}
                                                        value={unit.id}
                                                    >
                                                        {unit.name} ({unit.code}
                                                        )
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="md:col-span-2">
                                            <label
                                                htmlFor={`quantity-${item.id}`}
                                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                                            >
                                                Cantidad
                                            </label>
                                            <input
                                                id={`quantity-${item.id}`}
                                                name={`items[${index}][quantity]`}
                                                type="number"
                                                min="0.001"
                                                step="0.001"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "quantity",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Ej. 3"
                                                required
                                                disabled={isPending}
                                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                            />
                                        </div>

                                        <div className="md:col-span-3">
                                            <label
                                                htmlFor={`total-price-${item.id}`}
                                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                                            >
                                                Precio total del producto
                                            </label>

                                            <input
                                                id={`total-price-${item.id}`}
                                                name={`items[${index}][total_price]`}
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={item.total_price}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "total_price",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Ej. $15000"
                                                required
                                                disabled={isPending}
                                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                            />
                                        </div>

                                        <div className="md:col-span-3">
                                            <label
                                                htmlFor={`actual-yield-${item.id}`}
                                                className="mb-1.5 block text-sm font-medium text-zinc-200"
                                            >
                                                Rendimiento real
                                                <span className="ml-1 font-normal text-zinc-500">
                                                    (opcional)
                                                </span>
                                            </label>

                                            <input
                                                id={`actual-yield-${item.id}`}
                                                name={`items[${index}][actual_yield]`}
                                                type="number"
                                                min="0.001"
                                                step="0.001"
                                                value={item.actual_yield}
                                                onChange={(e) =>
                                                    updateItem(
                                                        item.id,
                                                        "actual_yield",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Ej. 4.5"
                                                disabled={isPending}
                                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-4">
                            <p className="text-sm font-medium text-zinc-300">
                                Total de la factura
                            </p>

                            <p className="mt-1 text-2xl font-bold text-amber-400">
                                {formattedTotal}
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-4 pt-6 sm:flex-row sm:justify-end">
                            <Link
                                href="/purchases"
                                className="inline-block rounded-lg border border-zinc-700 px-4 py-2 text-center text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                            >
                                Cancelar
                            </Link>

                            <button
                                type="submit"
                                disabled={isPending}
                                className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isPending ? "Procesando..." : "Revisar compra"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </main>
    );
}

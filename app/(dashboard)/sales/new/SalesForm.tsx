"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createSale } from "@/actions/sales";
import {
    buildSaleItems,
    type SaleItemDraft,
} from "@/lib/sales/build-sale-items";
import type { ProductOption } from "@/schemas/product.schema";
import type { SalePaymentInput } from "@/schemas/sale.schema";

export type SaleFormProps = {
    defaultDate: string;
    products: ProductOption[];
};

const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
});

function createSaleItemDraft(productId: number): SaleItemDraft {
    return {
        id: crypto.randomUUID(),
        product_id: productId,
        quantity: 1,
        note: "",
        addons: [],
    };
}

type ProductChecklistProps = {
    products: ProductOption[];
    selectedProductIds: number[];
    onSelectionChange: (productId: number, selected: boolean) => void;
    emptyMessage: string;
};

function ProductChecklist({
    products,
    selectedProductIds,
    onSelectionChange,
    emptyMessage,
}: ProductChecklistProps) {
    if (products.length === 0) {
        return <p className="text-muted-foreground text-sm">{emptyMessage}</p>;
    }

    return (
        <fieldset>
            <legend className="text-muted-foreground mb-2 text-sm">
                Selecciona uno o varios productos
            </legend>
            <div className="relative">
                <div className="max-h-[12rem] space-y-2 overflow-y-auto overscroll-contain pr-2">
                    {products.map((product) => {
                        const isSelected = selectedProductIds.includes(
                            product.id
                        );

                        return (
                            <label
                                key={product.id}
                                className={`focus-within:ring-primary flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition-colors focus-within:ring-2 ${
                                    isSelected
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border bg-surface hover:border-primary/50 hover:bg-surface-secondary"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={(event) =>
                                        onSelectionChange(
                                            product.id,
                                            event.target.checked
                                        )
                                    }
                                    className="peer sr-only"
                                />
                                <span
                                    aria-hidden="true"
                                    className={`peer-focus-visible:outline-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                                        isSelected
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-border bg-background text-transparent"
                                    }`}
                                >
                                    ✓
                                </span>
                                <span className="min-w-0 flex-1 break-words">
                                    {product.name}
                                </span>
                                <span className="text-muted-foreground shrink-0 text-sm">
                                    {currencyFormatter.format(product.price)}
                                </span>
                            </label>
                        );
                    })}
                </div>
                {products.length > 3 && (
                    <div
                        aria-hidden="true"
                        className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t to-transparent"
                    />
                )}
            </div>
        </fieldset>
    );
}

type SaleItemCardProps = {
    item: SaleItemDraft;
    product: ProductOption;
    additionalProducts: ProductOption[];
    getProduct: (productId: number) => ProductOption;
    itemNumber: number;
    onRemove: (itemId: string) => void;
    onQuantityChange: (itemId: string, change: number) => void;
    onNoteChange: (itemId: string, note: string) => void;
    onAddAddons: (
        itemId: string,
        productIds: number[],
        unitsAffected: number
    ) => void;
    onUpdateAddonQuantity: (
        itemId: string,
        addonId: string,
        change: number
    ) => void;
    onRemoveAddon: (itemId: string, addonId: string) => void;
};

function SaleItemCard({
    item,
    product,
    additionalProducts,
    getProduct,
    itemNumber,
    onRemove,
    onQuantityChange,
    onNoteChange,
    onAddAddons,
    onUpdateAddonQuantity,
    onRemoveAddon,
}: SaleItemCardProps) {
    const [isAddonsOpen, setIsAddonsOpen] = useState(false);
    const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
    const [unitsToCustomize, setUnitsToCustomize] = useState("all");

    const isPrincipal = product.product_type === "principal";
    const existingAddonIds = item.addons.map((addon) => addon.product_id);
    const availableAddons = additionalProducts.filter(
        (candidate) => !existingAddonIds.includes(candidate.id)
    );
    const selectionValue =
        unitsToCustomize === "all" || Number(unitsToCustomize) >= item.quantity
            ? "all"
            : unitsToCustomize;
    const affectedUnits =
        selectionValue === "all" ? item.quantity : Number(selectionValue);
    const addonsPricePerUnit = item.addons.reduce(
        (sum, addon) =>
            sum + getProduct(addon.product_id).price * addon.quantity_per_unit,
        0
    );
    const lineTotal = (product.price + addonsPricePerUnit) * item.quantity;

    function updateAddonSelection(productId: number, selected: boolean) {
        setSelectedAddonIds((currentIds) => {
            if (selected) {
                return currentIds.includes(productId)
                    ? currentIds
                    : [...currentIds, productId];
            }

            return currentIds.filter((id) => id !== productId);
        });
    }

    function addSelectedAddons() {
        if (selectedAddonIds.length === 0) return;

        onAddAddons(item.id, selectedAddonIds, affectedUnits);
        setSelectedAddonIds([]);
        setUnitsToCustomize("all");
        setIsAddonsOpen(false);
    }

    return (
        <li className="border-border bg-background space-y-4 rounded-lg border p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-muted-foreground text-sm">
                        {isPrincipal
                            ? `Configuración #${itemNumber}`
                            : `Adicional independiente #${itemNumber}`}
                    </p>
                    <h3 className="font-medium break-words">{product.name}</h3>
                    <p className="text-muted-foreground text-sm">
                        Costo por unidad:{" "}
                        {currencyFormatter.format(product.price)}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="border-danger/40 bg-danger/10 text-danger hover:bg-danger/20 min-h-11 shrink-0 rounded-lg border px-3 text-sm font-medium transition-colors"
                >
                    Quitar
                </button>
            </div>

            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">Cantidad</span>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onQuantityChange(item.id, -1)}
                        disabled={item.quantity === 1}
                        aria-label={`Disminuir cantidad de ${product.name}`}
                        className="border-border bg-surface-secondary hover:bg-border min-h-11 min-w-11 rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        −
                    </button>
                    <span className="min-w-6 text-center font-medium">
                        {item.quantity}
                    </span>
                    <button
                        type="button"
                        onClick={() => onQuantityChange(item.id, 1)}
                        aria-label={`Aumentar cantidad de ${product.name}`}
                        className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 min-w-11 rounded-lg transition-colors"
                    >
                        +
                    </button>
                </div>
            </div>

            {isPrincipal && (
                <section className="border-border bg-surface space-y-3 rounded-lg border p-3">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h4 className="font-medium">
                                Adicionales de este producto
                            </h4>
                            <p className="text-muted-foreground mt-1 text-sm">
                                Las adiciones se cobran por cada unidad.
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-expanded={isAddonsOpen}
                            aria-controls={`sale-item-addons-${item.id}`}
                            onClick={() => setIsAddonsOpen((isOpen) => !isOpen)}
                            className="border-border bg-background text-foreground hover:bg-surface-secondary focus-visible:outline-primary min-h-11 shrink-0 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            {isAddonsOpen ? "Cerrar" : "Añadir"}
                        </button>
                    </div>

                    {item.addons.length > 0 && (
                        <ul className="space-y-2">
                            {item.addons.map((addon) => {
                                const addonProduct = getProduct(
                                    addon.product_id
                                );

                                return (
                                    <li
                                        key={addon.id}
                                        className="border-border bg-background flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium">
                                                {addonProduct.name}
                                            </p>
                                            <p className="text-muted-foreground text-sm">
                                                {addon.quantity_per_unit} por
                                                unidad ·{" "}
                                                {currencyFormatter.format(
                                                    addonProduct.price
                                                )}{" "}
                                                c/u
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onUpdateAddonQuantity(
                                                        item.id,
                                                        addon.id,
                                                        -1
                                                    )
                                                }
                                                disabled={
                                                    addon.quantity_per_unit ===
                                                    1
                                                }
                                                aria-label={`Disminuir ${addonProduct.name} por unidad`}
                                                className="border-border bg-surface-secondary hover:bg-border min-h-11 min-w-11 rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                −
                                            </button>
                                            <span className="min-w-6 text-center font-medium">
                                                {addon.quantity_per_unit}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onUpdateAddonQuantity(
                                                        item.id,
                                                        addon.id,
                                                        1
                                                    )
                                                }
                                                aria-label={`Aumentar ${addonProduct.name} por unidad`}
                                                className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 min-w-11 rounded-lg transition-colors"
                                            >
                                                +
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onRemoveAddon(
                                                        item.id,
                                                        addon.id
                                                    )
                                                }
                                                aria-label={`Quitar ${addonProduct.name}`}
                                                className="border-danger/40 bg-danger/10 text-danger hover:bg-danger/20 min-h-11 rounded-lg border px-3 text-sm font-medium transition-colors"
                                            >
                                                Quitar
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div
                        id={`sale-item-addons-${item.id}`}
                        hidden={!isAddonsOpen}
                        className="space-y-3"
                    >
                        <ProductChecklist
                            products={availableAddons}
                            selectedProductIds={selectedAddonIds}
                            onSelectionChange={updateAddonSelection}
                            emptyMessage={
                                additionalProducts.length === 0
                                    ? "No hay productos adicionales activos."
                                    : "Ya agregaste todos los adicionales disponibles a esta configuración."
                            }
                        />

                        {item.quantity > 1 && (
                            <div className="space-y-1">
                                <label
                                    htmlFor={`sale-item-addon-units-${item.id}`}
                                    className="text-muted-foreground block text-sm font-medium"
                                >
                                    Aplicar a
                                </label>
                                <select
                                    id={`sale-item-addon-units-${item.id}`}
                                    value={selectionValue}
                                    onChange={(event) =>
                                        setUnitsToCustomize(event.target.value)
                                    }
                                    className="border-border bg-background text-foreground focus:ring-primary min-h-11 w-full rounded-lg border px-3 focus:ring-2 focus:outline-none"
                                >
                                    <option value="all">
                                        Todas las unidades ({item.quantity})
                                    </option>
                                    {Array.from(
                                        { length: item.quantity - 1 },
                                        (_, index) => index + 1
                                    ).map((quantity) => (
                                        <option key={quantity} value={quantity}>
                                            {quantity}{" "}
                                            {quantity === 1
                                                ? "unidad"
                                                : "unidades"}{" "}
                                            de {item.quantity}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={addSelectedAddons}
                            disabled={selectedAddonIds.length === 0}
                            className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {selectionValue === "all"
                                ? "Añadir a esta configuración"
                                : `Aplicar a ${affectedUnits} ${
                                      affectedUnits === 1
                                          ? "unidad"
                                          : "unidades"
                                  }`}
                        </button>
                    </div>
                </section>
            )}

            {item.addons.length > 0 && (
                <p className="text-muted-foreground text-sm">
                    Total de adicionales por unidad:{" "}
                    {currencyFormatter.format(addonsPricePerUnit)}
                </p>
            )}

            <div className="border-border bg-surface-secondary rounded-lg border p-3">
                <p className="text-muted-foreground text-sm">
                    Total en este pedido
                </p>
                <p className="text-primary mt-1 font-semibold">
                    {currencyFormatter.format(lineTotal)}
                </p>
            </div>

            <div className="space-y-1">
                <label
                    htmlFor={`sale-item-note-${item.id}`}
                    className="text-muted-foreground block text-sm font-medium"
                >
                    Nota libre (opcional)
                </label>
                <textarea
                    id={`sale-item-note-${item.id}`}
                    rows={2}
                    value={item.note}
                    onChange={(event) =>
                        onNoteChange(item.id, event.target.value)
                    }
                    placeholder="Instrucción para esta configuración"
                    className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus:ring-primary min-h-20 w-full resize-y rounded-lg border px-3 py-2 focus:ring-2 focus:outline-none"
                />
            </div>
        </li>
    );
}

export function SaleForm({ defaultDate, products }: SaleFormProps) {
    const [state, formAction, isPending] = useActionState(createSale, null);
    const [items, setItems] = useState<SaleItemDraft[]>([]);
    const [saleDate, setSaleDate] = useState(defaultDate);
    const [customerName, setCustomerName] = useState("");
    const [paymentType, setPaymentType] =
        useState<SalePaymentInput["payment_type"]>("efectivo");
    const [notes, setNotes] = useState("");
    const [isReviewing, setIsReviewing] = useState(false);
    const [selectedPrincipalIds, setSelectedPrincipalIds] = useState<number[]>(
        []
    );
    const [selectedAdditionalIds, setSelectedAdditionalIds] = useState<
        number[]
    >([]);
    const [arePrincipalProductsOpen, setArePrincipalProductsOpen] =
        useState(false);
    const [areAdditionalProductsOpen, setAreAdditionalProductsOpen] =
        useState(false);

    function getProduct(productId: number): ProductOption {
        const product = products.find(
            (candidate) => candidate.id === productId
        );

        if (!product) {
            throw new Error(
                `No se encontró el producto ${productId} en el catálogo cargado.`
            );
        }

        return product;
    }

    function addProducts(productIds: number[]) {
        const newItems = productIds.map(createSaleItemDraft);
        setItems((currentItems) => [...currentItems, ...newItems]);
    }

    function updatePrincipalSelection(productId: number, selected: boolean) {
        setSelectedPrincipalIds((currentIds) => {
            if (selected) {
                return currentIds.includes(productId)
                    ? currentIds
                    : [...currentIds, productId];
            }

            return currentIds.filter((id) => id !== productId);
        });
    }

    function addSelectedPrincipalProducts() {
        if (selectedPrincipalIds.length === 0) return;

        addProducts(selectedPrincipalIds);
        setSelectedPrincipalIds([]);
        setArePrincipalProductsOpen(false);
    }

    function updateAdditionalSelection(productId: number, selected: boolean) {
        setSelectedAdditionalIds((currentIds) => {
            if (selected) {
                return currentIds.includes(productId)
                    ? currentIds
                    : [...currentIds, productId];
            }

            return currentIds.filter((id) => id !== productId);
        });
    }

    function addSelectedAdditionalProducts() {
        if (selectedAdditionalIds.length === 0) return;

        addProducts(selectedAdditionalIds);
        setSelectedAdditionalIds([]);
        setAreAdditionalProductsOpen(false);
    }

    function removeItem(itemId: string) {
        setItems((currentItems) =>
            currentItems.filter((item) => item.id !== itemId)
        );
    }

    function updateQuantity(itemId: string, change: number) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId
                    ? {
                          ...item,
                          quantity: Math.max(1, item.quantity + change),
                      }
                    : item
            )
        );
    }

    function updateNote(itemId: string, note: string) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId ? { ...item, note } : item
            )
        );
    }

    function addAddonsToItem(
        itemId: string,
        productIds: number[],
        unitsAffected: number
    ) {
        const newAddons = productIds.map((productId) => ({
            id: crypto.randomUUID(),
            product_id: productId,
            quantity_per_unit: 1,
        }));
        const customizedItemId = crypto.randomUUID();

        setItems((currentItems) =>
            currentItems.flatMap((item) => {
                if (item.id !== itemId) return [item];

                const addons = [...item.addons, ...newAddons];
                if (unitsAffected >= item.quantity) {
                    return [{ ...item, addons }];
                }

                return [
                    {
                        ...item,
                        quantity: item.quantity - unitsAffected,
                    },
                    {
                        ...item,
                        id: customizedItemId,
                        quantity: unitsAffected,
                        addons,
                    },
                ];
            })
        );
    }

    function updateAddonQuantity(
        itemId: string,
        addonId: string,
        change: number
    ) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId
                    ? {
                          ...item,
                          addons: item.addons.map((addon) =>
                              addon.id === addonId
                                  ? {
                                        ...addon,
                                        quantity_per_unit: Math.max(
                                            1,
                                            addon.quantity_per_unit + change
                                        ),
                                    }
                                  : addon
                          ),
                      }
                    : item
            )
        );
    }

    function removeAddon(itemId: string, addonId: string) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId
                    ? {
                          ...item,
                          addons: item.addons.filter(
                              (addon) => addon.id !== addonId
                          ),
                      }
                    : item
            )
        );
    }

    const principalProducts = products.filter(
        (product) => product.product_type === "principal"
    );

    const additionalProducts = products.filter(
        (product) => product.product_type === "adicional"
    );

    const total = items.reduce((sum, item) => {
        const product = getProduct(item.product_id);
        const addonsPricePerUnit = item.addons.reduce(
            (addonSum, addon) =>
                addonSum +
                getProduct(addon.product_id).price * addon.quantity_per_unit,
            0
        );

        return sum + (product.price + addonsPricePerUnit) * item.quantity;
    }, 0);

    const formattedTotal = currencyFormatter.format(total);

    return (
        <main className="bg-background text-foreground flex min-h-screen items-start justify-center px-4 py-8">
            <div className="border-border bg-surface w-full max-w-4xl space-y-6 rounded-2xl border p-5 shadow-xl sm:p-8">
                <h1 className="text-primary mb-6 text-xl font-bold">
                    Nueva venta
                </h1>

                <form
                    action={formAction}
                    onSubmit={(event) => {
                        if (!isReviewing) {
                            event.preventDefault();
                            setIsReviewing(true);
                        }
                    }}
                    className="space-y-6"
                >
                    <input
                        type="hidden"
                        name="items"
                        value={JSON.stringify(buildSaleItems(items))}
                    />
                    <input
                        type="hidden"
                        name="payments"
                        value={JSON.stringify([
                            { payment_type: paymentType, amount: total },
                        ])}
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
                        <section className="border-border bg-surface space-y-4 rounded-xl border p-6">
                            <h2 className="text-xl font-semibold">
                                Revisar venta
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Verifica los datos y productos antes de
                                confirmar el registro.
                            </p>

                            <div className="space-y-2">
                                <p>
                                    <strong>Fecha:</strong> {saleDate}
                                </p>
                                <p>
                                    <strong>Cliente:</strong>{" "}
                                    {customerName.trim() ||
                                        "Sin nombre del cliente"}
                                </p>
                                <p>
                                    <strong>Método de pago:</strong>{" "}
                                    {paymentType === "efectivo"
                                        ? "Efectivo"
                                        : "Transferencia"}
                                </p>
                                {notes.trim() && (
                                    <p>
                                        <strong>Notas:</strong> {notes.trim()}
                                    </p>
                                )}
                            </div>

                            <div className="border-border space-y-3 border-t pt-4">
                                <h3 className="font-semibold">Productos</h3>
                                {items.map((item, index) => {
                                    const product = getProduct(item.product_id);
                                    const addonsPricePerUnit =
                                        item.addons.reduce(
                                            (sum, addon) =>
                                                sum +
                                                getProduct(addon.product_id)
                                                    .price *
                                                    addon.quantity_per_unit,
                                            0
                                        );
                                    const unitPrice =
                                        product.price + addonsPricePerUnit;
                                    const lineTotal = unitPrice * item.quantity;
                                    const productTotal =
                                        product.price * item.quantity;

                                    return (
                                        <div
                                            key={item.id}
                                            className="border-border space-y-2 rounded-lg border p-4"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="font-medium">
                                                    {index + 1}. {product.name}
                                                </h4>
                                                {items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeItem(item.id)
                                                        }
                                                        className="text-destructive text-sm hover:underline"
                                                    >
                                                        Quitar
                                                    </button>
                                                )}
                                            </div>

                                            <p className="text-muted-foreground text-sm">
                                                Cantidad: {item.quantity}{" "}
                                                {item.quantity === 1
                                                    ? "unidad"
                                                    : "unidades"}{" "}
                                                ·{" "}
                                                {currencyFormatter.format(
                                                    product.price
                                                )}{" "}
                                                c/u ·{" "}
                                                {currencyFormatter.format(
                                                    productTotal
                                                )}
                                            </p>

                                            {item.addons.length > 0 && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium">
                                                        Adicionales
                                                    </p>
                                                    <ul className="text-muted-foreground space-y-1 text-sm">
                                                        {item.addons.map(
                                                            (addon) => {
                                                                const addonProduct =
                                                                    getProduct(
                                                                        addon.product_id
                                                                    );
                                                                const addonTotal =
                                                                    addonProduct.price *
                                                                    addon.quantity_per_unit *
                                                                    item.quantity;

                                                                return (
                                                                    <li
                                                                        key={
                                                                            addon.id
                                                                        }
                                                                    >
                                                                        {
                                                                            addonProduct.name
                                                                        }
                                                                        :{" "}
                                                                        {addon.quantity_per_unit *
                                                                            item.quantity}{" "}
                                                                        en total
                                                                        ·{" "}
                                                                        {currencyFormatter.format(
                                                                            addonProduct.price
                                                                        )}{" "}
                                                                        c/u ·{" "}
                                                                        {currencyFormatter.format(
                                                                            addonTotal
                                                                        )}
                                                                    </li>
                                                                );
                                                            }
                                                        )}
                                                    </ul>
                                                </div>
                                            )}

                                            <p className="text-muted-foreground text-sm">
                                                Precio total:{" "}
                                                {currencyFormatter.format(
                                                    lineTotal
                                                )}
                                            </p>
                                            {item.note.trim() && (
                                                <p className="text-muted-foreground text-sm">
                                                    Nota: {item.note.trim()}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}

                                <div className="border-border flex items-center justify-between border-t pt-4">
                                    <span className="font-semibold">
                                        Total de la venta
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
                                    className="border-border text-foreground hover:bg-surface-secondary rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    Volver a editar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isPending
                                        ? "Registrando..."
                                        : "Confirmar venta"}
                                </button>
                            </div>
                        </section>
                    )}

                    <div hidden={isReviewing} className="space-y-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="sale_date"
                                    className="mb-1.5 block text-sm font-medium text-zinc-200"
                                >
                                    Fecha de venta
                                </label>
                                <input
                                    id="sale_date"
                                    name="sale_date"
                                    type="date"
                                    value={saleDate}
                                    onChange={(event) =>
                                        setSaleDate(event.target.value)
                                    }
                                    required
                                    disabled={isPending}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="customer_name"
                                    className="mb-1.5 block text-sm font-medium text-zinc-200"
                                >
                                    Nombre del cliente
                                </label>
                                <input
                                    id="customer_name"
                                    name="customer_name"
                                    type="text"
                                    placeholder="Diana Arango..."
                                    value={customerName}
                                    onChange={(event) =>
                                        setCustomerName(event.target.value)
                                    }
                                    disabled={isPending}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="payment_type"
                                    className="mb-1.5 block text-sm font-medium text-zinc-200"
                                >
                                    Método de pago
                                </label>
                                <select
                                    id="payment_type"
                                    value={paymentType}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        if (
                                            value === "efectivo" ||
                                            value === "transferencia"
                                        ) {
                                            setPaymentType(value);
                                        }
                                    }}
                                    disabled={isPending}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                                >
                                    <option value="efectivo">Efectivo</option>
                                    <option value="transferencia">
                                        Transferencia
                                    </option>
                                </select>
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
                                placeholder="Notas de la venta (opcional)"
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                disabled={isPending}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-amber-400 focus:outline-none"
                            />
                        </div>

                        <section className="space-y-4">
                            <h2 className="text-lg font-semibold">Productos</h2>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <section className="border-border bg-background space-y-3 rounded-xl border p-4">
                                    <h3 className="font-semibold">
                                        Principales
                                    </h3>
                                    <button
                                        type="button"
                                        aria-expanded={arePrincipalProductsOpen}
                                        aria-controls="principal-products-panel"
                                        onClick={() =>
                                            setArePrincipalProductsOpen(
                                                (isOpen) => !isOpen
                                            )
                                        }
                                        className="border-border bg-surface text-foreground hover:bg-surface-secondary focus-visible:outline-primary flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                    >
                                        <span>
                                            {selectedPrincipalIds.length === 0
                                                ? "Selecciona un principal"
                                                : "Selecciona otro"}
                                        </span>
                                        <span className="text-muted-foreground ml-auto text-sm">
                                            {selectedPrincipalIds.length}{" "}
                                            seleccionados
                                        </span>
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            className={`h-5 w-5 shrink-0 transition-transform ${
                                                arePrincipalProductsOpen
                                                    ? "rotate-180"
                                                    : ""
                                            }`}
                                        >
                                            <path
                                                d="m5 7.5 5 5 5-5"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.8"
                                            />
                                        </svg>
                                    </button>
                                    <div
                                        id="principal-products-panel"
                                        hidden={!arePrincipalProductsOpen}
                                        className="space-y-3"
                                    >
                                        <ProductChecklist
                                            products={principalProducts}
                                            selectedProductIds={
                                                selectedPrincipalIds
                                            }
                                            onSelectionChange={
                                                updatePrincipalSelection
                                            }
                                            emptyMessage="No hay productos principales activos."
                                        />
                                        <button
                                            type="button"
                                            onClick={
                                                addSelectedPrincipalProducts
                                            }
                                            disabled={
                                                selectedPrincipalIds.length ===
                                                0
                                            }
                                            className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Agregar principales seleccionados
                                        </button>
                                    </div>
                                </section>

                                <section className="border-border bg-background space-y-3 rounded-xl border p-4">
                                    <h3 className="font-semibold">
                                        Adicionales
                                    </h3>
                                    <button
                                        type="button"
                                        aria-expanded={
                                            areAdditionalProductsOpen
                                        }
                                        aria-controls="additional-products-panel"
                                        onClick={() =>
                                            setAreAdditionalProductsOpen(
                                                (isOpen) => !isOpen
                                            )
                                        }
                                        className="border-border bg-surface text-foreground hover:bg-surface-secondary focus-visible:outline-primary flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                    >
                                        <span>
                                            {selectedAdditionalIds.length === 0
                                                ? "Selecciona un adicional"
                                                : "Selecciona otro"}
                                        </span>
                                        <span className="text-muted-foreground ml-auto text-sm">
                                            {selectedAdditionalIds.length}{" "}
                                            seleccionados
                                        </span>
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            className={`h-5 w-5 shrink-0 transition-transform ${
                                                areAdditionalProductsOpen
                                                    ? "rotate-180"
                                                    : ""
                                            }`}
                                        >
                                            <path
                                                d="m5 7.5 5 5 5-5"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.8"
                                            />
                                        </svg>
                                    </button>
                                    <div
                                        id="additional-products-panel"
                                        hidden={!areAdditionalProductsOpen}
                                        className="space-y-3"
                                    >
                                        <ProductChecklist
                                            products={additionalProducts}
                                            selectedProductIds={
                                                selectedAdditionalIds
                                            }
                                            onSelectionChange={
                                                updateAdditionalSelection
                                            }
                                            emptyMessage="No hay productos adicionales activos."
                                        />
                                        <button
                                            type="button"
                                            onClick={
                                                addSelectedAdditionalProducts
                                            }
                                            disabled={
                                                selectedAdditionalIds.length ===
                                                0
                                            }
                                            className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Agregar adicionales seleccionados
                                        </button>
                                    </div>
                                </section>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg font-semibold">
                                Pedido ({items.length} configuraciones)
                            </h2>

                            {items.length === 0 ? (
                                <p className="text-muted-foreground">
                                    Selecciona un producto para agregarlo al
                                    pedido.
                                </p>
                            ) : (
                                <ul className="space-y-4">
                                    {items.map((item, index) => (
                                        <SaleItemCard
                                            key={item.id}
                                            item={item}
                                            product={getProduct(
                                                item.product_id
                                            )}
                                            additionalProducts={
                                                additionalProducts
                                            }
                                            getProduct={getProduct}
                                            itemNumber={index + 1}
                                            onRemove={removeItem}
                                            onQuantityChange={updateQuantity}
                                            onNoteChange={updateNote}
                                            onAddAddons={addAddonsToItem}
                                            onUpdateAddonQuantity={
                                                updateAddonQuantity
                                            }
                                            onRemoveAddon={removeAddon}
                                        />
                                    ))}
                                </ul>
                            )}

                            <div className="border-primary/30 bg-primary/10 rounded-lg border p-4">
                                <p className="text-muted-foreground text-sm font-medium">
                                    Total estimado
                                </p>
                                <p className="text-primary mt-1 text-2xl font-bold">
                                    {formattedTotal}
                                </p>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    El valor final se recalcula al registrar la
                                    venta.
                                </p>
                            </div>
                        </section>
                        <div className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:justify-end">
                            <Link
                                href="/sales"
                                className="inline-block rounded-lg border border-zinc-700 px-4 py-2 text-center text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                            >
                                Cancelar
                            </Link>
                            <button
                                type="submit"
                                disabled={isPending || items.length === 0}
                                className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isPending ? "Procesando" : "Revisar venta"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </main>
    );
}

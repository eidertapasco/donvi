"use server";

import { createClient } from "@/lib/supabase/server";
import { createPurchaseSchema } from "@/schemas/purchase.schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type PurchaseActionState = {
    error?: string;
    success?: boolean;
} | null;

export async function createPurchase(
    prevState: PurchaseActionState,
    formData: FormData
): Promise<PurchaseActionState> {
    let items: unknown;

    try {
        items = JSON.parse(String(formData.get("items") ?? ""));
    } catch {
        return {
            error: "Los productos de la compra tienen un formato inválido.",
        };
    }

    const validatedFields = createPurchaseSchema.safeParse({
        purchase_date: formData.get("purchase_date"),
        invoice_code: formData.get("invoice_code") || undefined,
        notes: formData.get("notes") || undefined,
        items,
    });

    if (!validatedFields.success) {
        return {
            error:
                validatedFields.error.issues[0]?.message ??
                "Hay datos inválidos.",
        };
    }

    const supabaseClient = await createClient();
    const purchaseItems = validatedFields.data.items;

    // Consultar los insumos seleccionados.
    const supplyIds = [...new Set(purchaseItems.map((item) => item.supply_id))];

    const { data: supplies, error: suppliesError } = await supabaseClient
        .from("supplies")
        .select("id, reference_unit_id")
        .in("id", supplyIds);

    if (suppliesError || !supplies) {
        return { error: "No se pudieron verificar los insumos seleccionados." };
    }

    // Consultar las unidades elegidas y las unidades de referencia.
    const unitIds = [
        ...new Set([
            ...purchaseItems.map((item) => item.unit_id),
            ...supplies.map((supply) => supply.reference_unit_id),
        ]),
    ];

    const { data: units, error: unitsError } = await supabaseClient
        .from("units")
        .select("id, dimension")
        .in("id", unitIds);

    if (unitsError || !units) {
        return {
            error: "No se pudieron verificar las unidades seleccionadas.",
        };
    }

    // Comprobar que cada unidad sea compatible con su insumo.
    for (const item of purchaseItems) {
        const supply = supplies.find((entry) => entry.id === item.supply_id);

        const selectedUnit = units.find((unit) => unit.id === item.unit_id);

        const referenceUnit = supply
            ? units.find((unit) => unit.id === supply.reference_unit_id)
            : undefined;

        if (!supply || !selectedUnit || !referenceUnit) {
            return { error: "Uno de los insumos o unidades no existe." };
        }

        if (referenceUnit.dimension === "empaque") {
            if (item.unit_id !== supply.reference_unit_id) {
                return {
                    error: "Los empaques solo pueden utilizar su unidad de referencia.",
                };
            }
        } else if (selectedUnit.dimension !== referenceUnit.dimension) {
            return {
                error: "Una de las unidades seleccionadas no corresponde al insumo.",
            };
        }
    }

    // Registrar la factura mediante la función transaccional de PostgreSQL.
    const { error: purchaseError } = await supabaseClient.rpc(
        "create_purchase",
        {
            p_purchase_date: validatedFields.data.purchase_date,
            p_invoice_code: validatedFields.data.invoice_code ?? "",
            p_notes: validatedFields.data.notes ?? "",
            p_items: purchaseItems,
        }
    );

    if (purchaseError) {
        return {
            error: "No se pudo guardar la compra. Verifica los datos e intenta de nuevo.",
        };
    }

    revalidatePath("/purchases");
    redirect("/purchases");
}

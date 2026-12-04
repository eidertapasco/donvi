import { z } from "zod";

export const purchaseItemSchema = z.object({
    supply_id: z.coerce.number().int().positive("Selecciona un insumo válido"),

    unit_id: z.coerce.number().int().positive("Selecciona una unidad válida"),

    quantity: z.coerce
        .number({ error: "Ingresa una cantidad válida" })
        .positive("La cantidad debe ser mayor que 0"),

    total_price: z.coerce
        .number({ error: "Ingresa un precio válido" })
        .positive("El precio debe ser mayor que 0"),

    actual_yield: z
        .union([
            z.literal(""),
            z.null(),
            z.undefined(),
            z.coerce.number().positive("El rendimiento debe ser mayor que 0"),
        ])
        .transform((value) => {
            if (value === "" || value === null || value === undefined) {
                return null;
            }

            return Number(value);
        }),
});

export const createPurchaseSchema = z.object({
    purchase_date: z.iso.date({
        error: "Selecciona una fecha de compra válida",
    }),

    invoice_code: z.string().trim().optional(),

    notes: z.string().trim().optional(),

    items: z
        .array(purchaseItemSchema)
        .min(1, "La compra debe tener al menos un producto"),
});

export type PurchaseItemInput = z.infer<typeof purchaseItemSchema>;

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;

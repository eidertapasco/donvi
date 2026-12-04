import { z } from "zod";

export const supplyRowSchema = z.object({
    id: z.number(),
    name: z.string(),
    usage_unit: z.string(),
    portions_per_unit: z.number(),
    categories: z.object({ name: z.string() }),
    units: z.object({ code: z.string() }),
});

export const createSupplySchema = z.object({
    name: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "El nombre del insumo es obligatorio"),
    usage_unit: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "La unidad de uso es obligatoria"),
    portions_per_unit: z.coerce
        .number({ error: "Ingresa un número válido" })
        .positive("El rendimiento debe ser mayor a 0"),
    category_id: z.coerce
        .number()
        .int()
        .positive("Selecciona una categoría válida"),
    reference_unit_id: z.coerce
        .number()
        .int()
        .positive("Selecciona una unidad de compra válida"),
});

export const supplyPurchaseOptionSchema = z.object({
    id: z.number(),
    name: z.string(),
    reference_unit_id: z.number(),
    units: z.object({ dimension: z.string() }),
});

export const supplyListSchema = z.array(supplyRowSchema);
export const supplyPurchaseListSchema = z.array(supplyPurchaseOptionSchema);

export type SupplyRow = z.infer<typeof supplyRowSchema>;
export type CreateSupplyInput = z.infer<typeof createSupplySchema>;
export type SupplyPurchaseOption = z.infer<typeof supplyPurchaseOptionSchema>;

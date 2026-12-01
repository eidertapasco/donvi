import { z } from "zod";

export const supplyRowSchema = z.object({
    id: z.number(),
    name: z.string(),
    usage_unit: z.string(),
    portions_per_unit: z.number(),
    categories: z.object({ name: z.string() }),
    units: z.object({ code: z.string() }),
});

export const supplyListSchema = z.array(supplyRowSchema);
export type SupplyRow = z.infer<typeof supplyRowSchema>;

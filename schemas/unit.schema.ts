import { z } from "zod";

export const unitOptionSchema = z.object({
    id: z.number(),
    code: z.string(),
    name: z.string(),
});

export const unitOptionListSchema = z.array(unitOptionSchema);
export type UnitOption = z.infer<typeof unitOptionSchema>;

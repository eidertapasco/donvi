import { z } from "zod";

export const categoryOptionSchema = z.object({
    id: z.number(),
    name: z.string(),
});

export const categoryOptionListSchema = z.array(categoryOptionSchema);
export type CategoryOption = z.infer<typeof categoryOptionSchema>;

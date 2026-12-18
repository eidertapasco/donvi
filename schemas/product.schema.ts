import { z } from "zod";

export const productOptionSchema = z.object({
    id: z.number(),
    name: z.string(),
    price: z.number(),
    product_type: z.enum(["principal", "adicional"]),
});

export const productOptionListSchema = z.array(productOptionSchema);

export type ProductOption = z.infer<typeof productOptionSchema>;

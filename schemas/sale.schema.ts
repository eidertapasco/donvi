import { z } from "zod";

export const saleItemSchema = z.object({
    product_id: z.coerce
        .number({ error: "Selecciona un producto válido" })
        .int({ error: "Selecciona un producto válido" })
        .positive("Selecciona un producto válido"),

    quantity: z.coerce
        .number({ error: "Ingresa una cantidad válida" })
        .int({ error: "La cantidad debe ser un número entero" })
        .positive("La cantidad debe ser mayor que 0"),

    note: z
        .string({ error: "La nota debe ser texto" })
        .trim()
        .optional(),
}, {
    error: "Los datos del producto no tienen un formato válido",
});

export const salePaymentSchema = z.object({
    payment_type: z.enum(["efectivo", "transferencia"], {
        error: "Selecciona efectivo o transferencia",
    }),

    amount: z.coerce
        .number({ error: "Ingresa el monto del pago en pesos" })
        .int({ error: "El monto debe ser un número entero de pesos" })
        .positive("El monto debe ser mayor a cero"),
}, {
    error: "Los datos del pago no tienen un formato válido",
});

export const createSaleSchema = z.object({
    sale_date: z.iso.date({
        error: "Selecciona una fecha de venta válida",
    }),

    customer_name: z
        .string({ error: "El nombre del cliente debe ser texto" })
        .trim()
        .optional()
        .transform((v) => v || null),

    notes: z
        .string({ error: "Las notas deben ser texto" })
        .trim()
        .optional()
        .transform((v) => v || null),

    items: z
        .array(saleItemSchema, {
            error: "Los productos de la venta deben enviarse en una lista",
        })
        .min(1, "La venta debe contener al menos un producto"),

    payments: z
        .array(salePaymentSchema, {
            error: "Los pagos de la venta deben enviarse en una lista",
        })
        .min(1, "Agrega al menos un pago para registrar la venta"),
}, {
    error: "Los datos de la venta tienen un formato inválido",
});

export type SaleItemInput = z.infer<typeof saleItemSchema>;
export type SalePaymentInput = z.infer<typeof salePaymentSchema>;
export type CreateSaleInput = z.infer<typeof createSaleSchema>;

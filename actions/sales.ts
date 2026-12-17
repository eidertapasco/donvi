"use server";

import { createClient } from "@/lib/supabase/server";
import { createSaleSchema } from "@/schemas/sale.schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type SaleActionState = {
    error?: string;
    fieldErrors?: Record<string, string[]>;
    success?: boolean;
} | null;

export async function createSale(
    prevState: SaleActionState,
    formData: FormData
): Promise<SaleActionState> {
    let items: unknown;
    let payments: unknown;

    try {
        items = JSON.parse(String(formData.get("items") ?? ""));
    } catch {
        return {
            error: "No se pudieron leer los productos de la venta.",
            fieldErrors: {
                items: ["Revisa los productos e inténtalo de nuevo."],
            },
        };
    }

    try {
        payments = JSON.parse(String(formData.get("payments") ?? ""));
    } catch {
        return {
            error: "No se pudieron leer los pagos de la venta.",
            fieldErrors: {
                payments: ["Revisa los pagos e inténtalo de nuevo."],
            },
        };
    }

    const validatedFields = createSaleSchema.safeParse({
        sale_date: formData.get("sale_date"),
        customer_name: formData.get("customer_name") ?? undefined,
        notes: formData.get("notes") ?? undefined,
        items,
        payments,
    });

    if (!validatedFields.success) {
        const fieldErrors = validatedFields.error.issues.reduce<
            Record<string, string[]>
        >((errors, issue) => {
            const field = issue.path.map(String).join(".") || "form";
            (errors[field] ??= []).push(issue.message);
            return errors;
        }, {});

        return {
            error: "Revisa los campos señalados antes de guardar la venta.",
            fieldErrors,
        };
    }

    const saleItems = validatedFields.data.items.map(
        ({ product_id, quantity, note }) => ({
            product_id,
            quantity,
            note: note ?? null,
        })
    );
    const salePayments = validatedFields.data.payments.map(
        ({ payment_type, amount }) => ({ payment_type, amount })
    );
    const supabaseClient = await createClient();

    try {
        const { error: saleError } = await supabaseClient.rpc("create_sale", {
            p_sale_date: validatedFields.data.sale_date,
            p_customer_name: validatedFields.data.customer_name ?? "",
            p_notes: validatedFields.data.notes ?? "",
            p_items: saleItems,
            p_payments: salePayments,
        });

        if (saleError) {
            console.error("Error al registrar la venta con create_sale:", saleError);
            return {
                error: "No se pudo guardar la venta. Verifica los datos e inténtalo de nuevo.",
            };
        }
    } catch (error) {
        console.error("Error inesperado al llamar create_sale:", error);
        return {
            error: "No se pudo guardar la venta. Inténtalo de nuevo más tarde.",
        };
    }

    revalidatePath("/sales");
    redirect("/sales");
}

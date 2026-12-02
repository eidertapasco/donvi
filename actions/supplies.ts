"use server";

import { createClient } from "@/lib/supabase/server";
import { createSupplySchema } from "@/schemas/supply.schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ActionState = {
    error?: string;
    success?: boolean;
} | null;

export async function createSupply(
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const validatedFields = createSupplySchema.safeParse({
        name: formData.get("name"),
        usage_unit: formData.get("usage_unit"),
        portions_per_unit: formData.get("portions_per_unit"),
        category_id: formData.get("category_id"),
        reference_unit_id: formData.get("reference_unit_id"),
    });

    if (!validatedFields.success) {
        return {
            error:
                validatedFields.error.issues[0]?.message ??
                "Hay datos inválidos",
        };
    }

    const supabaseClient = await createClient();
    const { error } = await supabaseClient
        .from("supplies")
        .insert(validatedFields.data);

    if (error) {
        if (error.code === "23505") {
            return { error: "Ya existe un insumo con ese nombre." };
        }
        return { error: "No se pudo guardar el insumo. Intenta de nuevo." };
    }

    revalidatePath("/supplies");
    redirect("/supplies");
}

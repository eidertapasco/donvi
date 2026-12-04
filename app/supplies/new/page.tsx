import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { categoryOptionListSchema } from "@/schemas/category.schema";
import { unitOptionListSchema } from "@/schemas/unit.schema";
import SupplyFormPage from "./SupplyForm";

export default function NewSupplyPage() {
    return (
        <Suspense fallback={<p>Cargando formulario...</p>}>
            <NewSupplyContent />
        </Suspense>
    );
}

async function NewSupplyContent() {
    await connection();

    const supabaseClient = await createClient();

    const [categoriesRes, unitsRes] = await Promise.all([
        supabaseClient.from("categories").select("id, name").order("name"),
        supabaseClient
            .from("units")
            .select("id, code, name, dimension")
            .order("sort_order"),
    ]);

    if (categoriesRes.error || unitsRes.error) {
        return (
            <div>
                <h1>Error</h1>
                <pre>
                    {categoriesRes.error?.message ?? unitsRes.error?.message}
                </pre>
            </div>
        );
    }

    const validateCategories = categoryOptionListSchema.safeParse(
        categoriesRes.data
    );
    const validateUnits = unitOptionListSchema.safeParse(unitsRes.data);

    if (!validateCategories.success || !validateUnits.success) {
        return (
            <div>
                <h1>Error</h1>
                <p>Los datos recibidos no tienen el formato esperado.</p>
            </div>
        );
    }

    return (
        <SupplyFormPage
            categories={validateCategories.data}
            units={validateUnits.data}
        />
    );
}

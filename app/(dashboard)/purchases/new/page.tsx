import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { PurchaseForm } from "./PurchasesForm";
import { supplyPurchaseListSchema } from "@/schemas/supply.schema";
import { unitOptionListSchema } from "@/schemas/unit.schema";

export default function NewPurchasePage() {
    return (
        <Suspense fallback={<p>Cargando formulario...</p>}>
            <NewPurchaseContent />
        </Suspense>
    );
}

async function NewPurchaseContent() {
    await connection();

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Bogota",
    }).format(new Date());

    const supabaseClient = await createClient();

    const [suppliesRes, unitsRes] = await Promise.all([
        supabaseClient
            .from("supplies")
            .select("id, name, reference_unit_id, units(dimension)")
            .order("name"),
        supabaseClient
            .from("units")
            .select("id, code, name, dimension")
            .order("sort_order"),
    ]);

    if (suppliesRes.error || unitsRes.error) {
        return (
            <div>
                <h1>Error</h1>
                <pre>
                    {suppliesRes.error?.message ?? unitsRes.error?.message}
                </pre>
            </div>
        );
    }

    const validateSupplies = supplyPurchaseListSchema.safeParse(
        suppliesRes.data
    );
    const validateUnits = unitOptionListSchema.safeParse(unitsRes.data);

    if (!validateSupplies.success || !validateUnits.success) {
        return (
            <div>
                <h1>Error</h1>
                <p>Los datos recibidos no tienen el formato esperado.</p>
            </div>
        );
    }
    return (
        <PurchaseForm
            defaultDate={today}
            supplies={validateSupplies.data}
            units={validateUnits.data}
        />
    );
}

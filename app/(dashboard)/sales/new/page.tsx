import { createClient } from "@/lib/supabase/server";
import { productOptionListSchema } from "@/schemas/product.schema";
import { Suspense } from "react";
import { connection } from "next/server";
import { SaleForm } from "./SalesForm";

export default function NewSalePage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-start justify-center bg-background px-4 py-8 text-foreground">
                    <div className="w-full max-w-4xl rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-8">
                        <p className="text-muted-foreground">
                            Cargando productos...
                        </p>
                    </div>
                </main>
            }
        >
            <NewSaleContent />
        </Suspense>
    );
}

async function NewSaleContent() {
    await connection();

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Bogota",
    }).format(new Date());

    const supabaseClient = await createClient();

    const { data: products, error } = await supabaseClient
        .from("products")
        .select("id, name, price, product_type")
        .eq("is_active", true)
        .order("name");

    if (error) {
        console.error("Error al cargar productos para una venta:", error);
        return (
            <main className="flex min-h-screen items-start justify-center bg-background px-4 py-8 text-foreground">
                <div className="w-full max-w-4xl rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-8">
                    <h1 className="mb-3 text-xl font-bold text-danger">
                        Error al cargar productos
                    </h1>
                    <pre className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {error.message}
                    </pre>
                </div>
            </main>
        );
    }

    const validateProducts = productOptionListSchema.safeParse(products);

    if (!validateProducts.success) {
        console.error(
            "Los productos recibidos no tienen el formato esperado:",
            validateProducts.error
        );
        return (
            <main className="flex min-h-screen items-start justify-center bg-background px-4 py-8 text-foreground">
                <div className="w-full max-w-4xl rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-8">
                    <h1 className="mb-3 text-xl font-bold text-danger">
                        Error en el catálogo
                    </h1>
                    <p role="alert" className="text-muted-foreground">
                        Los productos recibidos tienen un formato inesperado.
                    </p>
                </div>
            </main>
        );
    }

    return <SaleForm defaultDate={today} products={validateProducts.data} />;
}

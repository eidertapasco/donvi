import { saleItemSchema, type SaleItemInput } from "../../schemas/sale.schema";

export type SaleAddonDraft = {
    id: string;
    product_id: number;
    quantity_per_unit: number;
};

export type SaleItemDraft = {
    id: string;
    product_id: number;
    quantity: number;
    note: string;
    addons: SaleAddonDraft[];
};

type SaleItemData = {
    product_id: number;
    quantity: number;
    note?: string;
};

function validateSaleItem(item: SaleItemData): SaleItemInput {
    const result = saleItemSchema.safeParse(item);

    if (!result.success) {
        throw result.error;
    }

    return result.data;
}

export function buildSaleItems(drafts: SaleItemDraft[]): SaleItemInput[] {
    return drafts.flatMap((draft) => {
        const note = draft.note.trim();
        const principalItem = validateSaleItem({
            product_id: draft.product_id,
            quantity: draft.quantity,
            ...(note ? { note } : {}),
        });
        const addonItems = draft.addons.map((addon) =>
            validateSaleItem({
                product_id: addon.product_id,
                quantity: draft.quantity * addon.quantity_per_unit,
            })
        );

        return [principalItem, ...addonItems];
    });
}

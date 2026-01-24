import { getCustomers } from "@/actions/customers";
import { getProducts } from "@/actions/products";
import { BillingForm } from "@/components/billing/BillingForm";

export const dynamic = "force-dynamic";

import { verifyPermission } from "@/lib/auth-helpers";
import Forbidden from "@/components/Forbidden";

export default async function BillingPage() {
    const canView = await verifyPermission("billing", "view");
    if (!canView) return <Forbidden />;

    const customers = await getCustomers();
    const products = await getProducts();

    return (
        <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-6">Billing</h2>
            <BillingForm customers={customers} products={products} />
        </div>
    );
}

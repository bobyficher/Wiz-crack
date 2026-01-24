import { getCustomers } from "@/actions/customers";
import { CustomerDialog } from "@/components/customers/CustomerDialog";
import { CustomerList } from "@/components/customers/CustomerList";

import { SearchInput } from "@/components/ui/SearchInput";

export const dynamic = "force-dynamic";

import { verifyPermission } from "@/lib/auth-helpers";
import Forbidden from "@/components/Forbidden";

export default async function CustomersPage({
    searchParams,
}: {
    searchParams: Promise<{
        query?: string;
    }>;
}) {
    const canView = await verifyPermission("customers", "view");
    if (!canView) return <Forbidden />;

    const { query } = await searchParams;
    const customers = await getCustomers(query);

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
                <CustomerDialog />
            </div>
            <div className="flex items-center justify-between">
                <SearchInput placeholder="Search customers..." />
            </div>
            <CustomerList customers={customers} />
        </div>
    );
}

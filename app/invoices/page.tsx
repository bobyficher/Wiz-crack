import { getInvoices } from "@/actions/invoices";
import { InvoiceList } from "@/components/invoices/InvoiceList";
import { InvoiceSort } from "@/components/invoices/InvoiceSort";

import { SearchInput } from "@/components/ui/SearchInput";

export const dynamic = "force-dynamic";

export default async function InvoicesPage({
    searchParams,
}: {
    searchParams: Promise<{
        query?: string;
        sort?: string;
    }>;
}) {
    const { query, sort } = await searchParams;
    const invoices = await getInvoices(query, sort);

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Invoice History</h2>
            </div>
            <div className="flex items-center justify-between gap-4">
                <SearchInput placeholder="Search invoices..." />
                <InvoiceSort />
            </div>
            <InvoiceList invoices={invoices} />
        </div>
    );
}

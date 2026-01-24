import { getCategories } from "@/actions/categories";
import { CategoryDialog } from "@/components/categories/CategoryDialog";
import { CategoryList } from "@/components/categories/CategoryList";

import { SearchInput } from "@/components/ui/SearchInput";

export const dynamic = "force-dynamic";

import { verifyPermission } from "@/lib/auth-helpers";
import Forbidden from "@/components/Forbidden";

export default async function CategoriesPage({
    searchParams,
}: {
    searchParams: Promise<{
        query?: string;
    }>;
}) {
    const canView = await verifyPermission("categories", "view");
    if (!canView) return <Forbidden />;

    const { query } = await searchParams;
    const categories = await getCategories(query);

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
                <CategoryDialog />
            </div>
            <div className="flex items-center justify-between">
                <SearchInput placeholder="Search categories..." />
            </div>
            <CategoryList categories={categories} />
        </div>
    );
}

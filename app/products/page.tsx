import { getProducts } from "@/actions/products";
import { getCategories } from "@/actions/categories";
import { getBrands } from "@/actions/brands";
import { ProductDialog } from "@/components/products/ProductDialog";
import { ProductList } from "@/components/products/ProductList";

import { SearchInput } from "@/components/ui/SearchInput";

export const dynamic = "force-dynamic";

import { verifyPermission } from "@/lib/auth-helpers";
import Forbidden from "@/components/Forbidden";

export default async function ProductsPage({
    searchParams,
}: {
    searchParams: Promise<{
        query?: string;
    }>;
}) {
    const canView = await verifyPermission("products", "view");
    if (!canView) return <Forbidden />;

    const query = (await searchParams).query;
    const products = await getProducts(query);
    const categories = await getCategories();
    const brandsData = await getBrands();
    const brands = brandsData.map((brand) => ({
        id: brand.id,
        name: brand.name,
    }));

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Products</h2>
                <div className="flex items-center space-x-2">
                    <ProductDialog categories={categories} brands={brands} />
                </div>
            </div>
            <div className="space-y-4">
                <SearchInput placeholder="Search products..." />
                <ProductList
                    products={products}
                    categories={categories}
                    brands={brands}
                />
            </div>
        </div>
    );
}

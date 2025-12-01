import { getBrands } from "@/actions/brands";
import { BrandDialog } from "@/components/brands/BrandDialog";
import { BrandList } from "@/components/brands/BrandList";

export default async function BrandsPage({
    searchParams,
}: {
    searchParams: Promise<{ query?: string }>;
}) {
    const query = (await searchParams).query;
    const brandsData = await getBrands(query);
    const brands = brandsData.map((brand) => ({
        id: brand.id,
        name: brand.name,
        description: brand.description,
    }));

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Brands</h2>
                <div className="flex items-center space-x-2">
                    <BrandDialog />
                </div>
            </div>
            <div className="space-y-4">
                <BrandList brands={brands} />
            </div>
        </div>
    );
}

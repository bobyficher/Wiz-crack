"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { createInvoice } from "@/actions/billing";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { CustomerCombobox } from "./CustomerCombobox";
import { ProductCombobox } from "./ProductCombobox";
import { useToast } from "@/hooks/use-toast";

interface Customer {
    id: number;
    name: string;
    phone: string | null;
}

interface Product {
    id: number;
    name: string;
    price: string;
    stock: number;
    productCode: string | null;
}

interface InvoiceItem {
    productId: number;
    quantity: number;
    priceAtSale: number;
}

import { usePermissions } from "@/lib/use-permissions";

export function BillingForm({
    customers,
    products,
}: {
    customers: Customer[];
    products: Product[];
}) {
    const router = useRouter();
    const [selectedCustomer, setSelectedCustomer] = useState<string>("");
    const [items, setItems] = useState<InvoiceItem[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<string>("");
    const [quantity, setQuantity] = useState<number>(1);
    const { hasPermission, loading } = usePermissions();
    const canCreateInvoice = hasPermission("invoices", "add");

    const handleAddItem = () => {
        if (!selectedProduct || quantity <= 0 || isNaN(quantity)) return;
        // ... rest of the function


        const product = products.find((p) => p.id.toString() === selectedProduct);
        if (!product) return;

        if (quantity > product.stock) {
            alert(`Insufficient stock. Only ${product.stock} items available.`);
            return;
        }

        const existingItemIndex = items.findIndex(
            (item) => item.productId === parseInt(selectedProduct)
        );

        if (existingItemIndex > -1) {
            const newQuantity = items[existingItemIndex].quantity + quantity;
            if (newQuantity > product.stock) {
                alert(`Insufficient stock. You already have ${items[existingItemIndex].quantity} in cart. Only ${product.stock} items available in total.`);
                return;
            }
            const newItems = [...items];
            newItems[existingItemIndex].quantity = newQuantity;
            setItems(newItems);
        } else {
            setItems([
                ...items,
                {
                    productId: parseInt(selectedProduct),
                    quantity: quantity,
                    priceAtSale: parseFloat(product.price),
                },
            ]);
        }

        setSelectedProduct("");
        setQuantity(1);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + item.priceAtSale * item.quantity, 0);
    };

    const { toast } = useToast();

    const handleSubmit = async () => {
        if (!selectedCustomer || items.length === 0) return;

        try {
            const result = await createInvoice(parseInt(selectedCustomer), items);

            if (result && 'whatsappSent' in result) {
                if (result.whatsappSent) {
                    toast({
                        title: "Invoice Created & Sent",
                        description: "Invoice was successfully sent to customer via WhatsApp.",
                    });
                } else {
                    toast({
                        title: "Invoice Created",
                        description: "Invoice created but failed to send via WhatsApp. Check console for details.",
                        variant: "warning",
                    });
                }
            } else {
                // Fallback for types or if result is void (shouldn't happen with updated action)
                toast({
                    title: "Invoice Created",
                    description: "Invoice was successfully created.",
                });
            }

            router.push("/invoices");
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to create invoice.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Customer Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-2">
                        <Label htmlFor="customer">Select Customer</Label>
                        <CustomerCombobox
                            customers={customers}
                            selectedId={selectedCustomer}
                            onSelect={setSelectedCustomer}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Add Items</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid grid-cols-12 gap-4 items-end">
                        <div className="col-span-6 relative">
                            <Label htmlFor="product">Product</Label>
                            <ProductCombobox
                                products={products}
                                selectedId={selectedProduct}
                                onSelect={setSelectedProduct}
                            />
                            {selectedProduct && (
                                <p className="text-xs text-muted-foreground absolute -bottom-5 left-0">
                                    Available Stock:{" "}
                                    {products.find((p) => p.id.toString() === selectedProduct)?.stock || 0}
                                </p>
                            )}
                        </div>
                        <div className="col-span-3">
                            <Label htmlFor="quantity">Quantity</Label>
                            <Input
                                type="number"
                                min="1"
                                max={
                                    selectedProduct
                                        ? products.find((p) => p.id.toString() === selectedProduct)?.stock
                                        : undefined
                                }
                                className={
                                    selectedProduct &&
                                        quantity >
                                        (products.find((p) => p.id.toString() === selectedProduct)?.stock || 0)
                                        ? "border-red-500 focus-visible:ring-red-500"
                                        : ""
                                }
                                value={isNaN(quantity) ? "" : quantity}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setQuantity(isNaN(val) ? NaN : val);
                                }}
                            />
                        </div>
                        <div className="col-span-3">
                            <Button
                                onClick={handleAddItem}
                                className="w-full"
                                disabled={
                                    !canCreateInvoice ||
                                    !selectedProduct ||
                                    quantity <= 0 ||
                                    (selectedProduct
                                        ? quantity >
                                        (products.find((p) => p.id.toString() === selectedProduct)?.stock || 0)
                                        : true)
                                }
                            >
                                <Plus className="mr-2 h-4 w-4" /> Add
                            </Button>
                        </div>
                    </div>

                    <div className="border rounded-md mt-4">
                        {/* ... table header ... */}
                        <div className="grid grid-cols-12 gap-4 p-4 font-medium border-b bg-muted/50">
                            <div className="col-span-6">Product</div>
                            <div className="col-span-2 text-right">Price</div>
                            <div className="col-span-2 text-right">Qty</div>
                            <div className="col-span-2 text-right">Total</div>
                        </div>
                        {items.length === 0 && (
                            <div className="p-4 text-center text-muted-foreground">
                                No items added.
                            </div>
                        )}
                        {items.map((item, index) => {
                            const product = products.find((p) => p.id === item.productId);
                            return (
                                <div
                                    key={index}
                                    className="grid grid-cols-12 gap-4 p-4 items-center border-b last:border-0"
                                >
                                    <div className="col-span-6">{product?.name}</div>
                                    <div className="col-span-2 text-right">
                                        ₹{item.priceAtSale.toFixed(2)}
                                    </div>
                                    <div className="col-span-2 text-right">{item.quantity}</div>
                                    <div className="col-span-2 flex justify-between items-center pl-4">
                                        <span>
                                            ₹{(item.priceAtSale * item.quantity).toFixed(2)}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-500"
                                            onClick={() => handleRemoveItem(index)}
                                            disabled={!canCreateInvoice}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center border-t p-6 bg-muted/50">
                    <div className="text-lg font-bold">
                        Total: ₹{calculateTotal().toFixed(2)}
                    </div>
                    <Button
                        size="lg"
                        onClick={handleSubmit}
                        disabled={!canCreateInvoice || !selectedCustomer || items.length === 0}
                    >
                        Generate Invoice
                    </Button>
                </CardFooter>
            </Card>
        </div >
    );
}

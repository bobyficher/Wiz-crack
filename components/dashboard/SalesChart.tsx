"use client";

import { useState, useEffect } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSalesData } from "@/actions/dashboard";
import { Loader2 } from "lucide-react";

const ranges = [
    { label: "Today", value: "today" },
    { label: "Last Week", value: "last-week" },
    { label: "Last Month", value: "last-month" },
    { label: "Last 90 Days", value: "last-90-days" },
    { label: "Last Year", value: "last-year" },
    { label: "Last 5 Years", value: "last-5-years" },
    { label: "All", value: "all" },
];

export function SalesChart() {
    const [range, setRange] = useState("today");
    const [data, setData] = useState<{ date: string; amount: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const salesData = await getSalesData(range);
                setData(salesData);
            } catch (error) {
                console.error("Failed to fetch sales data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [range]);

    return (
        <Card className="col-span-4">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-normal">Sales Overview</CardTitle>
                <div className="flex items-center space-x-2">
                    {ranges.map((r) => (
                        <Button
                            key={r.value}
                            variant={range === r.value ? "default" : "outline"}
                            size="sm"
                            onClick={() => setRange(r.value)}
                            className="h-8 text-xs"
                        >
                            {r.label}
                        </Button>
                    ))}
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full mt-4">
                    {loading ? (
                        <div className="h-full w-full flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : data.length === 0 ? (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                            No data available for this period.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={data}
                                margin={{
                                    top: 10,
                                    right: 30,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) => `₹${value}`}
                                />
                                <Tooltip
                                    formatter={(value: number) => [`₹${value.toFixed(2)}`, "Revenue"]}
                                    labelStyle={{ color: "black" }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#8884d8"
                                    fillOpacity={1}
                                    fill="url(#colorAmount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

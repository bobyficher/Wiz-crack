"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, RefreshCcw } from "lucide-react";
import { signOut } from "next-auth/react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error);
    }, [error]);

    const isSessionError = error.message.includes("Shop ID not found");

    return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader>
                    <CardTitle className="text-center text-xl text-red-600">
                        {isSessionError ? "Session Expired" : "Something went wrong!"}
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground mb-4">
                        {isSessionError
                            ? "Your session data is outdated. Please log out and log back in to refresh your account settings."
                            : error.message || "An unexpected error occurred."}
                    </p>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                    {isSessionError ? (
                        <Button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="w-full"
                            variant="destructive"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out & Refresh
                        </Button>
                    ) : (
                        <div className="flex w-full gap-2">
                            <Button onClick={() => window.location.reload()} variant="outline" className="flex-1">
                                <RefreshCcw className="mr-2 h-4 w-4" />
                                Reload
                            </Button>
                            <Button onClick={() => reset()} className="flex-1">
                                Try Again
                            </Button>
                        </div>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}

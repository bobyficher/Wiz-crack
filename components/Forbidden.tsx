import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

export default function Forbidden() {
    return (
        <div className="h-full flex flex-col items-center justify-center space-y-4">
            <ShieldAlert className="h-24 w-24 text-red-500" />
            <h1 className="text-4xl font-bold text-gray-900">403 - Access Forbidden</h1>
            <p className="text-xl text-gray-600 text-center max-w-md">
                You do not have permission to access this page. Please contact your administrator if you believe this is an error.
            </p>
            <Link href="/">
                <Button size="lg">Return to Dashboard</Button>
            </Link>
        </div>
    );
}

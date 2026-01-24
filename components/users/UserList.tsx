"use client";

import { deleteUser } from "@/actions/users";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserDialog } from "./UserDialog";
import { Trash2 } from "lucide-react";

interface User {
    id: number;
    email: string;
    name: string;
    role: string;
    createdAt: Date | null;
}

export function UserList({ users }: { users: User[] }) {
    async function handleDelete(id: number) {
        if (confirm("Are you sure you want to delete this user?")) {
            await deleteUser(id);
            window.location.reload();
        }
    }

    return (
        <div className="rounded-md border overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                <span className={user.role === "super_user" ? "font-bold text-blue-600" : ""}>
                                    {user.role === "super_user" ? "Super User" : "User"}
                                </span>
                            </TableCell>
                            <TableCell className="text-right">
                                {user.role !== "super_user" && (
                                    <div className="flex justify-end gap-2">
                                        <UserDialog user={user} />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDelete(user.id)}
                                        >
                                            <Trash2 className="h-4 w-4 text-red-600" />
                                        </Button>
                                    </div>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

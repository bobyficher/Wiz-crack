"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";

interface PermissionMap {
    [resource: string]: {
        canView: boolean;
        canAdd: boolean;
        canEdit: boolean;
        canDelete: boolean;
    };
}

export function usePermissions() {
    const { data: session } = useSession();
    const [permissions, setPermissions] = useState<PermissionMap>({});
    const [loading, setLoading] = useState(true);

    const user = session?.user as any;
    const isSuperUser = user?.role === "super_user";

    useEffect(() => {
        async function fetchPermissions() {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            // Super users have all permissions
            if (isSuperUser) {
                const superPerms: PermissionMap = {};
                ["products", "categories", "customers", "invoices", "billing", "dashboard"].forEach((resource) => {
                    superPerms[resource] = { canView: true, canAdd: true, canEdit: true, canDelete: true };
                });
                setPermissions(superPerms);
                setLoading(false);
                return;
            }

            try {
                console.log("userId", user.id);
                const response = await fetch(`/api/permissions/${user.id}`);
                if (response.ok) {
                    const perms = await response.json();
                    const permMap: PermissionMap = {};
                    perms.forEach((p: any) => {
                        permMap[p.resource] = {
                            canView: p.canView,
                            canAdd: p.canAdd,
                            canEdit: p.canEdit,
                            canDelete: p.canDelete,
                        };
                    });
                    console.log("permissions", permMap);
                    setPermissions(permMap);
                }
            } catch (error) {
                console.error("Failed to fetch permissions:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchPermissions();
    }, [user?.id, isSuperUser]);

    const hasPermission = (resource: string, action: "view" | "add" | "edit" | "delete") => {
        if (isSuperUser) return true;
        const perm = permissions[resource];
        if (!perm) return false;
        console.log("hasPermission", resource, action, perm);
        switch (action) {
            case "view": return perm.canView;
            case "add": return perm.canAdd;
            case "edit": return perm.canEdit;
            case "delete": return perm.canDelete;
            default: return false;
        }
    };

    return {
        permissions,
        loading,
        hasPermission,
        isSuperUser,
    };
}

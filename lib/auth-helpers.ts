import { auth } from "@/auth";
import { db } from "@/db";
import { permissions, users } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function getSession() {
    return await auth();
}

export async function getCurrentUser() {
    const session = await getSession();
    if (!session?.user) {
        return null;
    }
    return session.user;
}

export async function requireAuth() {
    const session = await getSession();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }
    return session.user;
}

export async function requireSuperUser() {
    const user = await requireAuth();
    if ((user as any).role !== "super_user") {
        throw new Error("Super user access required");
    }
    return user;
}

export async function hasPermission(
    userId: number,
    resource: string,
    action: "add" | "edit" | "delete" | "view"
): Promise<boolean> {
    // Super users have all permissions
    const user = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

    if (user.length > 0 && user[0].role === "super_user") {
        return true;
    }

    // Check specific permission
    const permission = await db.query.permissions.findFirst({
        where: (permissions, { eq, and }) =>
            and(
                eq(permissions.userId, userId),
                eq(permissions.resource, resource)
            ),
    });

    console.log(`[checkPermission] User: ${userId}, Resource: ${resource}, Action: ${action}, Permission found:`, permission);

    if (!permission) return false;

    // Check specific action
    if (action === "add" && !permission.canAdd) return false;
    if (action === "edit" && !permission.canEdit) return false;
    if (action === "delete" && !permission.canDelete) return false;
    if (action === "view" && !permission.canView) return false;

    return true;
}

export async function verifyPermission(resource: string, action: "view" | "add" | "edit" | "delete" = "view") {
    const user = await getCurrentUser();
    if (!user) {
        console.log("[verifyPermission] No user found");
        return false;
    }

    // Super users have all permissions
    if ((user as any).role === "super_user") {
        console.log("[verifyPermission] Super user allowed");
        return true;
    }

    if (!user.id) {
        console.log("[verifyPermission] No user ID");
        return false;
    }

    const result = await hasPermission(parseInt(user.id), resource, action);
    console.log(`[verifyPermission] Result for ${user.email} on ${resource}/${action}: ${result}`);
    return result;
}

export async function checkPermission(
    userId: number,
    resource: string,
    action: "add" | "edit" | "delete" | "view"
) {
    const allowed = await hasPermission(userId, resource, action);
    if (!allowed) {
        throw new Error(`No permission to ${action} ${resource}`);
    }
}

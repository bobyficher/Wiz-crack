import { NextResponse } from "next/server";
import { db } from "@/db";
import { permissions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ userId: string }> }
) {
    const { userId: userIdStr } = await params;
    const userId = parseInt(userIdStr);

    const userPermissions = await db
        .select()
        .from(permissions)
        .where(eq(permissions.userId, userId));

    return NextResponse.json(userPermissions);
}

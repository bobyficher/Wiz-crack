import "dotenv/config";
import { db } from "@/db";
import { users } from "@/db/schema";

async function listUsers() {
    try {
        const allUsers = await db.select().from(users);
        console.log("Users found:", allUsers.map(u => ({ id: u.id, email: u.email, name: u.name })));
    } catch (error) {
        console.error("Error listing users:", error);
    }
    process.exit(0);
}

listUsers();

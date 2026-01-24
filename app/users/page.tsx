import { getShopUsers } from "@/actions/users";
import { UserDialog } from "@/components/users/UserDialog";
import { UserList } from "@/components/users/UserList";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
    const users = await getShopUsers();

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Team Members</h2>
                <UserDialog />
            </div>
            <UserList users={users} />
        </div>
    );
}


import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getUserRolesCollection,
    find,
    deleteOne
} from '../src/db/index.js';

async function cleanup() {
    try {
        await connectDB();
        const tenant = 'superadmin';
        const usersCol = await getUsersCollection(tenant);
        const urCol = await getUserRolesCollection(tenant);

        const emailsToDelete = ['ruksana@validprofile.com', 'superadmin@admin.com'];

        for (const email of emailsToDelete) {
            const user = await find(usersCol, { email });
            if (user && user.length > 0) {
                for (const u of user) {
                    console.log(`Deleting user: ${u.email} (${u.id})`);

                    // Delete role links
                    const links = await find(urCol, { user_id: u.id });
                    for (const link of links) {
                        console.log(`  Deleting role link: ${link.id}`);
                        await deleteOne(urCol, { id: link.id });
                    }

                    // Delete user
                    await deleteOne(usersCol, { id: u.id });
                }
            } else {
                console.log(`User not found: ${email}`);
            }
        }

        console.log('\n✅ Cleanup complete.');
    } catch (error) {
        console.error('Cleanup failed:', error);
    } finally {
        await closeDB();
    }
}

cleanup();

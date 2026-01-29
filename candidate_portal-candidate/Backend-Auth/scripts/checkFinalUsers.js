import { getUsersCollection } from '../src/db/index.js';
import { find } from '../src/db/mysql.js';

async function verify() {
    try {
        const usersCollection = await getUsersCollection('superadmin');
        const allUsers = await find(usersCollection, {});

        console.log('--- FINAL USERS LIST ---');
        console.log(`Total Count: ${allUsers.length}`);
        allUsers.forEach(u => {
            console.log(`- ${u.name} (${u.email}) [Type: ${u.user_type}]`);
        });
        console.log('------------------------');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

verify();

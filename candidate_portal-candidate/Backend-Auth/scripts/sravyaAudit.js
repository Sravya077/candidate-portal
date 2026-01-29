
import dotenv from 'dotenv';
dotenv.config();
import fs from 'fs';

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    findOne,
    find
} from '../src/db/index.js';

async function audit() {
    try {
        await connectDB();
        const tenant = 'superadmin';
        const usersCol = await getUsersCollection(tenant);
        const rolesCol = await getRolesCollection(tenant);
        const userRolesCol = await getUserRolesCollection(tenant);

        const sravya = await findOne(usersCol, { email: 'sravya@validprofile.com' });
        const result = { user: sravya, links: [] };

        if (sravya) {
            const links = await find(userRolesCol, { user_id: sravya.id });
            for (const link of links) {
                const role = await findOne(rolesCol, { id: link.role_id });
                result.links.push({ link, role });
            }
        }

        fs.writeFileSync('sravya_audit.json', JSON.stringify(result, null, 2));

    } catch (error) {
        console.error(error);
    } finally {
        await closeDB();
    }
}

audit();

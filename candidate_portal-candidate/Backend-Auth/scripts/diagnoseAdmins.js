
import dotenv from 'dotenv';
dotenv.config();
import fs from 'fs';

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    find,
    findOne
} from '../src/db/index.js';
import { getAllAdmins } from '../src/services/superadminService.js';

async function diagnose() {
    let log = '';
    const logger = (msg) => {
        console.log(msg);
        log += msg + '\n';
    };

    try {
        await connectDB();
        logger('--- DIAGNOSING getAllAdmins ---');

        const admins = await getAllAdmins();
        logger(`\nRESULT: Total admins returned = ${admins.length}`);
        admins.forEach((a, i) => {
            logger(`${i + 1}. ${a.name} (${a.email}) - Role: ${a.role}`);
        });

        // Deep dive into superadmin tenant
        const tenant = 'superadmin';
        logger(`\n--- Deep Dive: ${tenant} ---`);

        const rolesCol = await getRolesCollection(tenant);
        const roles = await find(rolesCol, { name: { $in: ['ADMIN', 'SUPER_ADMIN'] } });
        logger(`Found ${roles.length} admin roles: ${roles.map(r => r.name + ':' + r.id).join(', ')}`);

        if (roles.length > 0) {
            const urCol = await getUserRolesCollection(tenant);
            const links = await find(urCol, { role_id: { $in: roles.map(r => r.id) } });
            logger(`Found ${links.length} user-role links.`);

            const usersCol = await getUsersCollection(tenant);
            for (const link of links) {
                const user = await findOne(usersCol, { id: link.user_id });
                logger(`  Link: ${link.user_id} -> ${link.role_id} | User email: ${user ? user.email : 'NOT FOUND'}`);
            }
        }

        fs.writeFileSync('diagnose_admins.log', log);

    } catch (error) {
        logger('ERROR: ' + error.stack);
    } finally {
        await closeDB();
    }
}

diagnose();

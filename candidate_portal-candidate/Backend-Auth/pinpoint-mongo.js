import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function pinpointData() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const admin = client.db('admin').admin();
        const dbs = (await admin.listDatabases()).databases;

        for (const dbInfo of dbs) {
            if (['admin', 'local', 'config'].includes(dbInfo.name)) continue;

            const db = client.db(dbInfo.name);
            const collections = await db.listCollections().toArray();
            for (const coll of collections) {
                if (coll.name === 'verification_identification_details' || coll.name === 'verification_documents') {
                    const count = await db.collection(coll.name).countDocuments();
                    if (count > 0) {
                        console.log(`\nFOUND DATA in DB: ${dbInfo.name}, Collection: ${coll.name}, Count: ${count}`);
                        const sample = await db.collection(coll.name).find().limit(1).toArray();
                        if (sample[0]) {
                            console.log(`  - Sample organizationId/tenantId: ${sample[0].organizationId}`);
                            console.log(`  - Sample verification_id: ${sample[0].verification_id || sample[0].verificationId}`);
                            console.log(`  - Sample identification_type: ${sample[0].identification_type}`);
                        }
                    }
                }
            }
        }
    } finally {
        await client.close();
    }
}

pinpointData();

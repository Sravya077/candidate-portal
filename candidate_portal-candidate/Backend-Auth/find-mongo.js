import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function findCollections() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const admin = client.db('admin').admin();
        const dbs = await admin.listDatabases();

        for (const dbInfo of dbs.databases) {
            if (['admin', 'local', 'config'].includes(dbInfo.name)) continue;

            const db = client.db(dbInfo.name);
            const collections = await db.listCollections().toArray();
            console.log(`\nDB: ${dbInfo.name}`);
            for (const coll of collections) {
                const count = await db.collection(coll.name).countDocuments();
                console.log(`  - ${coll.name}: ${count} docs`);
                if (coll.name.includes('verification') || coll.name.includes('document') || coll.name.includes('identification')) {
                    const latest = await db.collection(coll.name).find().sort({ _id: -1 }).limit(1).toArray();
                    console.log(`    Latest doc:`, JSON.stringify(latest[0]));
                }
            }
        }
    } finally {
        await client.close();
    }
}

findCollections();

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function listAllData() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    if (!uri) return;

    const client = new MongoClient(uri);

    try {
        await client.connect();
        const admin = client.db('admin').admin();
        const dbs = await admin.listDatabases();

        console.log('Databases found:', dbs.databases.map(db => db.name));

        for (const dbInfo of dbs.databases) {
            if (dbInfo.name.includes('auth') || dbInfo.name.includes('test') || dbInfo.name.includes('dev')) {
                const db = client.db(dbInfo.name);
                const collections = await db.listCollections().toArray();
                console.log(`\nDatabase: ${dbInfo.name}`);
                for (const coll of collections) {
                    const count = await db.collection(coll.name).countDocuments();
                    console.log(`  - ${coll.name}: ${count} docs`);
                    if (count > 0 && (coll.name.includes('detail') || coll.name.includes('doc'))) {
                        const sample = await db.collection(coll.name).findOne();
                        console.log(`    Sample:`, JSON.stringify(sample).substring(0, 100));
                    }
                }
            }
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await client.close();
    }
}

listAllData();

import { MongoClient } from 'mongodb';
import { config } from './src/config/index.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function check() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    if (!uri) {
        console.log('No URI'); return;
    }
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('talentgrid');
        const coll = db.collection('verification_identification_details');

        const docs = await coll.find({}).toArray();
        console.log(`Found ${docs.length} identification docs.`);

        docs.forEach((d, i) => {
            console.log(`\nDoc ${i + 1}:`);
            // Removing large photo fields for readability
            const { photo_base64, ...rest } = d;
            console.log(JSON.stringify(rest, null, 2));
        });

    } finally {
        await client.close();
    }
}
check();

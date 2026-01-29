import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function check() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('talentgrid');
        const coll = db.collection('verification_identification_details');

        const docs = await coll.find({}).toArray();
        const simpleDocs = docs.map(d => ({
            verId: d.verification_id,
            candId: d.candidate_id,
            verified: d.is_verified
        }));
        console.log(JSON.stringify(simpleDocs, null, 2));

    } finally {
        await client.close();
    }
}
check();

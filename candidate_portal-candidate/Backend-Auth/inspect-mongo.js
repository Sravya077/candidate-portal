import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function inspectDoc() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('talentgrid');
        const doc = await db.collection('verification_identification_details').findOne();
        console.log('Document in talentgrid:', JSON.stringify(doc, null, 2));

        const doc2 = await db.collection('verification_documents').findOne();
        console.log('\nDocument in verification_documents:', JSON.stringify(doc2, null, 2));

    } finally {
        await client.close();
    }
}

inspectDoc();

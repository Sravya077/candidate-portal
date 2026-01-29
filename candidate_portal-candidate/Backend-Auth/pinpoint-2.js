import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function pinpoint() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('talentgrid');

        const idDocs = await db.collection('verification_identification_details').find().toArray();
        console.log(`\nIdentification Docs (${idDocs.length}):`);
        idDocs.slice(0, 3).forEach(d => {
            console.log(`- type: ${d.identification_type}, user: ${d.candidate_id || d.userid}, org: ${d.organizationId || 'NONE'}`);
        });

        const vDocs = await db.collection('verification_documents').find().toArray();
        console.log(`\nDocument Docs (${vDocs.length}):`);
        vDocs.slice(0, 3).forEach(d => {
            console.log(`- type: ${d.documentType}, user: ${d.candidateId || d.candidate_id}, org: ${d.organizationId || 'NONE'}`);
        });

    } finally {
        await client.close();
    }
}

pinpoint();

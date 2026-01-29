import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function testConnection() {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    console.log('Testing connection to:', uri ? uri.substring(0, 30) + '...' : 'NONE');

    if (!uri) {
        console.error('No MONGODB_URI/URL found in .env');
        return;
    }

    const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
    });

    try {
        console.log('Connecting...');
        await client.connect();
        console.log('Connected successfully!');

        const admin = client.db('admin').admin();
        const info = await admin.serverStatus();
        console.log('Server version:', info.version);

        const dbName = process.env.MONGODB_DB_NAME || 'auth_db';
        const db = client.db(dbName);
        const collections = await db.listCollections().toArray();
        console.log(`Collections in ${dbName}:`, collections.map(c => c.name));

    } catch (error) {
        console.error('Connection failed!');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        if (error.reason) {
            console.error('Error reason:', JSON.stringify(error.reason, null, 2));
        }
    } finally {
        await client.close();
    }
}

testConnection();

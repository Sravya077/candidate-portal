// Test MongoDB Connection
import { connectMongoDB, getMongoDB } from '../src/db/mongodb.js';

async function testMongoConnection() {
    console.log('🧪 Testing MongoDB connection...\n');

    try {
        // Test connection
        const client = await connectMongoDB();

        if (!client) {
            console.error('❌ MongoDB connection failed - client is null');
            console.log('\n💡 Possible causes:');
            console.log('   1. MongoDB Atlas cluster is paused or deleted');
            console.log('   2. Network connectivity issues');
            console.log('   3. Invalid credentials in MONGODB_URL');
            console.log('   4. IP address not whitelisted in MongoDB Atlas');
            process.exit(1);
        }

        console.log('✅ MongoDB client connected successfully\n');

        // Test database access
        const db = await getMongoDB('superadmin');
        console.log('✅ Database access successful\n');

        // Test collection access
        const testCollection = db.collection('verification_documents');
        const count = await testCollection.countDocuments();
        console.log(`✅ Collection access successful - found ${count} documents\n`);

        console.log('🎉 All MongoDB tests passed!');
        process.exit(0);

    } catch (error) {
        console.error('❌ MongoDB test failed:', error.message);
        console.error('\nFull error:', error);
        process.exit(1);
    }
}

testMongoConnection();

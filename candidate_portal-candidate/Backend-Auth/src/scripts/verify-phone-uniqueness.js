
import { v4 as uuidv4 } from 'uuid';
import { connectDB, getCandidatesCollection, closeDB } from '../db/index.js';
import { insertOne } from '../db/mysql.js';

async function verifyPhoneUniqueness() {
    await connectDB();
    const candidatesCollection = await getCandidatesCollection('superadmin');

    const testPhone = '9999999999';
    const email1 = `test1_${uuidv4()}@example.com`;
    const email2 = `test2_${uuidv4()}@example.com`;

    console.log(`\n🧪 Testing Phone Uniqueness with phone: ${testPhone}`);

    try {
        // 1. Insert first candidate
        console.log('1️⃣ Inserting first candidate...');
        await insertOne(candidatesCollection, {
            id: uuidv4(),
            name: 'Test User 1',
            email: email1,
            phone_number: testPhone,
            status: 'active'
        });
        console.log('✅ First candidate inserted successfully.');

        // 2. Attempt to insert second candidate with SAME phone
        console.log('2️⃣ Attempting to insert second candidate with SAME phone...');
        try {
            await insertOne(candidatesCollection, {
                id: uuidv4(),
                name: 'Test User 2',
                email: email2, // Different email
                phone_number: testPhone, // SAME phone
                status: 'active'
            });
            console.error('❌ FAILURE: Second candidate was inserted! Uniqueness constraint IS NOT working.');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY' || error.message.includes('Duplicate entry')) {
                console.log('✅ SUCCESS: Second candidate insertion failed as expected with Duplicate entry error.');
                console.log(`   Error message: ${error.message}`);
            } else {
                console.error('❓ UNEXPECTED ERROR during second insertion:', error);
            }
        }

    } catch (error) {
        console.error('❌ Error during test setup/execution:', error);
    } finally {
        // Cleanup (optional, but good practice)
        // await candidatesCollection.execute('DELETE FROM candidates WHERE phone_number = ?', [testPhone]);
        await closeDB();
    }
}

verifyPhoneUniqueness();

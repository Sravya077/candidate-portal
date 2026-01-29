import bcrypt from 'bcrypt';

const hashFromDb = '$2b$10$zVv9/XLbR6b/ilsobWc86.xpqY0t6tCLeJ4NkvybvCVnilRcXKnpy';
const password = 'Admin@123';

async function check() {
    const match = await bcrypt.compare(password, hashFromDb);
    console.log('Match:', match);
}

check();

/**
 * Seed script to create superadmin user
 * Run with: node scripts/seedSuperAdmin.js
 */
import dotenv from 'dotenv';
dotenv.config();

import {
  connectDB,
  closeDB,
  getUsersCollection,
  getRolesCollection,
  getUserRolesCollection,
  findOne,
  insertOne
} from '../src/db/index.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const SUPERADMIN_EMAIL = process.env.SUPERADMIN_EMAIL || 'superadmin@admin.com';
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || 'SuperAdmin@123';
const SUPERADMIN_NAME = process.env.SUPERADMIN_NAME || 'Super Admin';

async function seedSuperAdmin() {
  try {
    console.log('Connecting to database...');
    await connectDB();

    // For superadmin, we use the 'superadmin' database
    const usersCollection = await getUsersCollection('superadmin');
    const rolesCollection = await getRolesCollection('superadmin');
    const userRolesCollection = await getUserRolesCollection('superadmin');

    // Check if superadmin user already exists
    const existingUser = await findOne(usersCollection, {
      email: SUPERADMIN_EMAIL
    });

    if (existingUser) {
      console.log('Superadmin user already exists!');
      console.log(`Email: ${SUPERADMIN_EMAIL}`);
      return;
    }

    // Get SUPER_ADMIN role (with underscore)
    const superAdminRole = await findOne(rolesCollection, {
      name: 'SUPER_ADMIN'
    });

    if (!superAdminRole) {
      throw new Error('SUPER_ADMIN role not found. Please run the server first to initialize the database.');
    }

    console.log('Creating superadmin user...');

    // Hash password
    const passwordHash = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);

    // Create superadmin user (match MySQL schema)
    const user = {
      id: uuidv4(),
      name: SUPERADMIN_NAME,
      username: 'superadmin',
      email: SUPERADMIN_EMAIL,
      password_hash: passwordHash, // MySQL uses password_hash
      user_type: 'SUPER_ADMIN',
      status: 'active',
      token_version: 1,
      created_at: new Date(),
      updated_at: new Date()
    };

    await insertOne(usersCollection, user);

    // Assign SUPER_ADMIN role to user
    await insertOne(userRolesCollection, {
      id: uuidv4(),
      user_id: user.id,
      role_id: superAdminRole.id, // Use .id instead of ._id
      assigned_at: new Date(),
      created_at: new Date()
    });

    console.log('\n✅ Superadmin user created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email:    ${SUPERADMIN_EMAIL}`);
    console.log(`Password: ${SUPERADMIN_PASSWORD}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('Error seeding superadmin:', error);
    throw error;
  } finally {
    await closeDB();
  }
}

seedSuperAdmin()
  .then(() => {
    console.log('Seed script completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed script failed:', error);
    process.exit(1);
  });


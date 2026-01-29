import { MongoClient } from 'mongodb';
import { config } from '../config/index.js';

let client = null;
let connectionPromise = null;
const dbCache = new Map();

/**
 * Connect to MongoDB
 */
export async function connectMongoDB() {
  if (client) return client;
  if (connectionPromise) return connectionPromise;

  connectionPromise = (async () => {
    const mongoUrl = process.env.MONGODB_URI || process.env.MONGODB_URL || config.mongodb.uri;
    const dbName = process.env.MONGODB_DB_NAME || config.mongodb.dbName;

    if (!mongoUrl) {
      console.error('❌ MONGODB_URI not set');
      connectionPromise = null;
      return null;
    }

    try {
      const newClient = new MongoClient(mongoUrl, {
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        retryWrites: true,
        retryReads: true,
      });

      console.log('[MongoDB] Connecting to cluster...');
      await newClient.connect();

      // Basic ping to verify
      await newClient.db('admin').admin().ping();

      client = newClient;
      console.log(`✅ Connected to MongoDB: ${dbName}`);
      return client;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      connectionPromise = null;
      return null;
    }
  })();

  return connectionPromise;
}

/**
 * Get MongoDB database
 * Unified to use the main database where verification data resides
 */
export async function getMongoDB(organizationId = null) {
  // Check if client exists and is connected
  if (!client) {
    const res = await connectMongoDB();
    // If it failed (returned null), try one more time forcefully after a small delay
    if (!res) {
      console.log('⚠️ Initial connection failed, retrying...');
      await new Promise(r => setTimeout(r, 1000));
      await connectMongoDB();
    }
  }

  // Check if client is still null (connection failed)
  if (!client) {
    throw new Error('MongoDB client not connected');
  }

  // Use the default database name for everything as findings show all data is in one place
  // This avoids the 'talentgrid_candidate' issue
  const dbName = process.env.MONGODB_DB_NAME || config.mongodb.dbName;

  // Check cache first
  if (dbCache.has(dbName)) {
    return dbCache.get(dbName);
  }

  const db = client.db(dbName);
  dbCache.set(dbName, db);
  return db;
}

/**
 * Get verification documents collection for an organization (MongoDB)
 * @param {string} organizationId - Organization ID
 * @returns {Promise<import('mongodb').Collection>} MongoDB collection
 */
export async function getVerificationDocumentsCollectionMongo(organizationId) {
  const db = await getMongoDB(organizationId);
  return db.collection('verification_documents');
}

/**
 * Get verification identification details collection for an organization (MongoDB)
 * @param {string} organizationId - Organization ID
 * @returns {Promise<import('mongodb').Collection>} MongoDB collection
 */
export async function getVerificationIdentificationDetailsCollectionMongo(organizationId) {
  const db = await getMongoDB(organizationId);
  return db.collection('verification_identification_details');
}

/**
 * Close MongoDB connection
 */
export async function closeMongoDB() {
  if (client) {
    await client.close();
    client = null;
    dbCache.clear();
    console.log('MongoDB connection closed');
  }
}

/**
 * Get MongoDB client (for checking connection status)
 */
export function getMongoClient() {
  return client;
}

export default {
  connectMongoDB,
  getMongoDB,
  getVerificationDocumentsCollectionMongo,
  closeMongoDB,
  getMongoClient
};
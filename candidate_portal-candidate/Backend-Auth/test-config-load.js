import { config } from './src/config/index.js';

console.log('Testing config loading...');
console.log('MongoDB URI:', config.mongodb.uri ? 'Found' : 'Missing');
console.log('MongoDB URI Value:', config.mongodb.uri);

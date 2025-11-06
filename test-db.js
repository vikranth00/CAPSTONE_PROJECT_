const { MongoClient } = require('mongodb');

async function testConnection() {
  const uri = 'mongodb://localhost:27017/adaptive-learning';
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Successfully connected to MongoDB');
    
    const db = client.db('adaptive-learning');
    const result = await db.admin().ping();
    console.log('✅ Database ping successful:', result);
    
    // List collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Collections:', collections.map(c => c.name));
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  } finally {
    await client.close();
  }
}

testConnection();
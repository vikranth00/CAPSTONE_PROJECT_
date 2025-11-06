const { MongoClient } = require('mongodb');

async function checkDatabaseStatus() {
  console.log('🔍 Checking MongoDB Database Status...\n');
  
  // Test different connection scenarios
  const scenarios = [
    { name: 'Local without auth', uri: 'mongodb://localhost:27017' },
    { name: 'Local with database', uri: 'mongodb://localhost:27017/adaptive-learning' },
    { name: 'Local with auth disabled', uri: 'mongodb://localhost:27017/?authSource=admin' }
  ];
  
  for (const scenario of scenarios) {
    console.log(`Testing: ${scenario.name}`);
    console.log(`URI: ${scenario.uri}`);
    
    const client = new MongoClient(scenario.uri);
    
    try {
      await client.connect();
      console.log('✅ Connection successful');
      
      const db = client.db('adaptive-learning');
      
      // Try to ping
      try {
        const pingResult = await db.admin().ping();
        console.log('✅ Ping successful:', pingResult);
      } catch (pingError) {
        console.log('❌ Ping failed:', pingError.message);
      }
      
      // Try to list collections
      try {
        const collections = await db.listCollections().toArray();
        console.log('✅ Collections listed:', collections.length);
      } catch (listError) {
        console.log('❌ List collections failed:', listError.message);
      }
      
      // Try to count documents in questions collection
      try {
        const count = await db.collection('questions').countDocuments();
        console.log('✅ Questions count:', count);
      } catch (countError) {
        console.log('❌ Count failed:', countError.message);
      }
      
    } catch (error) {
      console.log('❌ Connection failed:', error.message);
    } finally {
      await client.close();
    }
    
    console.log('---\n');
  }
}

checkDatabaseStatus();
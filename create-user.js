const { MongoClient } = require('mongodb');

async function createUser() {
  const client = new MongoClient('mongodb://localhost:27017');
  
  try {
    await client.connect();
    const adminDb = client.db('admin');
    
    // Create admin user
    await adminDb.command({
      createUser: 'admin',
      pwd: 'password123',
      roles: [{ role: 'userAdminAnyDatabase', db: 'admin' }]
    });
    
    console.log('✅ Admin user created');
    
    // Create app user
    const appDb = client.db('adaptive-learning');
    await appDb.command({
      createUser: 'appuser',
      pwd: 'apppass123',
      roles: [{ role: 'readWrite', db: 'adaptive-learning' }]
    });
    
    console.log('✅ App user created');
    
  } catch (error) {
    console.log('User creation:', error.message);
  } finally {
    await client.close();
  }
}

createUser();
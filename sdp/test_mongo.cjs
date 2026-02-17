const { MongoClient } = require('mongodb');

async function testConnection() {
    const uri = 'mongodb://127.0.0.1:27017';
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
    try {
        await client.connect();
        console.log('Successfully connected to MongoDB');
        const dbs = await client.db().admin().listDatabases();
        console.log('Databases:', dbs.databases.map(db => db.name));
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err.message);
    } finally {
        await client.close();
    }
}

testConnection();

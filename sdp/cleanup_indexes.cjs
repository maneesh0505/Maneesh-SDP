const { MongoClient } = require('mongodb');

async function cleanupIndexes() {
    const uri = 'mongodb://127.0.0.1:27017';
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('secure-file-transfer');
        const collection = db.collection('users');

        console.log('Dropping redundant unique indexes...');

        try {
            await collection.dropIndex('walletAddress_1');
            console.log('Dropped walletAddress_1');
        } catch (e) {
            console.log('walletAddress_1 does not exist or already dropped');
        }

        try {
            await collection.dropIndex('emailHash_1');
            console.log('Dropped emailHash_1');
        } catch (e) {
            console.log('emailHash_1 does not exist or already dropped');
        }

        console.log('Index cleanup complete.');
    } catch (err) {
        console.error('Cleanup failed:', err.message);
    } finally {
        await client.close();
    }
}

cleanupIndexes();

/**
 * Test Script for Admin Allowlist Feature
 * 
 * This script helps verify the admin allowlist functionality is working correctly.
 * 
 * Run this script with: node backend/test_admin_allowlist.js
 * (Make sure your backend server is NOT running when you execute this)
 */

require('dotenv').config();
const { MongoClient } = require('mongodb');
const crypto = require('crypto');

const hashEmail = (email) => {
    return crypto.createHash('sha256').update(email.toLowerCase()).digest('hex');
};

async function testAdminAllowlist() {
    console.log('🧪 Testing Admin Allowlist Feature\n');
    
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure-file-transfer';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db();
        
        console.log('✅ Connected to MongoDB\n');

        // Test 1: Check if initial admin is seeded
        console.log('📋 Test 1: Checking if initial admin exists...');
        const initialAdminEmail = 'avulapallimaneeshwarreddy@gmail.com';
        const initialAdminHash = hashEmail(initialAdminEmail);
        
        const initialAdmin = await db.collection('admin_allowlist').findOne({ emailHash: initialAdminHash });
        
        if (initialAdmin) {
            console.log(`✅ Initial admin found: ${initialAdminEmail}`);
            console.log(`   - Added by: ${initialAdmin.addedBy}`);
            console.log(`   - Status: ${initialAdmin.isActive ? 'Active' : 'Inactive'}`);
            console.log(`   - Added at: ${new Date(initialAdmin.addedAt).toLocaleString()}\n`);
        } else {
            console.log(`❌ Initial admin NOT found! This should be auto-seeded on server startup.\n`);
        }

        // Test 2: List all admins
        console.log('📋 Test 2: Listing all admins in allowlist...');
        const allAdmins = await db.collection('admin_allowlist').find().toArray();
        
        if (allAdmins.length > 0) {
            console.log(`✅ Found ${allAdmins.length} admin(s):\n`);
            allAdmins.forEach((admin, index) => {
                console.log(`   ${index + 1}. ${admin.email || 'N/A'}`);
                console.log(`      - Email Hash: ${admin.emailHash.substring(0, 16)}...`);
                console.log(`      - Status: ${admin.isActive ? '✅ Active' : '❌ Inactive'}`);
                console.log(`      - Added by: ${admin.addedBy}`);
                console.log('');
            });
        } else {
            console.log('⚠️  No admins found in allowlist!\n');
        }

        // Test 3: Check if indexes are created
        console.log('📋 Test 3: Checking database indexes...');
        const indexes = await db.collection('admin_allowlist').indexes();
        console.log(`✅ Found ${indexes.length} index(es):`);
        indexes.forEach(index => {
            console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
        });
        console.log('');

        // Test 4: Verify unique constraint
        console.log('📋 Test 4: Testing duplicate email prevention...');
        try {
            // Try to insert initial admin again
            await db.collection('admin_allowlist').insertOne({
                emailHash: initialAdminHash,
                email: initialAdminEmail,
                role: 'admin',
                addedBy: 'TEST',
                addedAt: new Date(),
                isActive: true,
            });
            console.log('❌ ERROR: Duplicate admin was allowed! Unique constraint is not working.\n');
        } catch (err) {
            if (err.code === 11000) {
                console.log('✅ Duplicate prevention working correctly (unique constraint enforced)\n');
            } else {
                console.log(`⚠️  Unexpected error: ${err.message}\n`);
            }
        }

        console.log('🎉 All tests completed!\n');
        console.log('📝 Summary:');
        console.log(`   - Total admins: ${allAdmins.length}`);
        console.log(`   - Active admins: ${allAdmins.filter(a => a.isActive).length}`);
        console.log(`   - Inactive admins: ${allAdmins.filter(a => !a.isActive).length}`);
        console.log('');
        console.log('💡 Next steps:');
        console.log('   1. Start your backend server: cd backend && npm run dev');
        console.log('   2. Start your frontend: cd frontend && npm run dev');
        console.log('   3. Try logging in with Google as admin using: avulapallimaneeshwarreddy@gmail.com');
        console.log('   4. Try logging in with a different Gmail ID (should be blocked)');
        console.log('   5. Once logged in, go to Admin Management to add more admins');

    } catch (error) {
        console.error('❌ Error during testing:', error);
    } finally {
        await client.close();
        console.log('\n✅ Database connection closed');
    }
}

testAdminAllowlist();

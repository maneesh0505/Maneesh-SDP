import { getDatabase } from './database';
import { hashEmail } from '../utils/crypto';

/**
 * Seed the initial admin to the allowlist
 * This ensures avulapallimaneeshwarreddy@gmail.com can always access the admin panel
 */
export const seedInitialAdmin = async (): Promise<void> => {
    try {
        const db = getDatabase();
        const initialAdminEmail = 'avulapallimaneeshwarreddy@gmail.com';
        const normalizedEmail = initialAdminEmail.toLowerCase().trim();
        const emailHash = hashEmail(normalizedEmail);

        // Check if admin allowlist collection exists and seed initial admin
        const existingAdmin = await db.collection('admin_allowlist').findOne({ emailHash });

        if (!existingAdmin) {
            await db.collection('admin_allowlist').insertOne({
                emailHash,
                email: normalizedEmail, // Store plaintext for display purposes
                role: 'admin',
                addedBy: 'SYSTEM',
                addedAt: new Date(),
                isActive: true,
                createdAt: new Date(),
            });
            console.log(`✅ Initial admin seeded: ${normalizedEmail}`);
        } else {
            console.log(`ℹ️  Initial admin already exists: ${normalizedEmail}`);
        }

        // Create index for fast lookups
        await db.collection('admin_allowlist').createIndex(
            { emailHash: 1 },
            { unique: true }
        );
        await db.collection('admin_allowlist').createIndex({ isActive: 1 });

    } catch (error) {
        console.error('❌ Error seeding initial admin:', error);
        throw error;
    }
};

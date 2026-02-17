"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.freezeUser = exports.toggleAdminStatus = exports.addAdmin = exports.getAdmins = exports.getAdminDownloadToken = exports.emergencyRevoke = exports.updateFilePolicy = exports.getFiles = exports.toggleUserFreeze = exports.getUsers = exports.getAuditLogs = exports.getAdminStats = void 0;
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const auditLogger_1 = require("../utils/auditLogger");
/**
 * Get system-wide dashboard stats for admin
 */
exports.getAdminStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const db = (0, database_1.getDatabase)();
    const totalUsers = await db.collection('users').countDocuments({ role: 'user' });
    const totalAdmins = await db.collection('users').countDocuments({ role: 'admin' });
    const totalFiles = await db.collection('files').countDocuments();
    // Get total downloads from aggregation of usedAccess
    const downloadStats = await db.collection('files').aggregate([
        { $group: { _id: null, total: { $sum: "$policy.usedAccess" } } }
    ]).toArray();
    const activeFiles = await db.collection('files').countDocuments({ status: 'active' });
    const revokedFiles = await db.collection('files').countDocuments({ status: 'revoked' });
    // Last 24h failed logins
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const failedLogins = await db.collection('audit_logs').countDocuments({
        actionType: 'LOGIN_FAILURE',
        createdAt: { $gt: last24h }
    });
    res.json({
        success: true,
        stats: {
            totalUsers,
            totalAdmins,
            totalFiles,
            totalDownloads: downloadStats[0]?.total || 0,
            activeFiles,
            revokedFiles,
            failedLogins24h: failedLogins
        }
    });
});
/**
 * Get audit logs across the system
 */
exports.getAuditLogs = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { type, limit = 50, skip = 0 } = req.query;
    const db = (0, database_1.getDatabase)();
    const query = {};
    if (type)
        query.targetType = type;
    const logs = await db.collection('audit_logs')
        .find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip(Number(skip))
        .toArray();
    const total = await db.collection('audit_logs').countDocuments(query);
    res.json({ success: true, logs, total });
});
/**
 * Get all users
 */
exports.getUsers = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const db = (0, database_1.getDatabase)();
    const users = await db.collection('users')
        .find()
        .sort({ createdAt: -1 })
        .toArray();
    res.json({ success: true, users });
});
/**
 * Toggle user freeze status
 */
exports.toggleUserFreeze = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { userId } = req.params;
    const { freeze } = req.body; // boolean
    const db = (0, database_1.getDatabase)();
    const admin = req.user;
    const user = await db.collection('users').findOne({ userId });
    if (!user)
        throw new errorHandler_1.AppError('User not found', 404);
    const status = freeze ? 'frozen' : 'active';
    await db.collection('users').updateOne({ userId }, { $set: { status, updatedAt: new Date() } });
    await (0, auditLogger_1.logEvent)({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: freeze ? 'USER_FREEZE' : 'USER_UNFREEZE',
        targetType: 'user',
        targetId: userId,
        metadata: { previousStatus: user.status, newStatus: status },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({ success: true, message: `User account has been ${freeze ? 'frozen' : 'activated'}` });
});
/**
 * Get all files
 */
exports.getFiles = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const db = (0, database_1.getDatabase)();
    const files = await db.collection('files')
        .find()
        .sort({ createdAt: -1 })
        .toArray();
    res.json({ success: true, files });
});
/**
 * Update file policy (Admin)
 */
exports.updateFilePolicy = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    const { maxAccess, expiryDays } = req.body;
    const db = (0, database_1.getDatabase)();
    const admin = req.user;
    const file = await db.collection('files').findOne({ fileId });
    if (!file)
        throw new errorHandler_1.AppError('File not found', 404);
    const update = {};
    if (maxAccess !== undefined)
        update['policy.maxAccess'] = Number(maxAccess);
    if (expiryDays !== undefined) {
        update['policy.expiryTimestamp'] = Date.now() + (Number(expiryDays) * 24 * 60 * 60 * 1000);
    }
    await db.collection('files').updateOne({ fileId }, { $set: update });
    await (0, auditLogger_1.logEvent)({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'FILE_POLICY_UPDATE',
        targetType: 'file',
        targetId: fileId,
        metadata: { oldPolicy: file.policy, updates: update },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({ success: true, message: 'File policy updated successfully' });
});
/**
 * Emergency revoke a file (System Admin)
 */
exports.emergencyRevoke = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    const db = (0, database_1.getDatabase)();
    const admin = req.user;
    const file = await db.collection('files').findOne({ fileId });
    if (!file)
        throw new errorHandler_1.AppError('File not found', 404);
    await db.collection('files').updateOne({ fileId }, { $set: { status: 'revoked', revokedAt: new Date(), revokedBy: 'ADMIN' } });
    await (0, auditLogger_1.logEvent)({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'FILE_EMERGENCY_REVOKE',
        targetType: 'file',
        targetId: fileId,
        metadata: { previousStatus: file.status },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({ success: true, message: 'File has been emergency revoked' });
});
/**
 * Superuser: Generate download token for auditing any file
 */
exports.getAdminDownloadToken = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    const db = (0, database_1.getDatabase)();
    const admin = req.user;
    const file = await db.collection('files').findOne({ fileId });
    if (!file)
        throw new errorHandler_1.AppError('File not found', 404);
    // Generate a superuser token (linked to admin identity)
    const downloadToken = (0, auth_1.generateDownloadToken)(fileId, `ADMIN-${admin.userId}`);
    await (0, auditLogger_1.logEvent)({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'ADMIN_AUDIT_DOWNLOAD',
        targetType: 'file',
        targetId: fileId,
        metadata: { fileName: file.name },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({
        success: true,
        downloadToken,
        ipfsCID: file.ipfsCID,
        wrappedKeys: file.wrappedKeys, // Give all wrapped keys so admin can see who it was for
        ivs: file.ivs
    });
});
/**
 * Get all admins in the allowlist
 */
exports.getAdmins = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const db = (0, database_1.getDatabase)();
    const admins = await db.collection('admin_allowlist')
        .find()
        .sort({ addedAt: -1 })
        .toArray();
    res.json({ success: true, admins });
});
/**
 * Add a new admin to the allowlist
 */
exports.addAdmin = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email } = req.body;
    const currentAdmin = req.user;
    if (!email) {
        throw new errorHandler_1.AppError('Email is required', 400);
    }
    const normalizedEmail = email.toLowerCase().trim();
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
        throw new errorHandler_1.AppError('Invalid email format', 400);
    }
    const { hashEmail } = await Promise.resolve().then(() => __importStar(require('../utils/crypto')));
    const emailHash = hashEmail(normalizedEmail);
    const db = (0, database_1.getDatabase)();
    // Check if admin already exists
    const existingAdmin = await db.collection('admin_allowlist').findOne({ emailHash });
    if (existingAdmin) {
        throw new errorHandler_1.AppError('This email is already in the admin allowlist', 400);
    }
    // Add new admin
    const newAdmin = {
        emailHash,
        email: normalizedEmail,
        role: 'admin',
        addedBy: currentAdmin.emailHash || currentAdmin.walletAddress || 'unknown',
        addedAt: new Date(),
        isActive: true,
        createdAt: new Date(),
    };
    await db.collection('admin_allowlist').insertOne(newAdmin);
    await (0, auditLogger_1.logEvent)({
        actorId: currentAdmin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'ADMIN_ADDED',
        targetType: 'user',
        metadata: { newAdminEmail: normalizedEmail },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({
        success: true,
        message: `Admin ${normalizedEmail} has been added successfully`,
        admin: newAdmin
    });
});
/**
 * Toggle admin active status
 */
exports.toggleAdminStatus = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { adminId } = req.params;
    const { isActive } = req.body;
    const currentAdmin = req.user;
    const db = (0, database_1.getDatabase)();
    if (typeof isActive !== 'boolean') {
        throw new errorHandler_1.AppError('isActive must be a boolean', 400);
    }
    const { ObjectId } = await Promise.resolve().then(() => __importStar(require('mongodb')));
    const adminIdStr = Array.isArray(adminId) ? adminId[0] : adminId;
    const admin = await db.collection('admin_allowlist').findOne({ _id: new ObjectId(adminIdStr) });
    if (!admin) {
        throw new errorHandler_1.AppError('Admin not found', 404);
    }
    // Prevent self-deactivation
    const currentAdminEmailHash = currentAdmin.emailHash || '';
    if (admin.emailHash === currentAdminEmailHash && !isActive) {
        throw new errorHandler_1.AppError('You cannot deactivate your own admin account', 400);
    }
    // Prevent deactivating the initial system admin
    if (admin.addedBy === 'SYSTEM' && !isActive) {
        throw new errorHandler_1.AppError('Cannot deactivate the system admin account', 403);
    }
    await db.collection('admin_allowlist').updateOne({ _id: new ObjectId(adminIdStr) }, { $set: { isActive, updatedAt: new Date() } });
    await (0, auditLogger_1.logEvent)({
        actorId: currentAdmin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: isActive ? 'ADMIN_ACTIVATED' : 'ADMIN_DEACTIVATED',
        targetType: 'user',
        metadata: { targetAdminEmail: admin.email },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || '',
        status: 'success'
    });
    res.json({
        success: true,
        message: `Admin has been ${isActive ? 'activated' : 'deactivated'}`
    });
});
exports.freezeUser = exports.toggleUserFreeze; // For backward compatibility with existing route if needed
//# sourceMappingURL=admin.controller.js.map
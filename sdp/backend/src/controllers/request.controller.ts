import { Request, Response } from 'express';
import { getDatabase } from '../config/database';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { v4 as uuidv4 } from 'uuid';
import { logEvent } from '../utils/auditLogger';

/**
 * Submit a new user request to admin
 */
export const submitRequest = asyncHandler(async (req: Request, res: Response) => {
    const { requestType, fileId, requestedValue, reason } = req.body;
    const user = req.user!;

    if (!requestType || !reason) {
        throw new AppError('Request type and reason are required', 400);
    }

    // Validate request type
    const validTypes = ['EXTEND_EXPIRY', 'INCREASE_LIMIT', 'RESTORE_ACCESS', 'GENERAL'];
    if (!validTypes.includes(requestType)) {
        throw new AppError('Invalid request type', 400);
    }

    const db = getDatabase();

    // If fileId is provided, verify user has access to it
    if (fileId) {
        const file = await db.collection('files').findOne({ fileId });
        if (!file) {
            throw new AppError('File not found', 404);
        }

        // Check if user is sender or authorized receiver
        const isSender = file.sender === user.userId;
        const isReceiver = file.wrappedKeys?.some((k: any) => {
            if (user.walletAddress) {
                return k.receiverAddress?.toLowerCase() === user.walletAddress.toLowerCase();
            }
            if (user.emailHash) {
                // Check if receiver is identified by email
                return k.receiverAddress === user.emailHash;
            }
            return false;
        });

        if (!isSender && !isReceiver) {
            throw new AppError('You do not have permission to request changes for this file', 403);
        }
    }

    // Rate limiting: Check if user has too many pending requests
    const pendingCount = await db.collection('user_requests').countDocuments({
        requesterId: user.userId,
        status: 'PENDING'
    });

    if (pendingCount >= 5) {
        throw new AppError('You have too many pending requests. Please wait for existing requests to be resolved.', 429);
    }

    // Create request
    const newRequest = {
        requestId: uuidv4(),
        requesterId: user.userId,
        requesterRole: user.role,
        requesterIdentity: user.walletAddress || user.emailHash || 'unknown',
        fileId: fileId || null,
        requestType,
        requestedValue: requestedValue || null,
        reason,
        status: 'PENDING',
        adminComment: null,
        createdAt: new Date(),
        resolvedAt: null,
        resolvedBy: null,
    };

    await db.collection('user_requests').insertOne(newRequest);

    await logEvent({
        actorId: user.userId,
        actorRole: user.role,
        actorType: user.loginMethod,
        actionType: 'USER_REQUEST_SUBMITTED',
        targetType: 'system',
        targetId: newRequest.requestId,
        metadata: { requestType, fileId, reason: reason.substring(0, 100) },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] as string,
        status: 'success'
    });

    res.json({
        success: true,
        message: 'Request submitted successfully. An admin will review it shortly.',
        request: newRequest
    });
});

/**
 * Get user's own requests
 */
export const getMyRequests = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const db = getDatabase();

    const requests = await db.collection('user_requests')
        .find({ requesterId: user.userId })
        .sort({ createdAt: -1 })
        .toArray();

    // Enrich with file details if fileId is present
    for (const request of requests) {
        if (request.fileId) {
            const file = await db.collection('files').findOne({ fileId: request.fileId });
            if (file) {
                request.fileDetails = {
                    name: file.name,
                    size: file.size,
                    createdAt: file.createdAt
                };
            }
        }
    }

    res.json({ success: true, requests });
});

/**
 * Admin: Get all user requests
 */
export const getAllRequests = asyncHandler(async (req: Request, res: Response) => {
    const { status } = req.query;
    const db = getDatabase();

    const query: any = {};
    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status as string)) {
        query.status = status;
    }

    const requests = await db.collection('user_requests')
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();

    // Enrich with requester and file details
    for (const request of requests) {
        const user = await db.collection('users').findOne({ userId: request.requesterId });
        if (user) {
            request.requesterDetails = {
                userId: user.userId,
                email: user.email || 'N/A',
                role: user.role,
                loginMethod: user.loginMethod
            };
        }

        if (request.fileId) {
            const file = await db.collection('files').findOne({ fileId: request.fileId });
            if (file) {
                request.fileDetails = {
                    name: file.name,
                    size: file.size,
                    ipfsCID: file.ipfsCID,
                    policy: file.policy,
                    status: file.status,
                    createdAt: file.createdAt
                };
            }
        }
    }

    res.json({ success: true, requests });
});

/**
 * Admin: Approve a user request
 */
export const approveRequest = asyncHandler(async (req: Request, res: Response) => {
    const { requestId } = req.params;
    const { adminComment } = req.body;
    const admin = req.user!;
    const db = getDatabase();

    const { ObjectId } = await import('mongodb');
    const request = await db.collection('user_requests').findOne({ requestId });

    if (!request) {
        throw new AppError('Request not found', 404);
    }

    if (request.status !== 'PENDING') {
        throw new AppError('This request has already been resolved', 400);
    }

    // Apply the requested change using existing admin logic
    if (request.fileId) {
        const file = await db.collection('files').findOne({ fileId: request.fileId });
        if (!file) {
            throw new AppError('Associated file not found', 404);
        }

        // Apply changes based on request type
        switch (request.requestType) {
            case 'EXTEND_EXPIRY':
                if (request.requestedValue) {
                    const newExpiry = Date.now() + (parseInt(request.requestedValue) * 24 * 60 * 60 * 1000);
                    await db.collection('files').updateOne(
                        { fileId: request.fileId },
                        { $set: { 'policy.expiryTimestamp': newExpiry } }
                    );
                }
                break;

            case 'INCREASE_LIMIT':
                if (request.requestedValue) {
                    await db.collection('files').updateOne(
                        { fileId: request.fileId },
                        { $set: { 'policy.maxAccess': parseInt(request.requestedValue) } }
                    );
                }
                break;

            case 'RESTORE_ACCESS':
                await db.collection('files').updateOne(
                    { fileId: request.fileId },
                    { $set: { status: 'active', revokedAt: null } }
                );
                break;
        }
    }

    // Update request status
    await db.collection('user_requests').updateOne(
        { requestId },
        {
            $set: {
                status: 'APPROVED',
                adminComment: adminComment || null,
                resolvedAt: new Date(),
                resolvedBy: admin.userId
            }
        }
    );

    await logEvent({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'USER_REQUEST_APPROVED',
        targetType: 'system',
        targetId: requestId as string,
        metadata: {
            requesterId: request.requesterId,
            requestType: request.requestType,
            fileId: request.fileId,
            adminComment
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] as string,
        status: 'success'
    });

    res.json({
        success: true,
        message: 'Request approved and changes applied successfully'
    });
});

/**
 * Admin: Reject a user request
 */
export const rejectRequest = asyncHandler(async (req: Request, res: Response) => {
    const { requestId } = req.params;
    const { adminComment } = req.body;
    const admin = req.user!;
    const db = getDatabase();

    const request = await db.collection('user_requests').findOne({ requestId });

    if (!request) {
        throw new AppError('Request not found', 404);
    }

    if (request.status !== 'PENDING') {
        throw new AppError('This request has already been resolved', 400);
    }

    // Update request status
    await db.collection('user_requests').updateOne(
        { requestId },
        {
            $set: {
                status: 'REJECTED',
                adminComment: adminComment || 'No reason provided',
                resolvedAt: new Date(),
                resolvedBy: admin.userId
            }
        }
    );

    await logEvent({
        actorId: admin.userId,
        actorRole: 'admin',
        actorType: 'admin',
        actionType: 'USER_REQUEST_REJECTED',
        targetType: 'system',
        targetId: requestId as string,
        metadata: {
            requesterId: request.requesterId,
            requestType: request.requestType,
            fileId: request.fileId,
            adminComment
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] as string,
        status: 'success'
    });

    res.json({
        success: true,
        message: 'Request rejected successfully'
    });
});

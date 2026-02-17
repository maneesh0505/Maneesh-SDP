import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as requestController from '../controllers/request.controller';

const router = Router();

// All request routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/requests
 * @desc    Submit a new user request to admin
 * @access  Private (User/Sender/Receiver)
 */
router.post('/', requestController.submitRequest);

/**
 * @route   GET /api/requests/my-requests
 * @desc    Get user's own requests
 * @access  Private (User/Sender/Receiver)
 */
router.get('/my-requests', requestController.getMyRequests);

export default router;

/**
 * Admin Panel Routes
 */
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as backofficeController from '../controllers/backoffice_controller.js';
import { ensureAuthenticated } from '../config/auth.js';
import { presign } from '../controllers/uploadController.js';

const router = Router();
const adminLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 100,
	standardHeaders: true,
	legacyHeaders: false,
	message: 'Too many admin requests from this IP, please try again later',
});

router.use(adminLimiter);

// -------------------- General Admin Routes -------------------- //
router.get('/list', ensureAuthenticated, backofficeController.list);
router.get('/logoff', ensureAuthenticated, backofficeController.logoutController.logoff);

// -------------------- Account Routes -------------------- //
// Only a logged-in admin can create an account (max 2, see userController)
router.get('/register', ensureAuthenticated, backofficeController.userController.registerPage);
router.post('/register', ensureAuthenticated, backofficeController.userController.handleRegistration);

// -------------------- Biography Routes -------------------- //
router.get('/updateAbout', ensureAuthenticated, backofficeController.biographyController.updateBiography);
router.post('/updateAbout', ensureAuthenticated, backofficeController.biographyController.handleBiographyUpdate);

// -------------------- Thumbnail Routes -------------------- //
router.get('/uploadThumbnail', ensureAuthenticated, backofficeController.thumbnailController.uploadThumbnail);
router.post('/uploadThumbnail', ensureAuthenticated, backofficeController.thumbnailController.addThumbnail);
router.get('/updateThumbnail/:id', ensureAuthenticated, backofficeController.thumbnailController.updateThumbnail);
router.post('/thumbnailUpdated', ensureAuthenticated, backofficeController.thumbnailController.handleThumbnailUpdate);
router.post('/deleteThumbnail/:id', ensureAuthenticated, backofficeController.thumbnailController.deleteThumbnail);

// -------------------- Project Routes -------------------- //
router.get('/uploadProject', ensureAuthenticated, backofficeController.projectController.uploadProject);
router.post('/uploadProject', ensureAuthenticated, backofficeController.projectController.addProject);
router.get('/updateProject/:id', ensureAuthenticated, backofficeController.projectController.updateProject);
router.post('/projectUpdated', ensureAuthenticated, backofficeController.projectController.handleProjectUpdate);
router.post('/deleteProject/:id', ensureAuthenticated, backofficeController.projectController.deleteProject);

// -------------------- S3 Upload Routes -------------------- //
// Presigned URL for direct browser -> S3 uploads (thumbnail + gallery files)
router.get('/presign', ensureAuthenticated, presign);

export default router;

import express from 'express';
import { TutorController } from './tutor.controller';

const router = express.Router();

router.post('/profile', TutorController.createProfile); 
router.get('/', TutorController.getTutors);
router.get('/categories', TutorController.getCategories);
router.get("/:id", TutorController.getTutorById);

export const TutorRoutes = router;
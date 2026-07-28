import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';
import { registerValidation, loginValidation, validate } from '../middleware/validateMiddleware.js';

const router = express.Router();

// Spread the array using ... registerValidation
router.post('/register', ...registerValidation, validate, registerUser);
router.post('/login', ...loginValidation, validate, loginUser);

export default router;
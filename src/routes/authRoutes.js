import express from "express";
import { login, signup, createUser, me } from "../controllers/authController.js";
import {
  authenticate,
  requireOfficer,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public
router.post("/login", login);
router.post("/signup", signup);

// Protected: only officer can create users (officer/staff/student)
router.post("/users", authenticate, requireOfficer, createUser);

// Get current user profile
router.get("/me", authenticate, me);

export default router;



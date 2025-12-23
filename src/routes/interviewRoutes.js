import express from "express";
import { updateRoundResultController } from "../controllers/interviewController.js";
import {
  authenticate,
  requireOfficerOrStaff,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Officer/Staff only: update round results, attendance, etc.
router.post(
  "/round-result",
  authenticate,
  requireOfficerOrStaff,
  updateRoundResultController
);

export default router;






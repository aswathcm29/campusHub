import express from "express";
import {
  getCurrentStudentPlacementSummaryController,
  getCompanySelectionRatioController,
  getRoundWiseRejectionTrendsController,
} from "../controllers/analyticsController.js";
import {
  authenticate,
  requireStudent,
  requireOfficerOrStaff,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student: see their own placement summary
router.get(
  "/student/my-summary",
  authenticate,
  requireStudent,
  getCurrentStudentPlacementSummaryController
);

// Officer/Staff: analytics
router.get(
  "/admin/company-selection-ratio",
  authenticate,
  requireOfficerOrStaff,
  getCompanySelectionRatioController
);

router.get(
  "/admin/round-rejection-trends",
  authenticate,
  requireOfficerOrStaff,
  getRoundWiseRejectionTrendsController
);

export default router;






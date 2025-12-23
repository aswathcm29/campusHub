import express from "express";
import {
  createStudentController,
  updateStudentController,
  getStudentController,
  listStudentsController,
  getMyStudentProfileController,
  createOrUpdateMyStudentProfileController,
} from "../controllers/studentController.js";
import {
  authenticate,
  requireOfficerOrStaff,
  requireStudent,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Officer/Staff routes - require authentication and officer/staff role
router.get("/", authenticate, requireOfficerOrStaff, listStudentsController);
router.get("/:id", authenticate, requireOfficerOrStaff, getStudentController);
router.post("/", authenticate, requireOfficerOrStaff, createStudentController);
router.put("/:id", authenticate, requireOfficerOrStaff, updateStudentController);

// Student profile management - require authentication and student role
router.get("/my-profile", authenticate, requireStudent, getMyStudentProfileController);
router.post("/my-profile", authenticate, requireStudent, createOrUpdateMyStudentProfileController);
router.put("/my-profile", authenticate, requireStudent, createOrUpdateMyStudentProfileController);

export default router;



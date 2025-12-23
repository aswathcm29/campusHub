import express from "express";
import {
  createCompanyController,
  listCompaniesController,
  createDriveController,
  publishDriveController,
  listDrivesOfficerStaffController,
  listDrivesForCurrentStudentController,
  registerForDriveController,
  unregisterFromDriveController,
  removeStudentFromDriveController,
  getRegistrationsByDriveIdController,
  approveStudentForDriveController,
  rejectStudentForDriveController,
} from "../controllers/driveController.js";
import {
  authenticate,
  requireOfficerOrStaff,
  requireStudent,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Officer/Staff: manage companies and drives
router.use("/admin", authenticate, requireOfficerOrStaff);

router.post("/admin/companies", createCompanyController);
router.get("/admin/companies", listCompaniesController);

router.post("/admin/drives", createDriveController);
router.post("/admin/drives/:id/publish", publishDriveController);
router.get("/admin/drives", listDrivesOfficerStaffController);
router.get("/admin/drives/:driveId/registrations", getRegistrationsByDriveIdController);
router.post("/admin/drives/:driveId/students/:studentId/approve", approveStudentForDriveController);
router.post("/admin/drives/:driveId/students/:studentId/reject", rejectStudentForDriveController);

// Student: view drives and eligibility
router.get(
  "/student/my-drives",
  authenticate,
  requireStudent,
  listDrivesForCurrentStudentController
);

router.post(
  "/student/register",
  authenticate,
  requireStudent,
  registerForDriveController
);

router.post(
  "/student/unregister",
  authenticate,
  requireStudent,
  unregisterFromDriveController
);

router.post(
  "/admin/remove-student",
  authenticate,
  requireOfficerOrStaff,
  removeStudentFromDriveController
);

export default router;



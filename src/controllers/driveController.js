import {
  createCompany,
  listCompanies,
  createDrive,
  publishDriveAndEvaluateEligibility,
  listDrivesForOfficerOrStaff,
  listDrivesForStudent,
  registerForDrive,
  unregisterFromDrive,
  removeStudentFromDrive,
  getRegistrationsByDriveId,
  approveStudentForDrive,
  rejectStudentForDrive,
} from "../services/driveService.js";
import { ROLES } from "../config/constants.js";
import { User } from "../models/User.js";
import { DriveRegistration } from "../models/DriveRegistration.js";

export const createCompanyController = async (req, res, next) => {
  try {
    const { name, role, packageAmount } = req.body;
    if (!name || !role || packageAmount === undefined) {
      return res
        .status(400)
        .json({ message: "name, role, and packageAmount are required" });
    }

    const company = await createCompany({ name, role, packageAmount });
    res.status(201).json(company);
  } catch (err) {
    next(err);
  }
};

export const listCompaniesController = async (req, res, next) => {
  try {
    const companies = await listCompanies();
    res.json(companies);
  } catch (err) {
    next(err);
  }
};

export const createDriveController = async (req, res, next) => {
  try {
    const { companyId, eligibilityCriteria, rounds } = req.body;
    if (
      !companyId ||
      !eligibilityCriteria ||
      eligibilityCriteria.minCgpa === undefined ||
      eligibilityCriteria.maxBacklogs === undefined ||
      !Array.isArray(eligibilityCriteria.allowedDepartments) ||
      eligibilityCriteria.allowedDepartments.length === 0
    ) {
      return res.status(400).json({
        message:
          "companyId and complete eligibilityCriteria (minCgpa, maxBacklogs, allowedDepartments[]) are required",
      });
    }

    const drive = await createDrive({ companyId, eligibilityCriteria, rounds });
    res.status(201).json(drive);
  } catch (err) {
    next(err);
  }
};

export const publishDriveController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const drive = await publishDriveAndEvaluateEligibility(id);
    res.json(drive);
  } catch (err) {
    next(err);
  }
};

export const listDrivesOfficerStaffController = async (req, res, next) => {
  try {
    const drives = await listDrivesForOfficerOrStaff();
    res.json(drives);
  } catch (err) {
    next(err);
  }
};

export const listDrivesForCurrentStudentController = async (
  req,
  res,
  next
) => {
  try {
    // Ensure this is a student; additional guard even though route middleware enforces role
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.studentId) {
      return res
        .status(400)
        .json({ message: "No linked student profile for this user" });
    }

    const drives = await listDrivesForStudent(user.studentId);
    res.json(drives);
  } catch (err) {
    next(err);
  }
};

export const registerForDriveController = async (req, res, next) => {
  try {
    const { driveId } = req.body;
    if (!driveId) {
      return res.status(400).json({ message: "driveId is required" });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.studentId) {
      return res
        .status(400)
        .json({ message: "No linked student profile for this user" });
    }

    // Simple registration - just mark as interested
    // Eligibility checking happens on officer side
    const registration = await DriveRegistration.findOneAndUpdate(
      { studentId: user.studentId, driveId },
      {
        studentId: user.studentId,
        driveId,
        eligibilityStatus: "NOT_EVALUATED",
        registered: true,
      },
      { upsert: true, new: true }
    );
    res.json(registration);
  } catch (err) {
    next(err);
  }
};

export const unregisterFromDriveController = async (req, res, next) => {
  try {
    const { driveId } = req.body;
    if (!driveId) {
      return res.status(400).json({ message: "driveId is required" });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.studentId) {
      return res
        .status(400)
        .json({ message: "No linked student profile for this user" });
    }

    const registration = await unregisterFromDrive({
      studentId: user.studentId,
      driveId,
    });
    res.json(registration);
  } catch (err) {
    next(err);
  }
};

export const removeStudentFromDriveController = async (req, res, next) => {
  try {
    const { driveId, studentId } = req.body;
    if (!driveId || !studentId) {
      return res.status(400).json({ message: "driveId and studentId are required" });
    }

    const result = await removeStudentFromDrive({
      studentId,
      driveId,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getRegistrationsByDriveIdController = async (req, res, next) => {
  try {
    const { driveId } = req.params;
    const registrations = await getRegistrationsByDriveId(driveId);
    res.json(registrations);
  } catch (err) {
    next(err);
  }
};

export const approveStudentForDriveController = async (req, res, next) => {
  try {
    const { driveId, studentId } = req.params;
    const result = await approveStudentForDrive(driveId, studentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const rejectStudentForDriveController = async (req, res, next) => {
  try {
    const { driveId, studentId } = req.params;
    const result = await rejectStudentForDrive(driveId, studentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};



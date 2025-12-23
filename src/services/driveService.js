import { Company } from "../models/Company.js";
import { Drive } from "../models/Drive.js";
import { DriveRegistration } from "../models/DriveRegistration.js";
import { Student } from "../models/Student.js";

export const buildIneligibilityReason = (student, criteria) => {
  const reasons = [];
  if (student.cgpa < criteria.minCgpa) {
    reasons.push(`CGPA ${student.cgpa} is below minimum ${criteria.minCgpa}`);
  }
  if (student.backlogs > criteria.maxBacklogs) {
    reasons.push(
      `Backlogs ${student.backlogs} exceed maximum ${criteria.maxBacklogs}`
    );
  }
  if (!criteria.allowedDepartments.includes(student.department)) {
    reasons.push(
      `Department ${student.department} not in allowed list (${criteria.allowedDepartments.join(
        ", "
      )})`
    );
  }
  return reasons.join("; ");
};

export const evaluateEligibilityForStudent = (student, criteria) => {
  const cgpaOk = student.cgpa >= criteria.minCgpa;
  const backlogsOk = student.backlogs <= criteria.maxBacklogs;
  const deptOk = criteria.allowedDepartments.includes(student.department);

  if (cgpaOk && backlogsOk && deptOk) {
    return { eligibilityStatus: "ELIGIBLE", ineligibilityReason: null };
  }

  return {
    eligibilityStatus: "INELIGIBLE",
    ineligibilityReason: buildIneligibilityReason(student, criteria),
  };
};

export const createCompany = async ({ name, role, packageAmount }) => {
  const company = await Company.create({
    name,
    role,
    package: packageAmount,
  });
  return company;
};

export const listCompanies = async () => {
  return Company.find().sort({ name: 1 });
};

export const createDrive = async ({ companyId, eligibilityCriteria, rounds }) => {
  const drive = await Drive.create({
    companyId,
    eligibilityCriteria,
    rounds,
    status: "DRAFT",
  });
  return drive;
};

export const publishDriveAndEvaluateEligibility = async (driveId) => {
  const drive = await Drive.findById(driveId);
  if (!drive) {
    const err = new Error("Drive not found");
    err.statusCode = 404;
    throw err;
  }

  // Fetch all students once; academic data is source of truth
  const students = await Student.find({});

  const bulkOps = students.map((student) => {
    const { eligibilityStatus, ineligibilityReason } =
      evaluateEligibilityForStudent(student, drive.eligibilityCriteria);

    return {
      updateOne: {
        filter: {
          studentId: student._id,
          driveId: drive._id,
        },
        update: {
          $set: {
            studentId: student._id,
            driveId: drive._id,
            eligibilityStatus,
            ineligibilityReason,
          },
        },
        upsert: true,
      },
    };
  });

  if (bulkOps.length > 0) {
    await DriveRegistration.bulkWrite(bulkOps);
  }

  drive.status = "PUBLISHED";
  await drive.save();

  return drive;
};

export const listDrivesForOfficerOrStaff = async () => {
  const drives = await Drive.find({})
    .populate("companyId")
    .sort({ createdAt: -1 });

  // Add registration count for each drive
  const drivesWithCounts = await Promise.all(
    drives.map(async (drive) => {
      const registrationCount = await DriveRegistration.countDocuments({
        driveId: drive._id,
        registered: true
      });

      return {
        ...drive.toObject(),
        registrations: registrationCount
      };
    })
  );

  return drivesWithCounts;
};

export const listDrivesForStudent = async (studentId) => {
  // Get the student data
  const student = await Student.findById(studentId);
  if (!student) {
    throw new Error("Student not found");
  }

  // Get all published drives
  const publishedDrives = await Drive.find({ status: "PUBLISHED" })
    .populate("companyId")
    .sort({ createdAt: -1 });

  // Get existing registrations for this student
  const existingRegistrations = await DriveRegistration.find({ studentId });

  // Create a map of driveId to registration
  const registrationMap = new Map();
  existingRegistrations.forEach(reg => {
    registrationMap.set(reg.driveId.toString(), reg);
  });

  // Return all published drives with registration info and eligibility evaluation
  return publishedDrives.map(drive => {
    const registration = registrationMap.get(drive._id.toString());
    if (registration) {
      return {
        _id: registration._id,
        driveId: drive,
        studentId: registration.studentId,
        eligibilityStatus: registration.eligibilityStatus,
        ineligibilityReason: registration.ineligibilityReason,
        registered: registration.registered,
        interviewProgress: registration.interviewProgress,
      };
    } else {
      // No registration yet, evaluate eligibility now
      const { eligibilityStatus, ineligibilityReason } = evaluateEligibilityForStudent(student, drive.eligibilityCriteria);
      return {
        _id: null,
        driveId: drive,
        studentId: studentId,
        eligibilityStatus: eligibilityStatus,
        ineligibilityReason: ineligibilityReason,
        registered: false,
        interviewProgress: [],
      };
    }
  });
};

export const registerForDrive = async ({ studentId, driveId }) => {
  const drive = await Drive.findById(driveId);
  if (!drive) {
    const err = new Error("Drive not found");
    err.statusCode = 404;
    throw err;
  }
  if (drive.status !== "PUBLISHED") {
    const err = new Error("Drive is not open for registration");
    err.statusCode = 400;
    throw err;
  }

  // Get student data for eligibility check
  const student = await Student.findById(studentId);
  if (!student) {
    const err = new Error("Student profile not found");
    err.statusCode = 400;
    throw err;
  }

  // Check eligibility
  const { eligibilityStatus, ineligibilityReason } = evaluateEligibilityForStudent(student, drive.eligibilityCriteria);

  if (eligibilityStatus !== "ELIGIBLE") {
    const err = new Error("You are not eligible for this drive");
    err.statusCode = 403;
    throw err;
  }

  // Create or update registration
  const registration = await DriveRegistration.findOneAndUpdate(
    { studentId, driveId },
    {
      studentId,
      driveId,
      eligibilityStatus,
      ineligibilityReason,
      registered: true,
    },
    { upsert: true, new: true }
  );

  return registration;
};

export const unregisterFromDrive = async ({ studentId, driveId }) => {
  const drive = await Drive.findById(driveId);
  if (!drive) {
    const err = new Error("Drive not found");
    err.statusCode = 404;
    throw err;
  }

  const registration = await DriveRegistration.findOne({ studentId, driveId });
  if (!registration) {
    const err = new Error("Registration not found");
    err.statusCode = 404;
    throw err;
  }

  // Check if student has already started interviews
  if (registration.interviewProgress && registration.interviewProgress.length > 0) {
    const err = new Error("Cannot unregister from drive with active interview progress");
    err.statusCode = 400;
    throw err;
  }

  registration.registered = false;
  await registration.save();
  return registration;
};

export const removeStudentFromDrive = async ({ studentId, driveId }) => {
  const registration = await DriveRegistration.findOne({ studentId, driveId });
  if (!registration) {
    const err = new Error("Registration not found");
    err.statusCode = 404;
    throw err;
  }

  // Only allow removal if student hasn't started interviews or if forced
  if (registration.interviewProgress && registration.interviewProgress.length > 0) {
    const err = new Error("Cannot remove student with active interview progress");
    err.statusCode = 400;
    throw err;
  }

  await DriveRegistration.findOneAndDelete({ studentId, driveId });
  return { message: "Student removed from drive" };
};

export const getRegistrationsByDriveId = async (driveId) => {
  const drive = await Drive.findById(driveId);
  if (!drive) {
    const err = new Error("Drive not found");
    err.statusCode = 404;
    throw err;
  }

  const registrations = await DriveRegistration.find({ driveId })
    .populate("studentId")
    .populate({
      path: "driveId",
      populate: { path: "companyId" },
    })
    .sort({ createdAt: -1 });

  return registrations;
};

export const approveStudentForDrive = async (driveId, studentId) => {
  const registration = await DriveRegistration.findOne({ driveId, studentId });
  if (!registration) {
    const err = new Error("Student registration not found");
    err.statusCode = 404;
    throw err;
  }

  registration.eligibilityStatus = "APPROVED";
  await registration.save();

  return { message: "Student approved for drive", registration };
};

export const rejectStudentForDrive = async (driveId, studentId) => {
  const registration = await DriveRegistration.findOne({ driveId, studentId });
  if (!registration) {
    const err = new Error("Student registration not found");
    err.statusCode = 404;
    throw err;
  }

  registration.eligibilityStatus = "REJECTED";
  await registration.save();

  return { message: "Student rejected for drive", registration };
};



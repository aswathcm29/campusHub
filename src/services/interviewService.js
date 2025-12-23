import { Drive } from "../models/Drive.js";
import { DriveRegistration } from "../models/DriveRegistration.js";
import { Student } from "../models/Student.js";

export const updateRoundResult = async ({
  driveId,
  studentId,
  roundOrder,
  status,
}) => {
  const drive = await Drive.findById(driveId);
  if (!drive) {
    const err = new Error("Drive not found");
    err.statusCode = 404;
    throw err;
  }

  const roundDef = drive.rounds.find((r) => r.order === roundOrder);
  if (!roundDef) {
    const err = new Error("Round not found for this drive");
    err.statusCode = 400;
    throw err;
  }

  const registration = await DriveRegistration.findOne({
    driveId,
    studentId,
  });
  if (!registration || !registration.registered) {
    const err = new Error("Student is not registered for this drive");
    err.statusCode = 400;
    throw err;
  }

  // Update or insert this round result
  const existingIndex = registration.interviewProgress.findIndex(
    (r) => r.roundOrder === roundOrder
  );
  const roundEntry = {
    roundOrder,
    roundName: roundDef.name,
    status,
    updatedAt: new Date(),
  };

  if (existingIndex >= 0) {
    registration.interviewProgress[existingIndex] = roundEntry;
  } else {
    registration.interviewProgress.push(roundEntry);
  }

  await registration.save();

  // Auto-progress logic is implicit: frontend can determine next round by last CLEARED
  await recalculateStudentPlacementStats(studentId);

  return registration;
};

export const recalculateStudentPlacementStats = async (studentId) => {
  const regs = await DriveRegistration.find({
    studentId,
  });

  let drivesAttended = 0;
  let roundsCleared = 0;
  let offersReceived = 0;

  for (const reg of regs) {
    if (reg.registered) {
      drivesAttended += 1;
    }
    roundsCleared += reg.interviewProgress.filter(
      (r) => r.status === "CLEARED"
    ).length;

    // Offer heuristic: if any round has CLEARED in the last round order
    if (reg.interviewProgress.length > 0) {
      const maxOrder = Math.max(
        ...reg.interviewProgress.map((r) => r.roundOrder)
      );
      const lastRound = reg.interviewProgress.find(
        (r) => r.roundOrder === maxOrder
      );
      if (lastRound && lastRound.status === "CLEARED") {
        offersReceived += 1;
      }
    }
  }

  await Student.findByIdAndUpdate(studentId, {
    $set: {
      "placementStats.drivesAttended": drivesAttended,
      "placementStats.roundsCleared": roundsCleared,
      "placementStats.offersReceived": offersReceived,
    },
  });
};






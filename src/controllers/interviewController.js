import { updateRoundResult } from "../services/interviewService.js";

export const updateRoundResultController = async (req, res, next) => {
  try {
    const { driveId, studentId, roundOrder, status } = req.body;
    if (!driveId || !studentId || roundOrder === undefined || !status) {
      return res.status(400).json({
        message: "driveId, studentId, roundOrder, and status are required",
      });
    }
    if (!["CLEARED", "REJECTED", "ABSENT", "PENDING"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const registration = await updateRoundResult({
      driveId,
      studentId,
      roundOrder,
      status,
    });

    res.json(registration);
  } catch (err) {
    next(err);
  }
};






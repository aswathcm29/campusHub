import {
  getStudentPlacementSummary,
  getCompanySelectionRatio,
  getRoundWiseRejectionTrends,
} from "../services/analyticsService.js";
import { User } from "../models/User.js";
import { ROLES } from "../config/constants.js";

export const getCurrentStudentPlacementSummaryController = async (
  req,
  res,
  next
) => {
  try {
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.studentId) {
      return res
        .status(400)
        .json({ message: "No linked student profile for this user" });
    }

    const summary = await getStudentPlacementSummary(user.studentId);
    res.json(summary);
  } catch (err) {
    next(err);
  }
};

export const getCompanySelectionRatioController = async (req, res, next) => {
  try {
    const data = await getCompanySelectionRatio();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getRoundWiseRejectionTrendsController = async (
  req,
  res,
  next
) => {
  try {
    const data = await getRoundWiseRejectionTrends();
    res.json(data);
  } catch (err) {
    next(err);
  }
};






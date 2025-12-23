import mongoose from "mongoose";
import { DriveRegistration } from "../models/DriveRegistration.js";
import { Drive } from "../models/Drive.js";

export const getStudentPlacementSummary = async (studentId) => {
  const regs = await DriveRegistration.aggregate([
    { $match: { studentId: new mongoose.Types.ObjectId(studentId) } },
    {
      $lookup: {
        from: "drives",
        localField: "driveId",
        foreignField: "_id",
        as: "drive",
      },
    },
    { $unwind: "$drive" },
    {
      $lookup: {
        from: "companies",
        localField: "drive.companyId",
        foreignField: "_id",
        as: "company",
      },
    },
    { $unwind: "$company" },
  ]);

  return regs;
};

export const getCompanySelectionRatio = async () => {
  // A student is considered selected if their last recorded round is CLEARED
  const pipeline = [
    {
      $unwind: "$interviewProgress",
    },
    {
      $group: {
        _id: {
          driveId: "$driveId",
          studentId: "$studentId",
        },
        lastRoundOrder: { $max: "$interviewProgress.roundOrder" },
      },
    },
    {
      $lookup: {
        from: "driveregistrations",
        let: {
          driveId: "$_id.driveId",
          studentId: "$_id.studentId",
          lastRoundOrder: "$lastRoundOrder",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$driveId", "$$driveId"] },
                  { $eq: ["$studentId", "$$studentId"] },
                ],
              },
            },
          },
          { $unwind: "$interviewProgress" },
          {
            $match: {
              $expr: {
                $eq: ["$interviewProgress.roundOrder", "$$lastRoundOrder"],
              },
            },
          },
        ],
        as: "lastRoundDoc",
      },
    },
    { $unwind: "$lastRoundDoc" },
    {
      $project: {
        driveId: "$_id.driveId",
        studentId: "$_id.studentId",
        lastStatus: "$lastRoundDoc.interviewProgress.status",
      },
    },
    {
      $group: {
        _id: "$driveId",
        totalStudents: { $sum: 1 },
        selectedCount: {
          $sum: {
            $cond: [{ $eq: ["$lastStatus", "CLEARED"] }, 1, 0],
          },
        },
      },
    },
    {
      $lookup: {
        from: "drives",
        localField: "_id",
        foreignField: "_id",
        as: "drive",
      },
    },
    { $unwind: "$drive" },
    {
      $lookup: {
        from: "companies",
        localField: "drive.companyId",
        foreignField: "_id",
        as: "company",
      },
    },
    { $unwind: "$company" },
    {
      $project: {
        _id: 0,
        driveId: "$drive._id",
        companyName: "$company.name",
        role: "$company.role",
        totalStudents: 1,
        selectedCount: 1,
        selectionRatio: {
          $cond: [
            { $eq: ["$totalStudents", 0] },
            0,
            { $divide: ["$selectedCount", "$totalStudents"] },
          ],
        },
      },
    },
  ];

  return DriveRegistration.aggregate(pipeline);
};

export const getRoundWiseRejectionTrends = async () => {
  const pipeline = [
    { $unwind: "$interviewProgress" },
    {
      $group: {
        _id: "$interviewProgress.roundName",
        total: { $sum: 1 },
        rejected: {
          $sum: {
            $cond: [{ $eq: ["$interviewProgress.status", "REJECTED"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        roundName: "$_id",
        total,
        rejected,
        rejectionRatio: {
          $cond: [
            { $eq: ["$total", 0] },
            0,
            { $divide: ["$rejected", "$total"] },
          ],
        },
      },
    },
  ];

  return DriveRegistration.aggregate(pipeline);
};






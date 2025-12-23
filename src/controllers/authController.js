import { loginUser, registerUser } from "../services/authService.js";
import { ROLES } from "../config/constants.js";

// For now, expose login; registration can be restricted or seeded separately.

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const result = await loginUser({ email, password });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// Public signup endpoint (defaults to STUDENT role)
export const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    // Default to STUDENT role if not specified
    const userRole = role || "STUDENT";

    const user = await registerUser({
      name,
      email,
      password,
      role: userRole,
      studentId: null, // Will be auto-linked on login if student record exists
    });

    // Auto-login after signup
    const result = await loginUser({ email, password });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

// Optional: admin-only user creation endpoint; we'll wire role checks at route level
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, studentId } = req.body;
    if (!name || !email || !password || !role) {
      return res
        .status(400)
        .json({ message: "Name, email, password, and role are required" });
    }

    const user = await registerUser({
      name,
      email,
      password,
      role,
      studentId,
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId,
    });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    const { User } = await import("../models/User.js");
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // For students, auto-link to existing student record if not already linked
    if (user.role === "STUDENT" && !user.studentId) {
      const { Student } = await import("../models/Student.js");
      const existingStudent = await Student.findOne({ email: user.email });

      if (existingStudent) {
        user.studentId = existingStudent._id;
        await user.save();
      }
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId,
    });
  } catch (err) {
    next(err);
  }
};



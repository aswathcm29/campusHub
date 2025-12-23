import { verifyToken } from "../services/authService.js";
import { ROLES } from "../config/constants.js";

export const authenticate = (req, res, next) => {
  console.log('Authenticating request:', req.method, req.path);
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.log('Authorization header missing for:', req.method, req.path);
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];
  console.log('Token received:', token ? 'present' : 'empty');

  try {
    const payload = verifyToken(token);
    console.log('JWT payload:', { sub: payload.sub, role: payload.role, email: payload.email });
    req.user = {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    };
    console.log('Authenticated user:', req.user);
    console.log('Proceeding to next middleware for:', req.method, req.path);
    next();
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    console.log('Authorize middleware called for:', req.method, req.path, 'with roles:', allowedRoles);
    if (!req.user) {
      console.log('No user found in authorize middleware');
      return res.status(401).json({ message: "Not authenticated" });
    }

    console.log('Authorization check:', {
      userRole: req.user.role,
      allowedRoles: allowedRoles,
      hasAccess: allowedRoles.includes(req.user.role)
    });

    if (!allowedRoles.includes(req.user.role)) {
      console.log('Access denied for user:', req.user.email, 'with role:', req.user.role);
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }

    next();
  };

// Common helpers for clarity
export const requireOfficer = authorize(ROLES.PLACEMENT_OFFICER);
export const requireOfficerOrStaff = authorize(
  ROLES.PLACEMENT_OFFICER,
  ROLES.PLACEMENT_STAFF
);
export const requireStudent = (req, res, next) => {
  console.log('Checking student role for user:', req.user);
  return authorize(ROLES.STUDENT)(req, res, next);
};



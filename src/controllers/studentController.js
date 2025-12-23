import {
  createStudent,
  updateStudent,
  getStudentById,
  getStudentByEmail,
  listStudents,
} from "../services/studentService.js";

export const createStudentController = async (req, res, next) => {
  try {
    const { name, rollNumber, email, department, cgpa, backlogs, skills } =
      req.body;

    if (!name || !rollNumber || !department || cgpa === undefined || backlogs === undefined) {
      return res.status(400).json({
        message:
          "name, rollNumber, department, cgpa, and backlogs are required",
      });
    }

    const student = await createStudent({
      name,
      rollNumber,
      email,
      department,
      cgpa,
      backlogs,
      skills,
    });

    res.status(201).json(student);
  } catch (err) {
    next(err);
  }
};

export const updateStudentController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const student = await updateStudent(id, updates);
    res.json(student);
  } catch (err) {
    next(err);
  }
};

export const getStudentController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await getStudentById(id);
    res.json(student);
  } catch (err) {
    next(err);
  }
};

export const listStudentsController = async (req, res, next) => {
  try {
    const { department, search } = req.query;
    const students = await listStudents({ department, search });
    res.json(students);
  } catch (err) {
    next(err);
  }
};

export const getMyStudentProfileController = async (req, res, next) => {
  try {
    const { User } = await import("../models/User.js");
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    console.log('Fetching profile for user:', user.email);

    // Find student by email (using the logged-in user's email)
    const student = await getStudentByEmail(user.email);
    console.log('Found student:', student ? student._id : 'null');

    if (!student) {
      console.log('Student profile not set up yet for user:', user.email);
      return res.status(404).json({ message: "Student profile not set up yet" });
    }

    res.json(student);
  } catch (err) {
    console.error('Error in getMyStudentProfileController:', err);
    next(err);
  }
};

export const createOrUpdateMyStudentProfileController = async (req, res, next) => {
  try {
    const { User } = await import("../models/User.js");
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, rollNumber, email, department, cgpa, backlogs, skills } = req.body;

    console.log('Creating/updating profile for user:', user.email, 'with data:', { name, rollNumber, email, department, cgpa, backlogs, skills });

    if (!name || !rollNumber || !department || cgpa === undefined || backlogs === undefined) {
      return res.status(400).json({
        message: "name, rollNumber, department, cgpa, and backlogs are required"
      });
    }

    let student;

    // Check if student already exists by email
    const existingStudent = await getStudentByEmail(user.email);

    if (existingStudent) {
      console.log('Updating existing student profile:', existingStudent._id);
      // Update existing student profile (using the existing student's ID)
      student = await updateStudent(existingStudent._id, {
        name,
        rollNumber,
        email: user.email, // Ensure email matches user's email
        department,
        cgpa: parseFloat(cgpa),
        backlogs: parseInt(backlogs),
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []),
      });
      console.log('Updated student:', student);
    } else {
      console.log('Creating new student profile');
      // Create new student profile
      student = await createStudent({
        name,
        rollNumber,
        email: user.email, // Use user's email as the student email
        department,
        cgpa: parseFloat(cgpa),
        backlogs: parseInt(backlogs),
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []),
      });
      console.log('Created student:', student);

      // Link student to user for future reference
      user.studentId = student._id;
      await user.save();
      console.log('Linked student to user');
    }

    res.json(student);
  } catch (err) {
    console.error('Error in createOrUpdateMyStudentProfileController:', err);
    next(err);
  }
};



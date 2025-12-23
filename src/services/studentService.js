import { Student } from "../models/Student.js";

export const createStudent = async (data) => {
  const { rollNumber } = data;

  const existing = await Student.findOne({ rollNumber });
  if (existing) {
    const err = new Error("Student with this roll number already exists");
    err.statusCode = 409;
    throw err;
  }

  const student = await Student.create(data);
  return student;
};

export const updateStudent = async (studentId, updates) => {
  // Academic fields are the source of truth; only officer/staff can call this.
  const allowedFields = [
    "name",
    "rollNumber",
    "email",
    "department",
    "cgpa",
    "backlogs",
    "skills",
  ];

  const toSet = {};
  for (const key of allowedFields) {
    if (updates[key] !== undefined) {
      toSet[key] = updates[key];
    }
  }

  const student = await Student.findByIdAndUpdate(
    studentId,
    { $set: toSet },
    { new: true }
  );

  if (!student) {
    const err = new Error("Student not found");
    err.statusCode = 404;
    throw err;
  }

  return student;
};

export const getStudentById = async (id) => {
  const student = await Student.findById(id);
  if (!student) {
    const err = new Error("Student not found");
    err.statusCode = 404;
    throw err;
  }
  return student;
};

export const getStudentByEmail = async (email) => {
  const student = await Student.findOne({ email });
  return student; // Return null if not found (no error thrown)
};

export const listStudents = async ({ department, search }) => {
  const filter = {};
  if (department) {
    filter.department = department;
  }
  if (search) {
    filter.$or = [
      { name: new RegExp(search, "i") },
      { rollNumber: new RegExp(search, "i") },
    ];
  }

  const students = await Student.find(filter).sort({ rollNumber: 1 });
  return students;
};




import { useState } from "react";

const COURSES = [
    "Computer Science",
    "Software Engineering",
    "Computer Engineering",
    "Information Technology",
    "Data Science",
];

function StudentForm({ students, setStudents }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        age: "",
        course: "",
    });

    const [errors, setErrors] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Generate the next Student ID
    const generateStudentID = () => {
        const highestNumber = students.reduce((max, student) => {
            const match = student.studentID?.match(/^EDU(\d+)$/);
            const number = match ? Number(match[1]) : 0;
            return Math.max(max, number);
        }, 0);

        return `EDU${String(highestNumber + 1).padStart(3, "0")}`;
    };

    // Name and Age validation
    const validateForm = () => {
        const newErrors = {};

        const namePattern = /^[\p{L}\p{M}\s.'-]+$/u;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // Name validation
        if (!formData.name.trim()) {
            newErrors.name = "Student name is required";
        } else if (!namePattern.test(formData.name.trim())) {
            newErrors.name = "Name must contain letters only";
        }

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailPattern.test(formData.email.trim())) {
            newErrors.email = "Enter a valid email address";
        } else {
            const duplicateEmail = students.some(
                (student) =>
                    student.email?.toLowerCase() ===
                        formData.email.trim().toLowerCase() &&
                    student.id !== editingId
            );

            if (duplicateEmail) {
                newErrors.email = "This email is already registered";
            }
        }

        // Age validation
        if (formData.age === "") {
            newErrors.age = "Age is required";
        } else {
            const age = Number(formData.age);

            if (!Number.isInteger(age)) {
                newErrors.age = "Age must be a whole number";
            } else if (age < 1 || age > 120) {
                newErrors.age = "Age must be between 1 and 120";
            }
        }

        // Course validation
        if (!formData.course) {
            newErrors.course = "Please select a course";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: "",
            }));
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            age: "",
            course: "",
        });

        setErrors({});
        setEditingId(null);
    };

    

// Add or update student using Backend API
const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    const studentData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        age: Number(formData.age),
        course: formData.course,
    };

    try {
        const url =
            editingId !== null
                ? `http://localhost:5000/api/students/${editingId}`
                : "http://localhost:5000/api/students";

        const response = await fetch(url, {
            method: editingId !== null ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(studentData),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed");
        }

        // Reload students from MySQL database
        const studentsResponse = await fetch(
            "http://localhost:5000/api/students"
        );

        if (!studentsResponse.ok) {
            throw new Error("Failed to refresh student records");
        }

        const updatedStudents = await studentsResponse.json();
        setStudents(updatedStudents);

        alert(
            editingId !== null
                ? "Student updated successfully!"
                : "Student registered successfully!"
        );

        resetForm();

    } catch (error) {
        console.error("Error:", error);
        alert(error.message);
    }
};

    // Edit student
    const handleEdit = (student) => {
        setFormData({
            name: student.name || "",
            email: student.email || "",
            age: String(student.age ?? ""),
            course: student.course || "",
        });

        setEditingId(student.id);
        setErrors({});

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/students/${id}`,
            {
                method: "DELETE",
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        const studentsResponse = await fetch(
            "http://localhost:5000/api/students"
        );

        if (!studentsResponse.ok) {
            throw new Error("Failed to refresh student records");
        }

        const updatedStudents = await studentsResponse.json();
        setStudents(updatedStudents);

        if (editingId === id) {
            resetForm();
        }

        alert("Student deleted successfully!");

    } catch (error) {
        console.error("Error:", error);
        alert(error.message);
    }
};
    // Search students
    const filteredStudents = students.filter((student) => {
        const search = searchTerm.toLowerCase();

        return (
            student.studentID?.toLowerCase().includes(search) ||
            student.name?.toLowerCase().includes(search) ||
            student.email?.toLowerCase().includes(search) ||
            student.course?.toLowerCase().includes(search)
        );
    });

    return (
        <div className="student-management">

            {/* Student Registration Form */}
            <div className="form-container">

                <h2>
                    {editingId !== null
                        ? "Update Student"
                        : "Student Registration"}
                </h2>

                <form onSubmit={handleSubmit} noValidate>

                    {/* Student ID */}
                    <div className="form-group">
                        <label>Student ID</label>

                        <input
                            type="text"
                            value={
                                editingId !== null
                                    ? students.find(
                                          (s) => s.id === editingId
                                      )?.studentID || ""
                                    : generateStudentID()
                            }
                            readOnly
                            className="readonly-input"
                        />
                    </div>

                    {/* Student Name */}
                    <div className="form-group">
                        <label>Student Name</label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter student name"
                            autoComplete="name"
                        />

                        {errors.name && (
                            <small className="error">
                                {errors.name}
                            </small>
                        )}
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter email address"
                            autoComplete="email"
                        />

                        {errors.email && (
                            <small className="error">
                                {errors.email}
                            </small>
                        )}
                    </div>

                    {/* Age */}
                    <div className="form-group">
                        <label>Age</label>

                        <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleChange}
                            placeholder="Enter age (1-120)"
                            min="1"
                            max="120"
                            step="1"
                        />

                        {errors.age && (
                            <small className="error">
                                {errors.age}
                            </small>
                        )}
                    </div>

                    {/* Course */}
                    <div className="form-group">
                        <label>Course</label>

                        <select
                            name="course"
                            value={formData.course}
                            onChange={handleChange}
                        >
                            <option value="">
                                Select Course
                            </option>

                            {COURSES.map((course) => (
                                <option key={course} value={course}>
                                    {course}
                                </option>
                            ))}
                        </select>

                        {errors.course && (
                            <small className="error">
                                {errors.course}
                            </small>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="form-buttons">

                        <button type="submit">
                            {editingId !== null
                                ? "Update Student"
                                : "Register Student"}
                        </button>

                        <button
                            type="button"
                            className="reset-btn"
                            onClick={resetForm}
                        >
                            Reset
                        </button>

                    </div>

                </form>
            </div>

            {/* Student List */}
            <div className="student-list-container">

                <h2>Registered Students</h2>

                {/* Search */}
                <div className="search-container">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                        placeholder="Search by ID, name, email or course..."
                    />
                </div>

                <p className="student-count">
                    Total Students: {students.length}
                </p>

                {/* Table */}
                <div className="table-container">

                    <table className="student-table">

                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Age</th>
                                <th>Course</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <tr key={student.id}>

                                        <td>
                                            {student.studentID || "—"}
                                        </td>

                                        <td>
                                            <div className="student-info">
                                                <div className="student-avatar">
                                                    {student.name
                                                        ?.charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <span>{student.name}</span>
                                            </div>
                                        </td>

                                        <td>{student.email}</td>

                                        <td>{student.age}</td>

                                        <td>{student.course}</td>

                                        <td>
                                            <button
                                                type="button"
                                                className="edit-btn"
                                                onClick={() =>
                                                    handleEdit(student)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-btn"
                                                onClick={() =>
                                                    handleDelete(student.id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>

                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6">
                                        <p className="no-data">
                                            {searchTerm
                                                ? "No matching students found."
                                                : "No students registered yet."}
                                        </p>
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>
            </div>

        </div>
    );
}

export default StudentForm;

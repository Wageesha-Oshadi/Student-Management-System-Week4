
const express = require('express');
const router = express.Router();

const db = require('../config/db');

// Register a New Student
router.post('/', (req, res) => {
    const { name, email, age, course } = req.body;

    const sql = `
        INSERT INTO students (name, email, age, course)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, age, course], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error registering student',
                error: err.message
            });
        }

        db.displayStudents();

        res.status(201).json({
            message: 'Student registered successfully!',
            studentId: result.insertId
        });
    });
});

// Get All Students
router.get('/', (req, res) => {

    db.query(
    'SELECT DATABASE() AS databaseName, COUNT(*) AS total FROM students',
    (err, result) => {
        if (!err) {
            console.log('API Database Check:', result[0]);
        }
    }
);
    const sql = `
        SELECT
            id,
            CONCAT('EDU', LPAD(id, 3, '0')) AS studentID,
            name,
            email,
            age,
            course,
            registered_at AS registeredAt
        FROM students
        ORDER BY id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Error retrieving students',
                error: err.message
            });
        }

        res.status(200).json(results);
    });
});

// Update Student Details
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { name, email, age, course } = req.body;

    const sql = `
        UPDATE students
        SET name = ?, email = ?, age = ?, course = ?
        WHERE id = ?
    `;

    db.query(sql, [name, email, age, course, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error updating student',
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        db.displayStudents();

        res.status(200).json({
            message: 'Student updated successfully!'
        });
    });
});

// Delete Student
router.delete('/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM students WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error deleting student',
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        db.displayStudents();

        res.status(200).json({
            message: 'Student deleted successfully!'
        });
    });
});

// Delete All Students
router.delete('/', (req, res) => {
    const sql = 'DELETE FROM students';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error deleting all students',
                error: err.message
            });
        }

        db.displayStudents();

        res.status(200).json({
            message: 'All student records deleted successfully!'
        });
    });
});

module.exports = router;

function examRoutes(app, conn) {
    // Gets the user's exams and quizzes
    app.get("/exams", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;

        let sql = `
            SELECT exams.*, courses.course_code, courses.course_name
            FROM exams
            LEFT JOIN courses ON exams.course_id = courses.course_id
            WHERE exams.user_id = ?
        `;

        conn.query(sql, [user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not load exams.");
            }

            res.json(result);
        });
    });

    // Adds an exam or quiz
    app.post("/exams", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let exam_name = req.body.exam_name;
        let course_id = req.body.course_id || null;
        let exam_date = req.body.exam_date || null;
        let exam_type = req.body.exam_type;

        if (!exam_name || !exam_type) {
            return res.status(400).send("Exam name and type are required.");
        }

        if (exam_type !== "Exam" && exam_type !== "Quiz") {
            return res.status(400).send("Invalid exam type.");
        }

        // Saves the exam or quiz
        function insertExam() {
            let sql = `
                INSERT INTO exams (user_id, course_id, exam_name, exam_date, exam_type)
                VALUES (?, ?, ?, ?, ?)
            `;

            conn.query(sql, [user_id, course_id, exam_name, exam_date, exam_type], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add exam.");
                }

                res.send("Exam or quiz added successfully!");
            });
        }

        // Checks if the selected course belongs to the user
        if (course_id) {
            let checkSql = "SELECT * FROM courses WHERE course_id = ? AND user_id = ?";

            conn.query(checkSql, [course_id, user_id], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add exam.");
                }

                if (result.length === 0) {
                    return res.status(400).send("Invalid course.");
                }

                insertExam();
            });
        } else {
            insertExam();
        }
    });

    // Deletes an exam or quiz
    app.delete("/exams/:id", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let exam_id = req.params.id;
        let sql = "DELETE FROM exams WHERE exam_id = ? AND user_id = ?";

        conn.query(sql, [exam_id, user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not delete exam.");
            }

            if (result.affectedRows === 0) {
                return res.status(404).send("Exam or quiz not found.");
            }

            res.send("Exam or quiz deleted successfully!");
        });
    });
}

module.exports = examRoutes;
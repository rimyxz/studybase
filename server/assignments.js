function assignmentRoutes(app, conn) {
    // Gets the user's assignments
    app.get("/assignments", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;

        let sql = `
            SELECT assignments.*, courses.course_code, courses.course_name
            FROM assignments
            LEFT JOIN courses ON assignments.course_id = courses.course_id
            WHERE assignments.user_id = ?
        `;

        conn.query(sql, [user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not load assignments.");
            }

            res.json(result);
        });
    });

    // Adds an assignment
    app.post("/assignments", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let assignment_name = req.body.assignment_name;
        let course_id = req.body.course_id || null;
        let due_date = req.body.due_date || null;

        if (!assignment_name) {
            return res.status(400).send("Assignment name is required.");
        }

        // Checks if the selected course belongs to the user
        if (course_id) {
            let checkSql = "SELECT * FROM courses WHERE course_id = ? AND user_id = ?";

            conn.query(checkSql, [course_id, user_id], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add assignment.");
                }

                if (result.length === 0) {
                    return res.status(400).send("Invalid course.");
                }

                insertAssignment();
            });
        } else {
            insertAssignment();
        }

        // Saves the assignment
        function insertAssignment() {
            let sql = `
                INSERT INTO assignments (user_id, course_id, assignment_name, due_date)
                VALUES (?, ?, ?, ?)
            `;

            conn.query(sql, [user_id, course_id, assignment_name, due_date], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add assignment.");
                }

                res.send("Assignment added successfully!");
            });
        }
    });

    // Deletes an assignment
    app.delete("/assignments/:id", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let assignment_id = req.params.id;

        let sql = "DELETE FROM assignments WHERE assignment_id = ? AND user_id = ?";

        conn.query(sql, [assignment_id, user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not delete assignment.");
            }

            if (result.affectedRows === 0) {
                return res.status(404).send("Assignment not found.");
            }

            res.send("Assignment deleted successfully!");
        });
    });
}

module.exports = assignmentRoutes;
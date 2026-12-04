function courseRoutes(app, conn) {
    // Gets the user's courses
    app.get("/courses", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let sql = "SELECT * FROM courses WHERE user_id = ?";

        conn.query(sql, [user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not get courses.");
            }

            res.json(result);
        });
    });

    // Adds a course
    app.post("/courses", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let course_code = req.body.course_code;
        let course_name = req.body.course_name;

        if (!course_code || !course_name) {
            return res.status(400).send("Course code and name are required.");
        }

        let sql = "INSERT INTO courses (user_id, course_code, course_name) VALUES (?, ?, ?)";

        conn.query(sql, [user_id, course_code, course_name], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not add course.");
            }

            res.send("Course added successfully!");
        });
    });

    // Deletes a course
    app.delete("/courses/:id", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let course_id = req.params.id;
        let sql = "DELETE FROM courses WHERE course_id = ? AND user_id = ?";

        conn.query(sql, [course_id, user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not delete course.");
            }

            if (result.affectedRows === 0) {
                return res.status(404).send("Course not found.");
            }

            res.send("Course deleted successfully!");
        });
    });
}

module.exports = courseRoutes;
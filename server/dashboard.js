function dashboardRoutes(app, conn) {
    // Gets the information for the Dashboard
    app.get("/dashboard", async function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;

        try {
            // Gets the total number of courses
            let [courses] = await conn.promise().query(
                "SELECT COUNT(*) AS total FROM courses WHERE user_id = ?", [user_id]
            );

            // Gets upcoming assignments
            let [assignments] = await conn.promise().query(`
                SELECT assignments.*, courses.course_code, courses.course_name
                FROM assignments
                LEFT JOIN courses ON assignments.course_id = courses.course_id
                WHERE assignments.user_id = ? AND assignments.due_date >= CURDATE()
                ORDER BY assignments.due_date ASC
                LIMIT 5
            `, [user_id]);

            // Gets upcoming exams and quizzes
            let [exams] = await conn.promise().query(`
                SELECT exams.*, courses.course_code, courses.course_name
                FROM exams
                LEFT JOIN courses ON exams.course_id = courses.course_id
                WHERE exams.user_id = ? AND exams.exam_date >= CURDATE()
                ORDER BY exams.exam_date ASC
                LIMIT 5
            `, [user_id]);

            // Gets recently added notes
            let [notes] = await conn.promise().query(`
                SELECT notes.*, courses.course_code, courses.course_name
                FROM notes
                LEFT JOIN courses ON notes.course_id = courses.course_id
                WHERE notes.user_id = ?
                ORDER BY notes.note_id DESC
                LIMIT 5
            `, [user_id]);

            // Gets recently added resources
            let [resources] = await conn.promise().query(`
                SELECT resources.*, courses.course_code, courses.course_name
                FROM resources
                LEFT JOIN courses ON resources.course_id = courses.course_id
                WHERE resources.user_id = ?
                ORDER BY resources.created_at DESC
                LIMIT 5
            `, [user_id]);

            // Sends all Dashboard information to the frontend
            res.json({
                totalCourses: courses[0].total,
                assignments,
                exams,
                notes,
                resources
            });
        } catch (err) {
            console.log(err);
            res.status(500).send("Could not load Dashboard.");
        }
    });
}

module.exports = dashboardRoutes;
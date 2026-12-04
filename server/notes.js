function noteRoutes(app, conn) {
    // Gets the user's notes
    app.get("/notes", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;

        let sql = `
            SELECT notes.*, courses.course_code, courses.course_name
            FROM notes
            LEFT JOIN courses ON notes.course_id = courses.course_id
            WHERE notes.user_id = ?
        `;

        conn.query(sql, [user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not load notes.");
            }

            res.json(result);
        });
    });

    // Adds a note
    app.post("/notes", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let note_title = req.body.note_title;
        let note_content = req.body.note_content;
        let course_id = req.body.course_id || null;

        if (!note_title || !note_content) {
            return res.status(400).send("Note title and content are required.");
        }

        // Saves the note
        function insertNote() {
            let sql = `
                INSERT INTO notes (user_id, course_id, note_title, note_content)
                VALUES (?, ?, ?, ?)
            `;

            conn.query(sql, [user_id, course_id, note_title, note_content], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add note.");
                }

                res.send("Note added successfully!");
            });
        }

        // Checks if the selected course belongs to the user
        if (course_id) {
            let checkSql = "SELECT * FROM courses WHERE course_id = ? AND user_id = ?";

            conn.query(checkSql, [course_id, user_id], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not add note.");
                }

                if (result.length === 0) {
                    return res.status(400).send("Invalid course.");
                }

                insertNote();
            });
        } else {
            insertNote();
        }
    });

    // Updates a note
    app.put("/notes/:id", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let note_id = req.params.id;
        let note_title = req.body.note_title;
        let note_content = req.body.note_content;
        let course_id = req.body.course_id || null;

        if (!note_title || !note_content) {
            return res.status(400).send("Note title and content are required.");
        }

        // Saves the updated note
        function updateNote() {
            let sql = `
                UPDATE notes
                SET note_title = ?, note_content = ?, course_id = ?
                WHERE note_id = ? AND user_id = ?
            `;

            conn.query(sql, [note_title, note_content, course_id, note_id, user_id], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not update note.");
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send("Note not found.");
                }

                res.send("Note updated successfully!");
            });
        }

        // Checks if the selected course belongs to the user
        if (course_id) {
            let checkSql = "SELECT * FROM courses WHERE course_id = ? AND user_id = ?";

            conn.query(checkSql, [course_id, user_id], function(err, result) {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Could not update note.");
                }

                if (result.length === 0) {
                    return res.status(400).send("Invalid course.");
                }

                updateNote();
            });
        } else {
            updateNote();
        }
    });

    // Deletes a note
    app.delete("/notes/:id", function(req, res) {
        if (!req.session.user) {
            return res.status(401).send("Please log in.");
        }

        let user_id = req.session.user.user_id;
        let note_id = req.params.id;
        let sql = "DELETE FROM notes WHERE note_id = ? AND user_id = ?";

        conn.query(sql, [note_id, user_id], function(err, result) {
            if (err) {
                console.log(err);
                return res.status(500).send("Could not delete note.");
            }

            if (result.affectedRows === 0) {
                return res.status(404).send("Note not found.");
            }

            res.send("Note deleted successfully!");
        });
    });
}

module.exports = noteRoutes;
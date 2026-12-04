const multer = require("multer");
const crypto = require("crypto");
const { createClient } = require("@supabase/supabase-js");

// Connect to Supabase Storage
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

// Set up file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024 }
});

// Supabase Storage bucket
const bucket = "studybase-resources";

// Check if the user is logged in
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please log in first." });
    }

    next();
}

function resourceRoutes(app, conn) {

    // Get all resources for the logged-in user
    app.get("/resources", requireLogin, async function(req, res) {
        const user_id = req.session.user.user_id;

        try {
            const [results] = await conn.promise().query(`
                SELECT resources.*, courses.course_name
                FROM resources
                LEFT JOIN courses ON resources.course_id = courses.course_id
                WHERE resources.user_id = ?
                ORDER BY resources.created_at DESC
            `, [user_id]);

            res.json(results);
        } catch (err) {
            console.log(err);
            res.status(500).json({ message: "Could not load resources." });
        }
    });

    // Add a new resource
    app.post("/resources", requireLogin, upload.single("file"), async function(req, res) {
        const user_id = req.session.user.user_id;
        const { resource_title, resource_type, course_id, resource_url } = req.body;

        if (!resource_title || !resource_type) {
            return res.status(400).json({ message: "Please provide a title and resource type." });
        }

        if (resource_type !== "file" && resource_type !== "link") {
            return res.status(400).json({ message: "Invalid resource type." });
        }

        if (resource_type === "file" && !req.file) {
            return res.status(400).json({ message: "Please select a file." });
        }

        if (resource_type === "link") {
            try {
                const url = new URL(resource_url);

                if (url.protocol !== "http:" && url.protocol !== "https:") {
                    throw new Error("Invalid URL");
                }
            } catch {
                return res.status(400).json({ message: "Please provide a valid link." });
            }
        }

        try {
            // Check that the course belongs to this user
            if (course_id) {
                const [courses] = await conn.promise().query(
                    "SELECT course_id FROM courses WHERE course_id = ? AND user_id = ?",
                    [course_id, user_id]
                );

                if (courses.length === 0) {
                    return res.status(400).json({ message: "Invalid course." });
                }
            }

            let file_name = null;
            let file_path = null;
            let saved_url = resource_type === "link" ? resource_url : null;

            // Upload file to Supabase Storage
            if (resource_type === "file") {
                file_name = req.file.originalname;
                const safeName = file_name.replace(/[^a-zA-Z0-9._-]/g, "_");
                file_path = `${user_id}/${crypto.randomUUID()}-${safeName}`;

                const { error } = await supabase.storage
                    .from(bucket)
                    .upload(file_path, req.file.buffer, {
                        contentType: req.file.mimetype,
                        upsert: false
                    });

                if (error) {
                    console.log(error);
                    return res.status(500).json({ message: "Could not upload file." });
                }
            }

            // Save resource information in MySQL
            try {
                const [result] = await conn.promise().query(`
                    INSERT INTO resources
                    (user_id, course_id, resource_title, resource_type, file_name, file_path, resource_url)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `, [
                    user_id,
                    course_id || null,
                    resource_title,
                    resource_type,
                    file_name,
                    file_path,
                    saved_url
                ]);

                res.status(201).json({
                    message: "Resource added successfully.",
                    resource_id: result.insertId
                });
            } catch (err) {
                // Remove uploaded file if saving to MySQL fails
                if (file_path) {
                    await supabase.storage.from(bucket).remove([file_path]);
                }

                throw err;
            }
        } catch (err) {
            console.log(err);
            res.status(500).json({ message: "Could not save resource." });
        }
    });

    // Open a resource
    app.get("/resources/:id/open", requireLogin, async function(req, res) {
        const user_id = req.session.user.user_id;
        const resource_id = req.params.id;

        try {
            const [results] = await conn.promise().query(
                "SELECT * FROM resources WHERE resource_id = ? AND user_id = ?",
                [resource_id, user_id]
            );

            if (results.length === 0) {
                return res.status(404).json({ message: "Resource not found." });
            }

            const resource = results[0];

            // Open a regular website link
            if (resource.resource_type === "link") {
                return res.json({ url: resource.resource_url });
            }

            // Generate a temporary URL for a private file
            const { data, error } = await supabase.storage
                .from(bucket)
                .createSignedUrl(resource.file_path, 3600);

            if (error) {
                throw error;
            }

            res.json({ url: data.signedUrl });
        } catch (err) {
            console.log(err);
            res.status(500).json({ message: "Could not open resource." });
        }
    });

    // Delete a resource
    app.delete("/resources/:id", requireLogin, async function(req, res) {
        const user_id = req.session.user.user_id;
        const resource_id = req.params.id;

        try {
            const [results] = await conn.promise().query(
                "SELECT * FROM resources WHERE resource_id = ? AND user_id = ?",
                [resource_id, user_id]
            );

            if (results.length === 0) {
                return res.status(404).json({ message: "Resource not found." });
            }

            const resource = results[0];

            // Remove file from Supabase Storage
            if (resource.resource_type === "file" && resource.file_path) {
                const { error } = await supabase.storage
                    .from(bucket)
                    .remove([resource.file_path]);

                if (error) {
                    throw error;
                }
            }

            // Delete resource information from MySQL
            await conn.promise().query(
                "DELETE FROM resources WHERE resource_id = ? AND user_id = ?",
                [resource_id, user_id]
            );

            res.json({ message: "Resource deleted successfully." });
        } catch (err) {
            console.log(err);
            res.status(500).json({ message: "Could not delete resource." });
        }
    });
}

module.exports = resourceRoutes;
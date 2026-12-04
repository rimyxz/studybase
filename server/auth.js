const crypt = require("crypto");

// Handles registration, login, profile, and logout
function authRoutes(app, conn) {

    // Password hashing settings
    const hashRounds = 100;
    const hashLength = 64;

    // Registration
    app.post("/register", function(req, res) {
        let username = req.body.username;
        let email = req.body.email;
        let plainPass = req.body.password;

        // Creates a random salt for the password
        let salt = crypt.randomBytes(16).toString("hex");

        // Hashes the password
        let hashedPass = crypt.pbkdf2Sync(
            plainPass, salt, hashRounds, hashLength, "sha512"
        ).toString("hex");

        // Stores the password and salt together
        let passwordData = salt + ":" + hashedPass;

        let sql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";

        conn.query(sql, [username, email, passwordData], function(err, result) {
            if (err) {
                console.log("Error registering user", err);
                res.send("Registration failed");
            } else {
                res.send("Registration successful!");
            }
        });
    });

    // Login
    app.post("/login", function(req, res) {
        let username = req.body.username;
        let plainPass = req.body.password;

        // Finds the user by username
        let sql = "SELECT * FROM users WHERE username = ?";

        conn.query(sql, [username], function(err, result) {
            if (err) {
                console.log("Error checking login", err);
                res.send("Login failed");
            } else if (result.length === 0) {
                res.send("Incorrect username or password");
            } else {
                // Gets the stored salt and password hash
                let passwordData = result[0].password.split(":");
                let salt = passwordData[0];
                let storedHash = passwordData[1];

                // Hashes the submitted password using the stored salt
                let hashedPass = crypt.pbkdf2Sync(
                    plainPass, salt, hashRounds, hashLength, "sha512"
                ).toString("hex");

                // Checks if the passwords match
                if (hashedPass !== storedHash) {
                    res.send("Incorrect username or password");
                } else {
                    // Stores the user in the session
                    req.session.user = {
                        user_id: result[0].user_id,
                        username: result[0].username
                    };

                    res.send("Login successful!");
                }
            }
        });
    });

    // Checks if the user is logged in
    app.get("/profile", function(req, res) {
        if (!req.session.user) {
            res.send("You are not logged in.");
        } else {
            res.send("Welcome, " + req.session.user.username + "!");
        }
    });

    // Logout
    app.get("/logout", function(req, res) {
        req.session.destroy(function(err) {
            if (err) {
                res.send("Error logging out");
            } else {
                res.send("Logged out successfully!");
            }
        });
    });
}

module.exports = authRoutes;
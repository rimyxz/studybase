require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const session = require("express-session");

// Imports the route files
const authRoutes = require("./auth");
const courseRoutes = require("./courses");
const assignmentRoutes = require("./assignments");
const examRoutes = require("./exams");
const noteRoutes = require("./notes");
const dashboardRoutes = require("./dashboard");
const resourceRoutes = require("./resources");

const app = express();

// Allows the frontend to communicate with the backend
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

// Allows the server to read form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Sets up sessions
app.use(session({
    secret: process.env.SESSION_SECRET || "studybase-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false
    }
}));

// Gets the MySQL root password from the environment
const pass = process.env.ROOTPASS;

// Connects to the StudyBase database
const conn = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: pass,
    database: "studybase",
    port: 3306
});

// Connects to MySQL
conn.connect(function(err) {
    if (err) {
        console.log("Couldn't connect to MySQL", err);
    } else {
        console.log("Database connection established");
    }
});

// Connects all the route files
authRoutes(app, conn);
courseRoutes(app, conn);
assignmentRoutes(app, conn);
examRoutes(app, conn);
noteRoutes(app, conn);
dashboardRoutes(app, conn);
resourceRoutes(app, conn);

// Starts the server
app.listen(3000, function() {
    console.log("Server running at http://localhost:3000");
});

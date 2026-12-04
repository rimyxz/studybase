import { useEffect, useState } from "react";
import {
  Link,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Assignments from "./pages/Assignments";
import Exams from "./pages/Exams";
import Notes from "./pages/Notes";

// Only allows logged-in users to access a page
function ProtectedRoute({ loggedIn, children }) {
  if (!loggedIn) {
    return <Navigate to="/login" />;
  }

  return children;
}

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");

  const navigate = useNavigate();

  // Checks if the user is already logged in
  useEffect(() => {
    fetch("http://localhost:3000/profile", {
      credentials: "include"
    })
      .then(response => response.text())
      .then(result => {
        if (result.startsWith("Welcome,")) {
          setLoggedIn(true);
          setUsername(result.replace("Welcome,", "").replace("!", "").trim());
        } else {
          setLoggedIn(false);
        }

        setCheckingSession(false);
      })
      .catch(error => {
        console.log(error);
        setLoggedIn(false);
        setCheckingSession(false);
      });
  }, []);

  // Gets the username after login
  function handleLogin() {
    setLoggedIn(true);

    fetch("http://localhost:3000/profile", {
      credentials: "include"
    })
      .then(response => response.text())
      .then(result => {
        if (result.startsWith("Welcome,")) {
          setUsername(result.replace("Welcome,", "").replace("!", "").trim());
        }
      })
      .catch(error => console.log(error));
  }

  // Logs the user out
  function handleLogout() {
    fetch("http://localhost:3000/logout", {
      credentials: "include"
    })
      .then(() => {
        setLoggedIn(false);
        setUsername("");
        navigate("/");
      })
      .catch(error => {
        console.log(error);
        alert("Could not log out.");
      });
  }

  // Waits for the session check to finish
  if (checkingSession) {
    return <p>Loading...</p>;
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <div className="site-name-container">
          <Link to={loggedIn ? "/dashboard" : "/"} className="site-name">
            StudyBase
          </Link>

          {loggedIn && (
            <span className="welcome-message">
              Welcome, {username}!
            </span>
          )}
        </div>

        <ul className="nav-links">
          {!loggedIn ? (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/login">Login</Link></li>
            </>
          ) : (
            <>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/courses">Courses</Link></li>
              <li><Link to="/assignments">Assignments</Link></li>
              <li><Link to="/exams">Exams / Quizzes</Link></li>
              <li><Link to="/notes">Study Materials</Link></li>
              <li>
                <button className="logout-button" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>

      {/* Website pages */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/login"
            element={<Login onLogin={handleLogin} />}
          />

          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/courses"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                <Courses />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assignments"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                <Assignments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                <Exams />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notes"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                <Notes />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
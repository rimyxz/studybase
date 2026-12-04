import { API_BASE } from "./api";
import { Link, useNavigate } from "react-router-dom";

function Login({ onLogin }) {
  const navigate = useNavigate();

  // Handles the login form
  function handleLogin(event) {
    event.preventDefault();

    // Gets the form values
    const form = event.target;
    const username = form.username.value;
    const password = form.password.value;

    // Sends the information to the backend
    fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        username: username,
        password: password
      })
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok && result.data === "Login successful!") {
          onLogin();
          navigate("/dashboard");
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not connect to the server.");
      });
  }

  return (
    <div className="login-page">
      <h1>Login</h1>

      {/* Login form */}
      <form onSubmit={handleLogin} className="login-form">
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            name="username"
            id="username"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            id="password"
            required
          />
        </div>

        <button type="submit" className="primary-button">
          Login
        </button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}

export default Login;

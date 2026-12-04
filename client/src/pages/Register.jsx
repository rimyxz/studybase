import { API_BASE } from "./api";
import { Link } from "react-router-dom";

function Register() {

  // Handles register form
  function handleRegister(event) {
    event.preventDefault();

    // Gets the form values
    const form = event.target;
    const username = form.username.value;
    const email = form.email.value;
    const password = form.password.value;

    // Sends the information to the backend
    fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        username: username,
        email: email,
        password: password
      })
    })
      .then(function(res) {
        return res.text();
      })
      .then(function(data) {
        alert(data);
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not connect to the server.");
      });
  }

  return (
    <div className="register-page">
      <h1>Register</h1>

      {/* Registration form */}
      <form onSubmit={handleRegister} className="register-form">
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input type="text" name="username" id="username" required />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input type="email" name="email" id="email" required />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>

        <button type="submit" className="primary-button">
          Register
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}

export default Register;

import { API_BASE } from "./api";
import { useEffect, useState } from "react";

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignmentName, setAssignmentName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Gets the user's courses
  function getCourses() {
    fetch(`${API_BASE}/courses`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setCourses(data);
      })
      .catch(function(err) {
        console.log(err);
      });
  }

  // Gets the user's assignments
  function getAssignments() {
    fetch(`${API_BASE}/assignments`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setAssignments(data);
      })
      .catch(function(err) {
        console.log(err);
      });
  }

  // Loads courses and assignments when the page opens
  useEffect(() => {
    getCourses();
    getAssignments();
  }, []);

  // Adds a new assignment
  function handleAddAssignment(event) {
    event.preventDefault();

    fetch(`${API_BASE}/assignments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        assignment_name: assignmentName,
        course_id: courseId || null,
        due_date: dueDate || null
      })
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          setAssignmentName("");
          setCourseId("");
          setDueDate("");
          getAssignments();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not add assignment.");
      });
  }

  // Deletes an assignment
  function handleDeleteAssignment(assignment_id) {
    fetch(`${API_BASE}/assignments/${assignment_id}`, {
      method: "DELETE",
      credentials: "include"
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          getAssignments();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not delete assignment.");
      });
  }

  return (
    <div className="assignments-page">
      <h1>Assignments</h1>
      <p className="page-subtitle">
        Keep track of your coursework and upcoming deadlines.
      </p>

      {/* Form for adding an assignment */}
      <section className="assignment-form-section">
        <h2>Add an Assignment</h2>

        <form onSubmit={handleAddAssignment} className="assignment-form">
          <div className="form-group">
            <label htmlFor="assignmentName">Assignment Name</label>
            <input
              type="text"
              id="assignmentName"
              value={assignmentName}
              onChange={(event) => setAssignmentName(event.target.value)}
              placeholder="e.g. Programming Project"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="courseId">Course</label>
            <select
              id="courseId"
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
            >
              <option value="">No course selected</option>
              {courses.map((course) => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_code} - {course.course_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </div>

          <button type="submit" className="primary-button">
            Add Assignment
          </button>
        </form>
      </section>

      {/* Displays the user's assignments */}
      <section className="assignments-list-section">
        <h2>My Assignments</h2>

        {assignments.length === 0 ? (
          <p className="empty-message">No assignments added yet.</p>
        ) : (
          <div className="assignments-list">
            {assignments.map((assignment) => (
              <div className="assignment-item" key={assignment.assignment_id}>
                <div className="assignment-details">
                  <strong>{assignment.assignment_name}</strong>

                  <p>
                    Course: {assignment.course_code
                      ? `${assignment.course_code} - ${assignment.course_name}`
                      : "No course selected"}
                  </p>

                  <span>
                    Due Date: {assignment.due_date
                      ? new Date(assignment.due_date).toLocaleDateString("en-US", {
                          timeZone: "UTC"
                        })
                      : "No due date"}
                  </span>
                </div>

                <button
                  className="delete-button"
                  onClick={() => handleDeleteAssignment(assignment.assignment_id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Assignments;
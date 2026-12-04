import { API_BASE } from "./api";
import { useEffect, useState } from "react";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");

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

  // Loads courses when the page opens
  useEffect(() => {
    getCourses();
  }, []);

  // Adds a new course
  function handleAddCourse(event) {
    event.preventDefault();

    fetch(`${API_BASE}/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        course_code: courseCode,
        course_name: courseName
      })
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          setCourseCode("");
          setCourseName("");
          getCourses();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not add course.");
      });
  }

  // Deletes a course
  function handleDeleteCourse(course_id) {
    fetch(`${API_BASE}/courses/${course_id}`, {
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
          getCourses();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not delete course.");
      });
  }

  return (
    <div className="courses-page">
      <h1>Courses</h1>
      <p className="page-subtitle">Manage your classes and course information.</p>

      {/* Form for adding a course */}
      <section className="course-form-section">
        <h2>Add a Course</h2>

        <form onSubmit={handleAddCourse} className="course-form">
          <div className="form-group">
            <label htmlFor="courseCode">Course Code</label>
            <input
              type="text"
              id="courseCode"
              value={courseCode}
              onChange={(event) => setCourseCode(event.target.value)}
              placeholder="e.g. CSC 1302"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="courseName">Course Name</label>
            <input
              type="text"
              id="courseName"
              value={courseName}
              onChange={(event) => setCourseName(event.target.value)}
              placeholder="e.g. Principles of Computer Science"
              required
            />
          </div>

          <button type="submit" className="primary-button">
            Add Course
          </button>
        </form>
      </section>

      {/* Displays the user's courses */}
      <section className="courses-list-section">
        <h2>My Courses</h2>

        {courses.length === 0 ? (
          <p className="empty-message">No courses added yet.</p>
        ) : (
          <div className="courses-list">
            {courses.map((course) => (
              <div className="course-item" key={course.course_id}>
                <div>
                  <strong>{course.course_code}</strong>
                  <p>{course.course_name}</p>
                </div>

                <button
                  className="delete-button"
                  onClick={() => handleDeleteCourse(course.course_id)}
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

export default Courses;

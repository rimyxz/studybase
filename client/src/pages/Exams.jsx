import { API_BASE } from "./api";
import { useEffect, useState } from "react";

function Exams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [examName, setExamName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [examDate, setExamDate] = useState("");
  const [examType, setExamType] = useState("Exam");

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

  // Gets the user's exams and quizzes
  function getExams() {
    fetch(`${API_BASE}/exams`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setExams(data);
      })
      .catch(function(err) {
        console.log(err);
      });
  }

  // Loads courses and exams when the page opens
  useEffect(() => {
    getCourses();
    getExams();
  }, []);

  // Adds an exam or quiz
  function handleAddExam(event) {
    event.preventDefault();

    fetch(`${API_BASE}/exams`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        exam_name: examName,
        course_id: courseId || null,
        exam_date: examDate || null,
        exam_type: examType
      })
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          setExamName("");
          setCourseId("");
          setExamDate("");
          setExamType("Exam");
          getExams();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not add exam.");
      });
  }

  // Deletes an exam or quiz
  function handleDeleteExam(exam_id) {
    fetch(`${API_BASE}/exams/${exam_id}`, {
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
          getExams();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not delete exam.");
      });
  }

  return (
    <div className="exams-page">
      <h1>Exams / Quizzes</h1>
      <p className="page-subtitle">
        Keep track of your exams and quiz dates.
      </p>

      {/* Form for adding an exam or quiz */}
      <section className="exam-form-section">
        <h2>Add an Exam or Quiz</h2>

        <form onSubmit={handleAddExam} className="exam-form">
          <div className="form-group">
            <label htmlFor="examName">Name</label>
            <input
              type="text"
              id="examName"
              value={examName}
              onChange={(event) => setExamName(event.target.value)}
              placeholder="e.g. Midterm Exam"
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
            <label htmlFor="examDate">Date</label>
            <input
              type="date"
              id="examDate"
              value={examDate}
              onChange={(event) => setExamDate(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="examType">Type</label>
            <select
              id="examType"
              value={examType}
              onChange={(event) => setExamType(event.target.value)}
            >
              <option value="Exam">Exam</option>
              <option value="Quiz">Quiz</option>
            </select>
          </div>

          <button type="submit" className="primary-button">
            Add
          </button>
        </form>
      </section>

      {/* Displays the user's exams and quizzes */}
      <section className="exams-list-section">
        <h2>My Exams / Quizzes</h2>

        {exams.length === 0 ? (
          <p className="empty-message">No exams or quizzes added yet.</p>
        ) : (
          <div className="exams-list">
            {exams.map((exam) => (
              <div className="exam-item" key={exam.exam_id}>
                <div className="exam-details">
                  <strong>{exam.exam_name}</strong>

                  <p>Type: {exam.exam_type}</p>

                  <p>
                    Course: {exam.course_code
                      ? `${exam.course_code} - ${exam.course_name}`
                      : "No course selected"}
                  </p>

                  <span>
                    Date: {exam.exam_date
                      ? new Date(exam.exam_date).toLocaleDateString("en-US", {
                          timeZone: "UTC"
                        })
                      : "No date"}
                  </span>
                </div>

                <button
                  className="delete-button"
                  onClick={() => handleDeleteExam(exam.exam_id)}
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

export default Exams;

import { API_BASE } from "./api";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Dashboard() {
  // Stores the information shown on the Dashboard
  const [dashboard, setDashboard] = useState({
    totalCourses: 0,
    assignments: [],
    exams: [],
    notes: []
  });

  const [loading, setLoading] = useState(true);

  // Gets dashboard information from the backend
  useEffect(() => {
    fetch(`${API_BASE}/dashboard`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setDashboard(data);
        setLoading(false);
      })
      .catch(function(err) {
        console.log(err);
        setLoading(false);
      });
  }, []);

  // Shows a loading message while getting the information
  if (loading) {
    return <p>Loading Dashboard...</p>;
  }

  return (
    <div className="dashboard-page">
      {/* Shows the total number of courses */}
      <div className="overview-section">
        <h1>Dashboard</h1>
        <p className="dashboard-subtitle">Your academic overview</p>

        <div className="course-card">
          <p>Total Courses</p>
          <h3>{dashboard.totalCourses}</h3>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Shows upcoming assignments */}
        <section className="dashboard-section">
          <h2>Upcoming Assignments</h2>

          {dashboard.assignments.length === 0 ? (
            <p className="empty-message">No upcoming assignments.</p>
          ) : (
            <ul className="dashboard-list">
              {dashboard.assignments.map(function(assignment) {
                return (
                  <li key={assignment.assignment_id}>
                    <strong>{assignment.title}</strong>
                    <p>{assignment.course_name}</p>
                    <span>Due: {assignment.due_date?.slice(0, 10)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Shows upcoming exams and quizzes */}
        <section className="dashboard-section">
          <h2>Upcoming Exams and Quizzes</h2>

          {dashboard.exams.length === 0 ? (
            <p className="empty-message">No upcoming exams or quizzes.</p>
          ) : (
            <ul className="dashboard-list">
              {dashboard.exams.map(function(exam) {
                return (
                  <li key={exam.exam_id}>
                    <strong>{exam.title}</strong>
                    <p>{exam.exam_type} · {exam.course_name}</p>
                    <span>Date: {exam.exam_date?.slice(0, 10)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Shows recently added notes */}
        <section className="dashboard-section notes-section">
          <h2>Recently Added Notes</h2>

          {dashboard.notes.length === 0 ? (
            <p className="empty-message">No notes yet.</p>
          ) : (
            <ul className="dashboard-list">
              {dashboard.notes.map(function(note) {
                return (
                  <li key={note.note_id}>
                    <Link to="/notes" className="note-link">
                      {note.note_title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;

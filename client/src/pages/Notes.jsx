import { API_BASE } from "./api";
import { useEffect, useState } from "react";

function Notes() {
  const [activeTab, setActiveTab] = useState("notes");

  const [notes, setNotes] = useState([]);
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);

  // Note form
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteCourseId, setNoteCourseId] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Resource form
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceType, setResourceType] = useState("file");
  const [resourceCourseId, setResourceCourseId] = useState("");
  const [resourceFile, setResourceFile] = useState(null);
  const [resourceUrl, setResourceUrl] = useState("");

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

  // Gets the user's notes
  function getNotes() {
    fetch(`${API_BASE}/notes`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setNotes(data);
      })
      .catch(function(err) {
        console.log(err);
      });
  }

  // Gets the user's resources
  function getResources() {
    fetch(`${API_BASE}/resources`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json();
      })
      .then(function(data) {
        setResources(data);
      })
      .catch(function(err) {
        console.log(err);
      });
  }

  // Loads data when the page opens
  useEffect(() => {
    getCourses();
    getNotes();
    getResources();
  }, []);

  // Adds or updates a note
  function handleSaveNote(event) {
    event.preventDefault();

    const url = editingId
      ? `${API_BASE}/notes/${editingId}`
      : `${API_BASE}/notes`;

    fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        note_title: noteTitle,
        note_content: noteContent,
        course_id: noteCourseId || null
      })
    })
      .then(function(res) {
        return res.text().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          setNoteTitle("");
          setNoteContent("");
          setNoteCourseId("");
          setEditingId(null);
          getNotes();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not save note.");
      });
  }

  // Loads a note into the form for editing
  function handleEditNote(note) {
    setEditingId(note.note_id);
    setNoteTitle(note.note_title);
    setNoteContent(note.note_content || "");
    setNoteCourseId(note.course_id ? String(note.course_id) : "");
  }

  // Cancels editing a note
  function handleCancelEdit() {
    setEditingId(null);
    setNoteTitle("");
    setNoteContent("");
    setNoteCourseId("");
  }

  // Deletes a note
  function handleDeleteNote(note_id) {
    fetch(`${API_BASE}/notes/${note_id}`, {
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
          getNotes();
        } else {
          alert(result.data);
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not delete note.");
      });
  }

  // Adds a resource
  function handleSaveResource(event) {
    event.preventDefault();

    const formData = new FormData();

    formData.append("resource_title", resourceTitle);
    formData.append("resource_type", resourceType);
    formData.append("course_id", resourceCourseId);

    // Adds a file or website link to the form
    if (resourceType === "file") {
      if (!resourceFile) {
        alert("Please select a file.");
        return;
      }

      formData.append("file", resourceFile);
    } else {
      formData.append("resource_url", resourceUrl);
    }

    fetch(`${API_BASE}/resources`, {
      method: "POST",
      credentials: "include",
      body: formData
    })
      .then(function(res) {
        return res.json().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          setResourceTitle("");
          setResourceType("file");
          setResourceCourseId("");
          setResourceFile(null);
          setResourceUrl("");

          document.getElementById("resourceFile").value = "";

          getResources();
        } else {
          alert(result.data.message || "Could not save resource.");
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not save resource.");
      });
  }

  // Opens a resource
  function handleOpenResource(resource_id) {
    fetch(`${API_BASE}/resources/${resource_id}/open`, {
      credentials: "include"
    })
      .then(function(res) {
        return res.json().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          window.open(result.data.url, "_blank");
        } else {
          alert(result.data.message || "Could not open resource.");
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not open resource.");
      });
  }

  // Deletes a resource
  function handleDeleteResource(resource_id) {
    fetch(`${API_BASE}/resources/${resource_id}`, {
      method: "DELETE",
      credentials: "include"
    })
      .then(function(res) {
        return res.json().then(function(data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function(result) {
        if (result.ok) {
          getResources();
        } else {
          alert(result.data.message || "Could not delete resource.");
        }
      })
      .catch(function(err) {
        console.log(err);
        alert("Could not delete resource.");
      });
  }

  return (
    <div className="materials-page">
      <h1>Study Materials</h1>
      <p className="page-subtitle">
        Keep your notes and study resources organized.
      </p>

      {/* Tabs */}
      <div className="materials-tabs">
        <button
          className={activeTab === "notes" ? "active-tab" : "tab-button"}
          onClick={() => setActiveTab("notes")}
        >
          Notes
        </button>

        <button
          className={activeTab === "resources" ? "active-tab" : "tab-button"}
          onClick={() => setActiveTab("resources")}
        >
          Resources
        </button>
      </div>

      {/* Notes tab */}
      {activeTab === "notes" && (
        <div>
          <section className="course-form-section">
            <h2>{editingId ? "Edit Note" : "Add a Note"}</h2>

            <form onSubmit={handleSaveNote} className="materials-form">
              <div className="form-group">
                <label htmlFor="noteTitle">Note Title</label>
                <input
                  type="text"
                  id="noteTitle"
                  value={noteTitle}
                  onChange={(event) => setNoteTitle(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="noteCourseId">Course</label>
                <select
                  id="noteCourseId"
                  value={noteCourseId}
                  onChange={(event) => setNoteCourseId(event.target.value)}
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
                <label htmlFor="noteContent">Note Content</label>
                <textarea
                  id="noteContent"
                  value={noteContent}
                  onChange={(event) => setNoteContent(event.target.value)}
                  rows="8"
                  required
                />
              </div>

              <div className="materials-form-buttons">
                <button type="submit" className="primary-button">
                  {editingId ? "Update Note" : "Add Note"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="delete-button"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Displays the user's notes */}
          <section className="courses-list-section">
            <h2>My Notes</h2>

            {notes.length === 0 ? (
              <p className="empty-message">No notes added yet.</p>
            ) : (
              <div className="courses-list">
                {notes.map((note) => (
                  <div className="material-item" key={note.note_id}>
                    <div>
                      <strong>{note.note_title}</strong>

                      <p>
                        Course: {note.course_code
                          ? `${note.course_code} - ${note.course_name}`
                          : "No course selected"}
                      </p>

                      <p className="note-content">
                        {note.note_content}
                      </p>
                    </div>

                    <div className="material-buttons">
                      <button
                        className="primary-button"
                        onClick={() => handleEditNote(note)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteNote(note.note_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Resources tab */}
      {activeTab === "resources" && (
        <div>
          <section className="course-form-section">
            <h2>Add a Resource</h2>

            <form onSubmit={handleSaveResource} className="materials-form">
              <div className="form-group">
                <label htmlFor="resourceTitle">Resource Title</label>
                <input
                  type="text"
                  id="resourceTitle"
                  value={resourceTitle}
                  onChange={(event) => setResourceTitle(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="resourceCourseId">Course</label>
                <select
                  id="resourceCourseId"
                  value={resourceCourseId}
                  onChange={(event) => setResourceCourseId(event.target.value)}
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
                <label htmlFor="resourceType">Resource Type</label>
                <select
                  id="resourceType"
                  value={resourceType}
                  onChange={(event) => {
                    setResourceType(event.target.value);
                    setResourceFile(null);
                    setResourceUrl("");
                  }}
                >
                  <option value="file">Upload a File</option>
                  <option value="link">Website Link</option>
                </select>
              </div>

              {/* Shows a file input or website link input */}
              {resourceType === "file" ? (
                <div className="form-group">
                  <label htmlFor="resourceFile">Choose File</label>
                  <input
                    type="file"
                    id="resourceFile"
                    onChange={(event) => setResourceFile(event.target.files[0])}
                    required
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="resourceUrl">Website URL</label>
                  <input
                    type="url"
                    id="resourceUrl"
                    value={resourceUrl}
                    onChange={(event) => setResourceUrl(event.target.value)}
                    placeholder="https://example.com"
                    required
                  />
                </div>
              )}

              <button type="submit" className="primary-button">
                Add Resource
              </button>
            </form>
          </section>

          {/* Displays the user's resources */}
          <section className="courses-list-section">
            <h2>My Resources</h2>

            {resources.length === 0 ? (
              <p className="empty-message">No resources added yet.</p>
            ) : (
              <div className="courses-list">
                {resources.map((resource) => (
                  <div className="material-item" key={resource.resource_id}>
                    <div>
                      <strong>{resource.resource_title}</strong>

                      <p>
                        Course: {resource.course_name || "No course selected"}
                      </p>

                      <p>
                        Type: {resource.resource_type === "file"
                          ? resource.file_name
                          : "Website Link"}
                      </p>
                    </div>

                    <div className="material-buttons">
                      <button
                        className="primary-button"
                        onClick={() => handleOpenResource(resource.resource_id)}
                      >
                        Open
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteResource(resource.resource_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Notes;

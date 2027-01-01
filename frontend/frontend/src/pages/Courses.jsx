import { useEffect, useState } from "react";
import { coursesApi, unwrapData } from "../services/api.js";


const emptyForm = {
  course_name: "",
  description: "",
  start_date: "",
  end_date: "",
  total_planned_hours: "",
  status: "planned"
};

function listFrom(result) {
  const data = unwrapData(result);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.courses)) return data.courses;
  return [];
}

function getId(course) {
  return course.id ?? course.course_id;
}

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCourses() {
    setError("");
    try {
      const result = await coursesApi.getAll();
      setCourses(listFrom(result));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCourses(); }, []);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setNotice("");
  }

  function openEdit(course) {
    setEditingId(getId(course));
    setForm({
      course_name: course.course_name || "",
      description: course.description || "",
      start_date: course.start_date ? String(course.start_date).slice(0, 10) : "",
      end_date: course.end_date ? String(course.end_date).slice(0, 10) : "",
      total_planned_hours: course.total_planned_hours ?? "",
      status: course.status || "planned"
    });
    setShowForm(true);
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...form,
      total_planned_hours: Number(form.total_planned_hours)
    };
    try {
      if (editingId !== null && editingId !== undefined) {
        await coursesApi.update(editingId, payload);
        setNotice("Course updated successfully.");
      } else {
        await coursesApi.create(payload);
        setNotice("Course created successfully.");
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeCourse(course) {
    const id = getId(course);
    if (id === undefined || id === null) {
      setError("This course record has no id/course_id field. Check the GET /courses response.");
      return;
    }
    if (!window.confirm(`Delete "${course.course_name}"? This action cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await coursesApi.remove(id);
      setNotice("Course deleted successfully.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">COURSE DIRECTORY</span><h1>Courses</h1><p>Manage course details, timelines and planned teaching hours.</p></div>
        <button className="primary-button" onClick={openCreate}>＋ Add course</button>
      </div>
      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      {showForm && (
        <section className="content-panel editor-panel">
          <div className="panel-heading"><div><span className="eyebrow">{editingId ? "UPDATE DETAILS" : "NEW ENTRY"}</span><h2>{editingId ? "Edit course" : "Create a course"}</h2></div><button className="icon-button" onClick={() => setShowForm(false)} aria-label="Close form">×</button></div>
          <form className="course-form" onSubmit={submit}>
            <label className="wide-field">Course name<input name="course_name" value={form.course_name} onChange={update} placeholder="e.g. Cloud Computing" required maxLength="150" /></label>
            <label className="wide-field">Description<textarea name="description" value={form.description} onChange={update} placeholder="Briefly describe this course" rows="3" /></label>
            <label>Start date<input type="date" name="start_date" value={form.start_date} onChange={update} required /></label>
            <label>End date<input type="date" name="end_date" value={form.end_date} onChange={update} required min={form.start_date || undefined} /></label>
            <label>Total planned hours<input type="number" name="total_planned_hours" value={form.total_planned_hours} onChange={update} placeholder="e.g. 45" min="0.01" step="0.01" required /></label>
            <label>Status<select name="status" value={form.status} onChange={update}><option value="planned">Planned</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
            <div className="form-actions wide-field"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Create course"}</button></div>
          </form>
        </section>
      )}

      <section className="content-panel">
        <div className="panel-heading"><div><span className="eyebrow">COURSE RECORDS</span><h2>All courses <span className="count-pill">{courses.length}</span></h2></div><button className="secondary-button compact" onClick={loadCourses}>↻ Refresh</button></div>
        {loading ? <div className="empty-state">Loading courses…</div> : courses.length === 0 ? (
          <div className="empty-state"><div className="empty-symbol">▤</div><h3>Your course list is empty</h3><p>Create your first course to start building the course directory.</p><button className="primary-button" onClick={openCreate}>＋ Add first course</button></div>
        ) : (
          <div className="course-grid">
            {courses.map((course) => (
              <article className="course-card" key={getId(course) ?? course.course_name}>
                <div className="course-card-top"><div className="course-monogram large">{(course.course_name || "C").slice(0, 1).toUpperCase()}</div><span className={`status-badge ${String(course.status || "planned").toLowerCase()}`}>{course.status || "planned"}</span></div>
                <h3>{course.course_name || "Untitled course"}</h3>
                <p className="course-description">{course.description || "No course description has been added."}</p>
                <div className="course-meta"><div><small>START DATE</small><strong>{course.start_date ? String(course.start_date).slice(0, 10) : "Not set"}</strong></div><div><small>END DATE</small><strong>{course.end_date ? String(course.end_date).slice(0, 10) : "Not set"}</strong></div></div>
                <div className="hours-row"><span>Planned teaching hours</span><strong>{course.total_planned_hours ?? "—"} hrs</strong></div>
                <div className="card-actions"><button className="secondary-button compact" onClick={() => openEdit(course)}>Edit</button><button className="danger-button" onClick={() => removeCourse(course)}>Delete</button></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

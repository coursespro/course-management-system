import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { coursesApi, unwrapData } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

function getCourseList(result) {
  const data = unwrapData(result);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.courses)) return data.courses;
  return [];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    coursesApi.getAll()
      .then((result) => setCourses(getCourseList(result)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const active = courses.filter((course) => String(course.status).toLowerCase() === "active").length;
  const completed = courses.filter((course) => String(course.status).toLowerCase() === "completed").length;
  const plannedHours = courses.reduce((sum, course) => sum + Number(course.total_planned_hours || 0), 0);

  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">OVERVIEW</span><h1>Good to see you, {user?.name?.split(" ")[0] || "there"}.</h1><p>Here’s what’s happening across your courses.</p></div>
        <Link className="primary-button" to="/courses">Explore courses <span>→</span></Link>
      </div>
      {error && <div className="alert error" role="alert">Could not load course summary: {error}</div>}
      <div className="stats-grid">
        <article className="stat-card"><div className="stat-top"><span className="stat-icon blue">▤</span><span className="stat-label">ALL COURSES</span></div><strong>{loading ? "…" : courses.length}</strong><small>Courses in the system</small></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon green">↗</span><span className="stat-label">ACTIVE</span></div><strong>{loading ? "…" : active}</strong><small>Currently in progress</small></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon purple">✓</span><span className="stat-label">COMPLETED</span></div><strong>{loading ? "…" : completed}</strong><small>Successfully completed</small></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon amber">◷</span><span className="stat-label">PLANNED HOURS</span></div><strong>{loading ? "…" : plannedHours.toLocaleString()}</strong><small>Total across all courses</small></article>
      </div>
      <section className="content-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Recently available courses</h2></div><Link to="/courses" className="text-link">View all courses →</Link></div>
        {loading ? <div className="empty-state">Loading course information…</div> : courses.length === 0 ? (
          <div className="empty-state"><div className="empty-symbol">▤</div><h3>No courses to display yet</h3><p>When courses are added to the system, they will appear here.</p><Link to="/courses" className="text-link">Open courses →</Link></div>
        ) : (
          <div className="mini-course-list">
            {courses.slice(0, 4).map((course) => (
              <div className="mini-course" key={course.id || course.course_id || course.course_name}>
                <div className="course-monogram">{(course.course_name || "C").slice(0, 1).toUpperCase()}</div>
                <div className="mini-course-copy"><strong>{course.course_name || "Untitled course"}</strong><small>{course.description || "No description provided"}</small></div>
                <span className={`status-badge ${String(course.status || "planned").toLowerCase()}`}>{course.status || "planned"}</span>
              </div>
            ))}
          </div>
        )}
      </section>
      <div className="dashboard-footnote"><span>✦</span><p><strong>Stay on track.</strong> Keep course dates, planned hours and status information up to date for a clearer view of progress.</p></div>
    </>
  );
}

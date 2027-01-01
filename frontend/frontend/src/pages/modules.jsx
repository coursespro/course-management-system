
import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:4000/modules";

const initialForm = {
    course_id: "",
    module_name: "",
    description: "",
    planned_hours: "",
    status: "planned"
};

function Modules() {

    const [modules, setModules] = useState([]);
    const [form, setForm] = useState({ ...initialForm });
    const [editId, setEditId] = useState(null);
    const [courseFilter, setCourseFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // Load modules

    const loadModules = async (courseId = "") => {
        try {
            const url = courseId
                ? `${API}/course/${courseId}`
                : API;

            const response = await axios.get(url);

            setModules(response.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load modules"
            );
        }
    };

    useEffect(() => {
        loadModules();
    }, []);

    // Handle form input

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Open Add Module form

    const addModule = () => {
        setForm({ ...initialForm });
        setEditId(null);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    // Add or update module

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        const data = {
            ...form,
            course_id: Number(form.course_id),
            planned_hours: Number(form.planned_hours)
        };

        try {

            let response;

            if (editId) {
                response = await axios.put(
                    `${API}/${editId}`, data
                );
            } else {
                response = await axios.post(API, data);
            }

            setMessage(response.data.message);
            setForm({ ...initialForm });
            setEditId(null);
            setShowForm(false);

            await loadModules(courseFilter);

        } catch (err) {

            const response = err.response?.data;

            let text = response?.message ||
                "Failed to save module";

            if (response?.available_hours !== undefined) {
                text += ` | Available hours: ${response.available_hours}`;
            }

            setError(text);

        } finally {
            setSaving(false);
        }
    };

    // Edit module

    const editModule = async (id) => {

        try {

            const response = await axios.get(`${API}/${id}`);

            const module = response.data.data;

            setForm({
                course_id: module.course_id,
                module_name: module.module_name,
                description: module.description || "",
                planned_hours: module.planned_hours,
                status: module.status
            });

            setEditId(id);
            setError("");
            setMessage("");
            setShowForm(true);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch module"
            );
        }
    };

    // Delete module

    const deleteModule = async (id) => {

        if (!window.confirm("Delete this module?")) {
            return;
        }

        setError("");
        setMessage("");

        try {

            const response = await axios.delete(
                `${API}/${id}`
            );

            setMessage(response.data.message);

            await loadModules(courseFilter);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to delete module"
            );
        }
    };

    // Dashboard statistics

    const totalHours = modules.reduce(
        (total, module) =>
            total + Number(module.planned_hours), 0
    );

    const completedModules = modules.filter(
        module => module.status === "completed"
    ).length;

    const statusColors = {
        planned: "secondary",
        in_progress: "warning",
        completed: "success"
    };

    return (

        <div className="container py-4">

            <div className="page-heading">

                <div>
                    <h2>Module Management</h2>
                    <p className="text-muted">
                        Manage course curriculum and planned hours
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={addModule}
                >
                    + Add Module
                </button>

            </div>

            {message && (
                <div className="alert alert-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Dashboard Cards */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">
                    <div className="card stat-card">
                        <h6>Displayed Modules</h6>
                        <h2 className="text-primary">
                            {modules.length}
                        </h2>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card stat-card">
                        <h6>Total Planned Hours</h6>
                        <h2 className="text-warning">
                            {totalHours}
                        </h2>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card stat-card">
                        <h6>Completed Modules</h6>
                        <h2 className="text-success">
                            {completedModules}
                        </h2>
                    </div>
                </div>

            </div>

            {/* Add and Edit Form */}

            {showForm && (

                <div className="card content-card mb-4">

                    <h4>
                        {editId ? "Edit Module" : "Add Module"}
                    </h4>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            <div className="col-md-6">

                                <label className="form-label">
                                    Course ID
                                </label>

                                <input
                                    type="number"
                                    name="course_id"
                                    className="form-control"
                                    value={form.course_id}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label className="form-label">
                                    Module Name
                                </label>

                                <input
                                    type="text"
                                    name="module_name"
                                    className="form-control"
                                    value={form.module_name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="col-12">

                                <label className="form-label">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    className="form-control"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="3"
                                />

                            </div>

                            <div className="col-md-6">

                                <label className="form-label">
                                    Planned Hours
                                </label>

                                <input
                                    type="number"
                                    name="planned_hours"
                                    className="form-control"
                                    value={form.planned_hours}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label className="form-label">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    className="form-select"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="planned">
                                        Planned
                                    </option>

                                    <option value="in_progress">
                                        In Progress
                                    </option>

                                    <option value="completed">
                                        Completed
                                    </option>

                                </select>

                            </div>

                            <div className="col-12">

                                <button
                                    type="submit"
                                    className="btn btn-success me-2"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." :
                                        editId ? "Update Module" :
                                            "Save Module"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>

                    </form>

                </div>
            )}

            {/* Course Filter */}

            <div className="card content-card mb-4">

                <form
                    className="row g-3 align-items-end"
                    onSubmit={e => {
                        e.preventDefault();
                        setError("");
                        loadModules(courseFilter);
                    }}
                >

                    <div className="col-md-6">

                        <label className="form-label">
                            Filter by Course ID
                        </label>

                        <input
                            type="number"
                            className="form-control"
                            placeholder="Enter Course ID"
                            value={courseFilter}
                            min="1"
                            onChange={e =>
                                setCourseFilter(e.target.value)
                            }
                        />

                    </div>

                    <div className="col-md-6">

                        <button
                            type="submit"
                            className="btn btn-primary me-2"
                        >
                            Apply Filter
                        </button>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                                setCourseFilter("");
                                setError("");
                                loadModules();
                            }}
                        >
                            Reset
                        </button>

                    </div>

                </form>

            </div>

            {/* Modules Table */}

            <div className="card content-card">

                <h5 className="mb-3">Modules List</h5>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead className="table-dark">

                            <tr>
                                <th>ID</th>
                                <th>Course</th>
                                <th>Module Name</th>
                                <th>Description</th>
                                <th>Hours</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {modules.length === 0 ? (

                                <tr>
                                    <td colSpan="7"
                                        className="text-center">
                                        No modules found
                                    </td>
                                </tr>

                            ) : modules.map(module => (

                                <tr key={module.module_id}>

                                    <td>{module.module_id}</td>

                                    <td>{module.course_name}</td>

                                    <td>{module.module_name}</td>

                                    <td>{module.description || "-"}</td>

                                    <td>{module.planned_hours}</td>

                                    <td>
                                        <span className={
                                            `badge text-bg-${
                                                statusColors[module.status] ||
                                                "secondary"
                                            }`
                                        }>
                                            {module.status.replaceAll("_", " ")}
                                        </span>
                                    </td>

                                    <td className="text-nowrap">

                                        <button
                                            className="btn btn-warning btn-sm me-2"
                                            onClick={() =>
                                                editModule(module.module_id)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() =>
                                                deleteModule(module.module_id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
}

export default Modules;

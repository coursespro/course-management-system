
import {
    BrowserRouter,
    Routes,
    Route,
    NavLink,
    Navigate
} from "react-router-dom";

import Modules from "./pages/modules";
import Schedules from "./pages/schedules";

import "./App.css";

function App() {

    return (

        <BrowserRouter>

            {/* Navigation Bar */}

            <nav className="navbar navbar-dark cms-navbar">

                <div className="container-fluid px-lg-5">

                    <NavLink
                        to="/"
                        className="navbar-brand fw-bold"
                    >
                        Sunbeam CMS
                    </NavLink>

                    <div className="d-flex gap-3">

                        <NavLink
                            to="/modules"
                            className="cms-nav-link"
                        >
                            Modules
                        </NavLink>

                        <NavLink
                            to="/schedules"
                            className="cms-nav-link"
                        >
                            Schedules
                        </NavLink>

                    </div>

                </div>

            </nav>

            {/* Page Routing */}

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/modules" replace />}
                />

                <Route
                    path="/modules"
                    element={<Modules />}
                />

                <Route
                    path="/schedules"
                    element={<Schedules />}
                />

                <Route
                    path="*"
                    element={
                        <div className="container py-5">
                            <h2>404 - Page Not Found</h2>
                        </div>
                    }
                />

            </Routes>

            {/* Footer */}

            <footer className="cms-footer">

                Sunbeam Course Management System

            </footer>

        </BrowserRouter>
    );
}

export default App;

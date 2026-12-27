
import { useState, useEffect } from "react";
import StudentForm from "./components/StudentForm";
import "./App.css";

// Live Backend URL
const API_URL = "https://student-management-week4-backend-g04ib0k0n.vercel.app";

function App() {
  // Load student records from MySQL Backend API
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/students`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load students");
        }
        return response.json();
      })
      .then((data) => {
        setStudents(data);
      })
      .catch((error) => {
        console.error("Error loading students:", error);
      });
  }, []);

  const [activePage, setActivePage] = useState("Dashboard");

  // Mobile menu
  const [menuOpen, setMenuOpen] = useState(false);

  // Dark mode settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("darkMode");
    return savedTheme === null ? true : savedTheme === "true";
  });

  // Save theme
  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Close menu with Escape and prevent background scrolling
  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Navigation
  const navigateTo = (page) => {
    setActivePage(page);
    setMenuOpen(false);
  };

  // Dashboard statistics
  const totalCourses = new Set(
    students
      .map((student) => (student.course || "").trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const ages = students
    .map((student) => Number(student.age))
    .filter((age) => Number.isFinite(age) && age > 0);

  const averageAge = ages.length
    ? (
        ages.reduce((sum, age) => sum + age, 0) / ages.length
      ).toFixed(1)
    : 0;

  const ageRange = ages.length
    ? `${Math.min(...ages)} - ${Math.max(...ages)}`
    : "0 - 0";

  // Latest 5 students
  const recentStudents = [...students].slice(-5).reverse();

  // Date formatting
  function formatDate(date) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString();
  }

  // Clear all student data from MySQL Database
  async function handleClearData() {
    if (students.length === 0) {
      alert("There are no student records to delete.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete all student records? This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/api/students`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete student records"
        );
      }

      setStudents([]);

      alert("All student records have been deleted successfully!");

    } catch (error) {
      console.error("Error:", error);
      alert(error.message);
    }
  }

  // Greeting
  const today = new Date();

  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  return (
    <div className={`app ${darkMode ? "dark-mode" : "light-mode"}`}>

      {/* MOBILE MENU OVERLAY */}
      {menuOpen && (
        <div
          className="menu-overlay"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${menuOpen ? "mobile-open" : ""}`}
        aria-label="Main navigation"
      >
        {/* BRAND */}
        <div className="sidebar-brand">
          <div className="brand-icon">🎓</div>

          <div>
            <h2>EduSphere</h2>
            <span>Academic Management Portal</span>
          </div>

          {/* Mobile close button */}
          <button
            className="mobile-close-btn"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            ×
          </button>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        {/* NAVIGATION */}
        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${
              activePage === "Dashboard" ? "active" : ""
            }`}
            onClick={() => navigateTo("Dashboard")}
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            className={`sidebar-link ${
              activePage === "Students" ? "active" : ""
            }`}
            onClick={() => navigateTo("Students")}
          >
            <span>♙</span>
            Students
          </button>

          <button
            className={`sidebar-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => navigateTo("Settings")}
          >
            <span>⚙</span>
            Settings
          </button>
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="sidebar-footer">
          <div className="footer-logo">🎓</div>

          <div>
            <strong>EduSphere</strong>
            <small>Student Management</small>
          </div>
        </div>

        <div className="sidebar-version">
          Version 1.0
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP NAVBAR */}
        <header className="topbar">

          {/* MOBILE HAMBURGER BUTTON */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
          >
            {menuOpen ? "×" : "☰"}
          </button>

          <div className="topbar-title">
            <h2>{activePage}</h2>

            <small>
              {today.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </small>
          </div>

          <div className="topbar-actions">

            {/* SEARCH BUTTON */}
            <button
              className="icon-btn"
              onClick={() => navigateTo("Students")}
              title="Search students"
              aria-label="Search students"
            >
              ⌕
            </button>

            {/* THEME BUTTON */}
            <button
              className="icon-btn"
              onClick={() => setDarkMode((previous) => !previous)}
              title="Change theme"
              aria-label="Change theme"
            >
              {darkMode ? "☀" : "☾"}
            </button>

            {/* ADMIN PROFILE */}
            <div className="admin-profile">
              <div className="admin-avatar">A</div>

              <div>
                <strong>Administrator</strong>
                <small>System Admin</small>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD PAGE */}
        {activePage === "Dashboard" && (
          <div className="dashboard-page">

            {/* WELCOME SECTION */}
            <div className="welcome-section">
              <div>
                <span className="section-label">
                  ✦ ACADEMIC ADMINISTRATION
                </span>

                <h1>{greeting}, Administrator</h1>

                <p>
                  Welcome to EduSphere. Here's what's happening
                  with your student records today.
                </p>
              </div>

              <button
                className="manage-btn"
                onClick={() => navigateTo("Students")}
              >
                ♙ Manage Students ↗
              </button>
            </div>

            {/* STATISTICS CARDS */}
            <div className="stats-container">

              <div className="stat-card">
                <div className="stat-icon blue">♙</div>
                <div>
                  <span>Total Students</span>
                  <h2>{students.length}</h2>
                  <small>Registered in the system</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">♧</div>
                <div>
                  <span>Active Courses</span>
                  <h2>{totalCourses}</h2>
                  <small>Courses represented</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">🎓</div>
                <div>
                  <span>Average Age</span>
                  <h2>{averageAge}</h2>
                  <small>Student average age</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon yellow">▣</div>
                <div>
                  <span>Age Range</span>
                  <h2>{ageRange}</h2>
                  <small>Youngest to oldest</small>
                </div>
              </div>

            </div>

            {/* RECENT STUDENTS & OVERVIEW */}
            <div className="dashboard-bottom">

              {/* RECENT REGISTRATIONS */}
              <div className="recent-card">
                <div className="card-heading">
                  <div>
                    <h2>Recent Registrations</h2>
                    <p>
                      The latest students added to EduSphere.
                    </p>
                  </div>

                  <button
                    className="view-btn"
                    onClick={() => navigateTo("Students")}
                  >
                    View directory →
                  </button>
                </div>

                <div className="table-container">
                  <table className="student-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Registered Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentStudents.length > 0 ? (
                        recentStudents.map((student) => (
                          <tr key={student.id}>
                            <td>
                              <div className="student-info">
                                <div className="student-avatar">
                                  {(student.name || "?")
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <div>
                                  <strong>{student.name}</strong>
                                  <small>{student.email}</small>
                                </div>
                              </div>
                            </td>

                            <td>{student.course || "—"}</td>

                            <td>
                              {formatDate(student.registeredAt)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="empty-message">
                            No students registered yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* STUDENT OVERVIEW */}
              <div className="overview-card">
                <div className="overview-icon">🎓</div>

                <span className="section-label">
                  STUDENT OVERVIEW
                </span>

                <h2>
                  Your academic records, at a glance.
                </h2>

                <p>
                  Use the student directory to keep personal
                  details, course information and contact
                  records up to date.
                </p>

                <div className="overview-stats">
                  <div>
                    <span>Students registered</span>
                    <h2>{students.length}</h2>
                  </div>

                  <div>
                    <span>Courses represented</span>
                    <h2>{totalCourses}</h2>
                  </div>
                </div>

                <button
                  className="overview-btn"
                  onClick={() => navigateTo("Students")}
                >
                  Explore Student Directory →
                </button>
              </div>

            </div>
          </div>
        )}

        {/* STUDENTS PAGE */}
        {activePage === "Students" && (
          <div className="students-page">
            <div className="dashboard-header">
              <h2>Student Management</h2>
              <p>
                Register, search and manage student records.
              </p>
            </div>

            <StudentForm
              students={students}
              setStudents={setStudents}
            />
          </div>
        )}

        {/* SETTINGS PAGE */}
        {activePage === "Settings" && (
          <div className="settings-page">
            <div className="dashboard-header">
              <h2>Settings</h2>
              <p>Manage your system preferences.</p>
            </div>

            {/* APPEARANCE SETTINGS */}
            <div className="settings-card">
              <h3>Appearance Settings</h3>
              <p>Choose your preferred system theme.</p>

              <div className="setting-row">
                <div>
                  <strong>Dark Mode</strong>
                  <p>
                    Enable dark theme for the application.
                  </p>
                </div>

                <button
                  className="theme-btn"
                  onClick={() => setDarkMode((previous) => !previous)}
                >
                  {darkMode
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"}
                </button>
              </div>
            </div>

            {/* DATA MANAGEMENT */}
            <div className="settings-card">
              <h3>Data Management</h3>
              <p>Manage your registered student records.</p>

              <div className="setting-row">
                <div>
                  <strong>Clear All Student Data</strong>
                  <p>
                    Delete all registered student records.
                  </p>
                  <small>
                    Current records: {students.length}
                  </small>
                </div>

                <button
                  className="clear-data-btn"
                  onClick={handleClearData}
                >
                  Clear All Data
                </button>
              </div>
            </div>

            {/* SYSTEM INFORMATION */}
            <div className="settings-card">
              <h3>System Information</h3>

              <div className="system-info">
                <p>
                  <strong>Application:</strong> EduSphere
                </p>
                <p>
                  <strong>Portal:</strong> Academic Management Portal
                </p>
                <p>
                  <strong>Version:</strong> 1.0
                </p>
                <p>
                  <strong>Technology:</strong> React JS
                </p>
                <p>
                  <strong>Storage:</strong> MySQL Database
                </p>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;

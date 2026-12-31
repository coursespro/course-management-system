-- ==========================================
-- SUNBEAM COURSE MANAGEMENT SYSTEM
-- DATABASE CREATION
-- ==========================================

CREATE DATABASE IF NOT EXISTS sunbeam_cms;

USE sunbeam_cms;

-- ==========================================
-- 1. USERS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    designation VARCHAR(100),
    role ENUM('admin','staff','reviewer') DEFAULT 'staff',
    status ENUM('active','inactive') DEFAULT 'active'
);

-- ==========================================
-- 2. COURSES TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(150) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_planned_hours DECIMAL(8,2) NOT NULL,
    status ENUM('planned','active','completed','cancelled')
    DEFAULT 'planned'
);

-- ==========================================
-- 3. MODULES TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS modules (
    module_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT,
    planned_hours DECIMAL(8,2) NOT NULL,
    status ENUM('planned','in_progress','completed')
    DEFAULT 'planned',

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id)
);

-- ==========================================
-- 4. SCHEDULES TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS schedules (
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_id INT NOT NULL,
    staff_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    session_type ENUM('lecture','lab','tutorial','seminar')
    NOT NULL,

    topic VARCHAR(255),

    status ENUM('scheduled','completed','cancelled')
    DEFAULT 'scheduled',

    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id),

    FOREIGN KEY (module_id)
    REFERENCES modules(module_id),

    FOREIGN KEY (staff_id)
    REFERENCES users(user_id),

    FOREIGN KEY (created_by)
    REFERENCES users(user_id),

    CHECK (end_time > start_time)
);

-- ==========================================
-- 5. TEACHING LOGS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS teaching_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT NOT NULL UNIQUE,
    staff_id INT NOT NULL,
    topics_covered TEXT NOT NULL,
    actual_start_time TIME NOT NULL,
    actual_end_time TIME NOT NULL,
    hours_completed DECIMAL(5,2) NOT NULL,
    remarks TEXT,

    status ENUM('pending','approved','rejected')
    DEFAULT 'pending',

    reviewed_by INT,
    rejection_reason TEXT,
    reviewed_at TIMESTAMP NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (schedule_id)
    REFERENCES schedules(schedule_id),

    FOREIGN KEY (staff_id)
    REFERENCES users(user_id),

    FOREIGN KEY (reviewed_by)
    REFERENCES users(user_id)
);

-- ==========================================
-- 6. VERIFY TABLES
-- ==========================================

SHOW TABLES;

DESC users;
DESC courses;
DESC modules;
DESC schedules;
DESC teaching_logs;

-- ==========================================
-- 7. INSERT USERS
-- ==========================================

INSERT INTO users
(name, email, password, phone, designation, role)
VALUES
('Admin', 'admin@sunbeam.com', 'demo123',
 '9876543210', 'Course Coordinator', 'admin'),

('Rahul Patil', 'rahul@sunbeam.com', 'demo123',
 '9876543211', 'Trainer', 'staff'),

('Priya Shah', 'priya@sunbeam.com', 'demo123',
 '9876543212', 'Faculty', 'staff');

-- ==========================================
-- 8. INSERT COURSES
-- ==========================================

INSERT INTO courses
(course_name, description, start_date, end_date,
 total_planned_hours, status)
VALUES
('MERN Stack Development',
 'Full Stack Web Development',
 '2027-01-01', '2027-04-01', 300, 'active'),

('Python Programming',
 'Python Programming Fundamentals',
 '2027-01-05', '2027-03-05', 120, 'active');

-- ==========================================
-- 9. INSERT MODULES
-- ==========================================

INSERT INTO modules
(course_id, module_name, description, planned_hours, status)
VALUES
(1, 'HTML and CSS', 'Frontend Fundamentals', 40, 'completed'),

(1, 'JavaScript', 'JavaScript Programming', 50, 'in_progress'),

(1, 'React JS', 'Frontend Development', 60, 'planned'),

(2, 'Python Basics', 'Python Fundamentals', 40, 'in_progress'),

(2, 'Python OOP', 'Object Oriented Programming', 30, 'planned');

-- ==========================================
-- 10. INSERT SCHEDULES
-- ==========================================

INSERT INTO schedules
(course_id, module_id, staff_id, schedule_date,
 start_time, end_time, session_type, topic, status, created_by)
VALUES
(1, 1, 2, '2027-01-02',
 '09:00:00', '11:00:00',
 'lecture', 'HTML Introduction', 'scheduled', 1),

(1, 2, 3, '2027-01-02',
 '11:30:00', '13:30:00',
 'lab', 'JavaScript Practical', 'scheduled', 1),

(2, 4, 2, '2027-01-03',
 '09:00:00', '11:00:00',
 'lecture', 'Python Variables', 'scheduled', 1);

-- ==========================================
-- 11. INSERT TEACHING LOGS
-- ==========================================

INSERT INTO teaching_logs
(schedule_id, staff_id, topics_covered,
 actual_start_time, actual_end_time,
 hours_completed, remarks)
VALUES
(1, 2, 'HTML Tags, Elements and Attributes',
 '09:00:00', '11:00:00',
 2.00, 'Lecture completed successfully');

-- ==========================================
-- 12. DISPLAY ALL RECORDS
-- ==========================================

SELECT * FROM users;

SELECT * FROM courses;

SELECT * FROM modules;

SELECT * FROM schedules;

SELECT * FROM teaching_logs;

-- ==========================================
-- 13. JOIN QUERIES
-- ==========================================

-- Display course names with modules

SELECT
    c.course_name,
    m.module_name,
    m.planned_hours
FROM courses c
INNER JOIN modules m
ON c.course_id = m.course_id;

-- Display staff schedules

SELECT
    u.name AS staff_name,
    c.course_name,
    m.module_name,
    s.schedule_date,
    s.start_time,
    s.end_time
FROM schedules s
INNER JOIN users u
ON s.staff_id = u.user_id
INNER JOIN courses c
ON s.course_id = c.course_id
INNER JOIN modules m
ON s.module_id = m.module_id;

-- Display pending teaching logs

SELECT *
FROM teaching_logs
WHERE status = 'pending';
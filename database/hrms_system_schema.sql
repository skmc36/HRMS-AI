-- HRMS System MySQL schema + base seed data
-- Safe to run multiple times.

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS hrms_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hrms_system;

-- ---------------------------------------------------------------------------
-- Table: job_posts
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  dept VARCHAR(255) NOT NULL,
  location VARCHAR(255) DEFAULT '',
  type VARCHAR(100) DEFAULT 'Full-time',
  salary VARCHAR(255) DEFAULT '',
  applicants INT NOT NULL DEFAULT 0,
  color VARCHAR(40) DEFAULT 'blue',
  description TEXT,
  openings INT NOT NULL DEFAULT 1,
  is_remote TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Base seed rows (idempotent by title + dept)
INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'Senior Software Engineer', 'Engineering', 'Bengaluru / Remote', 'Full-time', 'INR 30-45 LPA', 42, 'blue', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'Senior Software Engineer' AND dept = 'Engineering'
);

INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'Product Manager - Growth', 'Product', 'Bengaluru', 'Full-time', 'INR 28-38 LPA', 31, 'purple', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'Product Manager - Growth' AND dept = 'Product'
);

INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'Data Scientist', 'Data & Analytics', 'Remote', 'Full-time', 'INR 25-35 LPA', 58, 'green', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'Data Scientist' AND dept = 'Data & Analytics'
);

INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'Sales Account Executive', 'Sales', 'Mumbai', 'Full-time', 'INR 18-26 LPA + OTE', 24, 'orange', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'Sales Account Executive' AND dept = 'Sales'
);

INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'UX Designer', 'Design', 'Bengaluru', 'Full-time', 'INR 20-28 LPA', 19, 'blue', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'UX Designer' AND dept = 'Design'
);

INSERT INTO job_posts (title, dept, location, type, salary, applicants, color, description, openings, is_remote)
SELECT 'DevOps Engineer', 'Engineering', 'Remote', 'Contract', 'INR 8000-12000/hr', 15, 'purple', '', 1, 0
WHERE NOT EXISTS (
  SELECT 1 FROM job_posts WHERE title = 'DevOps Engineer' AND dept = 'Engineering'
);

-- ---------------------------------------------------------------------------
-- Table: interview_links
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS interview_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  initials VARCHAR(10) NOT NULL,
  role VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40) DEFAULT '',
  score INT NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  interview_date VARCHAR(60) DEFAULT NULL,
  interview_time VARCHAR(30) DEFAULT NULL,
  platform VARCHAR(100) DEFAULT NULL,
  link TEXT,
  outcome VARCHAR(40) DEFAULT NULL,
  email_sent TINYINT(1) NOT NULL DEFAULT 0,
  interview_type VARCHAR(100) DEFAULT 'Technical',
  interviewer VARCHAR(255) DEFAULT '',
  duration VARCHAR(50) DEFAULT '45 min',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Base seed rows (idempotent by name + role + email)
INSERT INTO interview_links (name, initials, role, email, phone, score, status, interview_date, interview_time, platform, link, outcome, email_sent, interview_type, interviewer, duration, notes)
SELECT 'Ravi Kumar', 'RK', 'Sr. Frontend Engineer', 'ravi.kumar@email.com', '+91 98765 43210', 94, 'Scheduled', 'Apr 12, 2025', '10:00 AM', 'Teams', 'https://teams.microsoft.com/l/meetup-join/eversoft-rk', NULL, 0, 'Technical', 'Eva AI', '45 min', ''
WHERE NOT EXISTS (
  SELECT 1 FROM interview_links WHERE name = 'Ravi Kumar' AND role = 'Sr. Frontend Engineer' AND email = 'ravi.kumar@email.com'
);

INSERT INTO interview_links (name, initials, role, email, phone, score, status, interview_date, interview_time, platform, link, outcome, email_sent, interview_type, interviewer, duration, notes)
SELECT 'Ananya Singh', 'AS', 'Data Scientist', 'ananya.singh@email.com', '+91 87654 32109', 88, 'Pending', 'Apr 14, 2025', '11:30 AM', 'Zoom', NULL, NULL, 0, 'Technical', 'Eva AI', '45 min', ''
WHERE NOT EXISTS (
  SELECT 1 FROM interview_links WHERE name = 'Ananya Singh' AND role = 'Data Scientist' AND email = 'ananya.singh@email.com'
);

INSERT INTO interview_links (name, initials, role, email, phone, score, status, interview_date, interview_time, platform, link, outcome, email_sent, interview_type, interviewer, duration, notes)
SELECT 'Vikram Nair', 'VN', 'DevOps Engineer', 'vikram.nair@email.com', '+91 76543 21098', 82, 'Pending', NULL, NULL, NULL, NULL, NULL, 0, 'Technical', 'Eva AI', '45 min', ''
WHERE NOT EXISTS (
  SELECT 1 FROM interview_links WHERE name = 'Vikram Nair' AND role = 'DevOps Engineer' AND email = 'vikram.nair@email.com'
);

INSERT INTO interview_links (name, initials, role, email, phone, score, status, interview_date, interview_time, platform, link, outcome, email_sent, interview_type, interviewer, duration, notes)
SELECT 'Priya Mehta', 'PM', 'Product Manager', 'priya.mehta@email.com', '+91 65432 10987', 71, 'Completed', 'Apr 9, 2025', '2:00 PM', 'Teams', 'https://teams.microsoft.com/l/meetup-join/eversoft-pm', 'Selected', 0, 'Technical', 'Eva AI', '45 min', ''
WHERE NOT EXISTS (
  SELECT 1 FROM interview_links WHERE name = 'Priya Mehta' AND role = 'Product Manager' AND email = 'priya.mehta@email.com'
);

INSERT INTO interview_links (name, initials, role, email, phone, score, status, interview_date, interview_time, platform, link, outcome, email_sent, interview_type, interviewer, duration, notes)
SELECT 'Arjun Das', 'AD', 'Backend Engineer', 'arjun.das@email.com', '+91 54321 09876', 79, 'Completed', 'Apr 10, 2025', '3:30 PM', 'Zoom', 'https://teams.microsoft.com/l/meetup-join/eversoft-ad', 'Waitlisted', 0, 'Technical', 'Eva AI', '45 min', ''
WHERE NOT EXISTS (
  SELECT 1 FROM interview_links WHERE name = 'Arjun Das' AND role = 'Backend Engineer' AND email = 'arjun.das@email.com'
);

-- ---------------------------------------------------------------------------
-- Table: resume_scores
-- Stores every scored resume (paste or PDF upload) for the Resume Scoring UI
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resume_scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  initials VARCHAR(10) NOT NULL,
  role VARCHAR(255) NOT NULL,
  score INT NOT NULL DEFAULT 0,
  technical INT NOT NULL DEFAULT 0,
  experience INT NOT NULL DEFAULT 0,
  domain INT NOT NULL DEFAULT 0,
  gap TEXT,
  skills JSON,
  missing JSON,
  source VARCHAR(100) NOT NULL DEFAULT 'Upload',
  formatted TINYINT(1) NOT NULL DEFAULT 0,
  uploaded TINYINT(1) NOT NULL DEFAULT 1,
  file_name VARCHAR(255) DEFAULT NULL,
  resume_text LONGTEXT,
  jd_text LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

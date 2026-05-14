export const employees = [
  { id: 1, name: 'Priya Sharma',   initials: 'PS', dept: 'Engineering', role: 'Sr. Engineer',        manager: 'Ankit R',  level: 'L5', band: '₹25–35L', tenure: '2.1yr', risk: 'Low',    status: 'Active',   location: 'Bengaluru', join: 'Jan 2023' },
  { id: 2, name: 'Amit Verma',     initials: 'AV', dept: 'Product',     role: 'Product Manager',      manager: 'Sara K',   level: 'L6', band: '₹30–42L', tenure: '3.4yr', risk: 'Medium', status: 'Active',   location: 'Remote',    join: 'Mar 2022' },
  { id: 3, name: 'Sara Johnson',   initials: 'SJ', dept: 'Sales',       role: 'AE Manager',           manager: 'CEO',      level: 'L7', band: '₹35–50L', tenure: '4.2yr', risk: 'Low',    status: 'Active',   location: 'Mumbai',    join: 'Jun 2021' },
  { id: 4, name: 'Dev Patel',      initials: 'DP', dept: 'HR',          role: 'HR Business Partner',  manager: 'CEO',      level: 'L4', band: '₹18–24L', tenure: '1.2yr', risk: 'Low',    status: 'Active',   location: 'Delhi',     join: 'Aug 2023' },
  { id: 5, name: 'Meera R.',       initials: 'MR', dept: 'Finance',     role: 'Financial Analyst',    manager: 'CFO',      level: 'L4', band: '₹20–28L', tenure: '2.5yr', risk: 'High',   status: 'On Leave', location: 'Bengaluru', join: 'Dec 2022' },
  { id: 6, name: 'James K.',       initials: 'JK', dept: 'Engineering', role: 'Software Engineer',    manager: 'Priya S',  level: 'L4', band: '₹22–30L', tenure: '0.8yr', risk: 'Low',    status: 'Active',   location: 'Remote',    join: 'Sep 2024' },
  { id: 7, name: 'Ananya Singh',   initials: 'AS', dept: 'Data',        role: 'Data Scientist',       manager: 'Amit V',   level: 'L5', band: '₹26–36L', tenure: '1.8yr', risk: 'Medium', status: 'Active',   location: 'Bengaluru', join: 'Feb 2023' },
  { id: 8, name: 'Vikram Nair',    initials: 'VN', dept: 'Engineering', role: 'DevOps Engineer',      manager: 'Priya S',  level: 'L5', band: '₹24–34L', tenure: '3.1yr', risk: 'Low',    status: 'Active',   location: 'Bengaluru', join: 'Apr 2022' },
];

export const departments = [
  { name: 'Engineering', count: 412, pct: 32, color: 'var(--accent)' },
  { name: 'Sales & BD',  count: 218, pct: 17, color: 'var(--accent2)' },
  { name: 'Operations',  count: 186, pct: 15, color: 'var(--accent3)' },
  { name: 'Product',     count: 154, pct: 12, color: 'var(--accent4)' },
  { name: 'HR & Admin',  count: 98,  pct: 8,  color: 'var(--warn)' },
  { name: 'Finance',     count: 82,  pct: 6,  color: '#a78bfa' },
];

export const payrollSteps = [
  { step: 'Data Collection',  status: 'Complete', date: 'Apr 1' },
  { step: 'Tax Calculation',  status: 'Complete', date: 'Apr 2' },
  { step: 'Approval',         status: 'Pending',  date: 'Apr 4' },
  { step: 'Bank Transfer',    status: 'Pending',  date: 'Apr 5' },
  { step: 'Payslip Dispatch', status: 'Pending',  date: 'Apr 6' },
];

export const jobListings = [
  { id: 1, title: 'Senior Software Engineer',    dept: 'Engineering',     location: 'Bengaluru / Remote', type: 'Full-time', salary: '₹30–45 LPA',         applicants: 42,  color: 'blue' },
  { id: 2, title: 'Product Manager — Growth',    dept: 'Product',         location: 'Bengaluru',          type: 'Full-time', salary: '₹28–38 LPA',         applicants: 31,  color: 'purple' },
  { id: 3, title: 'Data Scientist',              dept: 'Data & Analytics',location: 'Remote',             type: 'Full-time', salary: '₹25–35 LPA',         applicants: 58,  color: 'green' },
  { id: 4, title: 'Sales Account Executive',     dept: 'Sales',           location: 'Mumbai',             type: 'Full-time', salary: '₹18–26 LPA + OTE',   applicants: 24,  color: 'orange' },
  { id: 5, title: 'UX Designer',                 dept: 'Design',          location: 'Bengaluru',          type: 'Full-time', salary: '₹20–28 LPA',         applicants: 19,  color: 'blue' },
  { id: 6, title: 'DevOps Engineer',             dept: 'Engineering',     location: 'Remote',             type: 'Contract',  salary: '₹8,000–12,000/hr',   applicants: 15,  color: 'purple' },
];

export const recruitPipeline = [
  { stage: 'Applied',   count: 48, color: 'blue',   cards: [
    { name: 'Ravi K',   role: 'Sr. Engineer', score: '92%' },
    { name: 'Sunita M', role: 'PM',           score: '88%' },
    { name: 'Alex W',   role: 'Designer',     score: '85%' },
  ]},
  { stage: 'Screening', count: 22, color: 'orange', cards: [
    { name: 'Chen L',   role: 'DevOps',       score: '90%' },
    { name: 'Maria S',  role: 'Sales',        score: '82%' },
  ]},
  { stage: 'Interview', count: 15, color: 'purple', cards: [
    { name: 'James B',  role: 'Backend',      score: '94%' },
    { name: 'Priya A',  role: 'Data',         score: '91%' },
  ]},
  { stage: 'Offer',     count: 8,  color: 'green',  cards: [
    { name: 'Ananya R', role: 'SRE',          score: '96%' },
  ]},
];

export const tasks = [
  { id: 1, title: 'Prepare Q2 payroll report',   due: 'Apr 8',  assignee: 'Priya S',  stage: 'todo',       priority: 'high' },
  { id: 2, title: 'Review contractor NDA',        due: 'Apr 7',  assignee: 'Dev P',    stage: 'todo',       priority: 'medium' },
  { id: 3, title: 'Onboarding — James B',         due: 'Apr 6',  assignee: 'HR Team',  stage: 'inprogress', priority: 'high' },
  { id: 4, title: 'Benefits renewal process',     due: 'Apr 10', assignee: 'Finance',  stage: 'inprogress', priority: 'medium' },
  { id: 5, title: 'Policy update document',       due: 'Apr 5',  assignee: 'Amit V',   stage: 'review',     priority: 'low' },
  { id: 6, title: 'Q2 engagement survey analysis',due: 'Apr 5',  assignee: 'Sara J',   stage: 'review',     priority: 'medium' },
  { id: 7, title: 'March payroll run',            due: 'Apr 2',  assignee: 'System',   stage: 'done',       priority: 'high' },
  { id: 8, title: 'EOR contracts signed',         due: 'Apr 1',  assignee: 'Legal',    stage: 'done',       priority: 'high' },
  { id: 9, title: 'Update leave policy FY25',     due: 'Apr 12', assignee: 'Dev P',    stage: 'todo',       priority: 'low' },
  { id: 10, title: 'Compensation benchmark study',due: 'Apr 15', assignee: 'Sara J',   stage: 'inprogress', priority: 'high' },
];

export const submissions = [
  { id: 1, employee: 'Priya S',  type: 'Code Review', title: 'Auth Module Refactor',    submitted: 'Apr 3', reviewer: 'Ankit R', status: 'Approved',  aiScore: 94 },
  { id: 2, employee: 'Amit V',   type: 'Document',    title: 'Q2 Roadmap Draft',         submitted: 'Apr 3', reviewer: 'Sara K',  status: 'Pending',   aiScore: 88 },
  { id: 3, employee: 'Dev P',    type: 'Report',      title: 'HR Policy Update',         submitted: 'Apr 2', reviewer: 'CEO',     status: 'Approved',  aiScore: 91 },
  { id: 4, employee: 'James B',  type: 'Code Review', title: 'API Rate Limiter',         submitted: 'Apr 2', reviewer: 'Priya S', status: 'In Review', aiScore: 82 },
  { id: 5, employee: 'Meera R',  type: 'Report',      title: 'Financial Summary Q1',     submitted: 'Apr 1', reviewer: 'CFO',     status: 'Approved',  aiScore: 96 },
  { id: 6, employee: 'Chen L',   type: 'Design',      title: 'System Architecture v2',   submitted: 'Apr 4', reviewer: 'CTO',     status: 'Pending',   aiScore: 79 },
];

export const leaveRequests = [
  { id: 1, employee: 'Priya Sharma', type: 'Annual Leave',    from: 'Apr 14', to: 'Apr 18', days: 5,  status: 'Approved' },
  { id: 2, employee: 'Amit Verma',   type: 'Sick Leave',      from: 'Apr 5',  to: 'Apr 5',  days: 1,  status: 'Approved' },
  { id: 3, employee: 'Dev Patel',    type: 'Casual Leave',    from: 'Apr 10', to: 'Apr 11', days: 2,  status: 'Pending' },
  { id: 4, employee: 'Meera R.',     type: 'Maternity Leave', from: 'Apr 20', to: 'Jul 20', days: 90, status: 'Approved' },
  { id: 5, employee: 'James K.',     type: 'Annual Leave',    from: 'Apr 28', to: 'May 2',  days: 5,  status: 'Pending' },
];

export const checkinLog = [
  { time: '09:14 AM', event: 'Check In',      location: 'Office',   color: 'success' },
  { time: '01:02 PM', event: 'Break Start',   location: '—',        color: 'warn' },
  { time: '01:44 PM', event: 'Break End',     location: '—',        color: 'success' },
  { time: '03:30 PM', event: 'Remote Switch', location: 'Home',     color: 'accent' },
];

export const teamStatus = [
  { name: 'Priya Sharma', status: 'In Office', since: '09:02 AM' },
  { name: 'Amit Verma',   status: 'Remote',    since: '08:48 AM' },
  { name: 'Dev Patel',    status: 'On Break',  since: '01:10 PM' },
  { name: 'Sara Johnson', status: 'Absent',    since: '—' },
];

export const pendingActions = [
  { label: '3 payroll approvals',   color: 'orange', path: '/payroll/run' },
  { label: '7 leave requests',      color: 'blue',   path: '/employees/leave' },
  { label: '2 onboarding steps',    color: 'purple', path: '/payroll/contractor-mgmt' },
  { label: '4 performance reviews', color: 'green',  path: '/hr/perform' },
];

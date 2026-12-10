import { connectDatabase, disconnectDatabase } from '../config/db';
import { Permission } from '../models/Permission';
import { Role } from '../models/Role';
import { User } from '../models/User';
import { CourseCategory } from '../models/CourseCategory';
import { Trainer } from '../models/Trainer';
import { Course } from '../models/Course';
import { Batch } from '../models/Batch';
import { Student } from '../models/Student';
import { Admission } from '../models/Admission';
import { Enquiry } from '../models/Enquiry';
import { Fee } from '../models/Fee';
import { Payment } from '../models/Payment';
import { Attendance } from '../models/Attendance';
import { Certificate } from '../models/Certificate';
import { Placement } from '../models/Placement';
import { Testimonial } from '../models/Testimonial';
import { Gallery } from '../models/Gallery';
import { Blog } from '../models/Blog';
import { Event } from '../models/Event';
import { Banner } from '../models/Banner';
import { Page } from '../models/Page';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { Notification } from '../models/Notification';
import { ContactMessage } from '../models/ContactMessage';
import { Newsletter } from '../models/Newsletter';
import { slugify } from '../utils/slugify';

export async function runSeed() {
  console.log('[Seed] Seeding database...');

  // 1. Permissions & Roles
  const permissionList = [
    { key: '*', module: 'System', action: 'All', description: 'Full system access' },
    { key: 'courses.manage', module: 'Courses', action: 'Manage', description: 'Create, edit, delete courses & categories' },
    { key: 'students.manage', module: 'Students', action: 'Manage', description: 'Manage student profiles & batches' },
    { key: 'admissions.manage', module: 'Admissions', action: 'Manage', description: 'Review and approve admissions' },
    { key: 'enquiries.manage', module: 'Enquiries', action: 'Manage', description: 'Manage student enquiries' },
    { key: 'attendance.manage', module: 'Attendance', action: 'Manage', description: 'Mark and view attendance' },
    { key: 'fees.manage', module: 'Fees', action: 'Manage', description: 'Manage fees and record payments' },
    { key: 'cms.manage', module: 'CMS', action: 'Manage', description: 'Manage website pages, banners, blogs, events' },
    { key: 'portal.student', module: 'Portal', action: 'View', description: 'Access student portal' },
  ];

  for (const p of permissionList) {
    await Permission.findOneAndUpdate({ key: p.key }, p, { upsert: true, new: true });
  }

  const rolesData = [
    { name: 'Super Admin', description: 'Full unrestricted platform owner', permissions: ['*'] },
    {
      name: 'Admin',
      description: 'Institute administrator with full operational control',
      permissions: ['*'],
    },
    {
      name: 'Manager',
      description: 'Operations manager for courses, batches, and reports',
      permissions: ['courses.manage', 'students.manage', 'admissions.manage', 'enquiries.manage', 'attendance.manage', 'fees.manage', 'cms.manage'],
    },
    {
      name: 'Admission Staff',
      description: 'Handles enquiries, admissions, and front-desk onboarding',
      permissions: ['admissions.manage', 'enquiries.manage', 'students.manage'],
    },
    {
      name: 'Trainer',
      description: 'Faculty member managing assigned batches and attendance',
      permissions: ['attendance.manage', 'students.manage'],
    },
    {
      name: 'Student',
      description: 'Enrolled learner accessing the Student Portal',
      permissions: ['portal.student'],
    },
  ];

  const roleMap = new Map<string, any>();
  for (const r of rolesData) {
    const doc = await Role.findOneAndUpdate({ name: r.name }, r, { upsert: true, new: true });
    roleMap.set(r.name, doc);
  }

  // 2. Users
  async function ensureUser(name: string, email: string, password: string, role: any, phone: string) {
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name,
        email,
        password,
        role,
        roleRef: roleMap.get(role)?._id,
        phone,
        isActive: true,
      });
    }
    return user;
  }

  const adminUser = await ensureUser('Dr. Rajesh Sharma', 'admin@apextech.edu', 'Admin@123', 'Super Admin', '+91 98765 43210');
  await ensureUser('Priya Nair', 'manager@apextech.edu', 'Manager@123', 'Manager', '+91 98765 43211');
  await ensureUser('Karan Verma', 'admissions@apextech.edu', 'Staff@123', 'Admission Staff', '+91 98765 43212');
  const trainerUser = await ensureUser('Vikram Malhotra', 'vikram@apextech.edu', 'Trainer@123', 'Trainer', '+91 98765 43213');
  const studentUser1 = await ensureUser('Aarav Mehta', 'student@apextech.edu', 'Student@123', 'Student', '+91 98111 22334');
  const studentUser2 = await ensureUser('Sneha Iyer', 'sneha@apextech.edu', 'Student@123', 'Student', '+91 98111 22335');

  // 3. Course Categories (All 18 initial sample categories)
  const categoryNames = [
    { name: 'Basic Computer Courses', icon: 'Laptop', description: 'Essential everyday computing, typing, internet, and digital literacy.' },
    { name: 'Computer Fundamentals', icon: 'Cpu', description: 'Core operating systems, hardware basics, file management, and productivity.' },
    { name: 'MS Office', icon: 'FileText', description: 'Master Word, PowerPoint, Outlook, and office automation workflows.' },
    { name: 'Advanced Excel', icon: 'Table', description: 'Formulas, PivotTables, Power Query, dashboards, and VBA macros.' },
    { name: 'Tally Prime with GST', icon: 'Calculator', description: 'Practical accounting, inventory, GST filing, TDS, and payroll in Tally Prime.' },
    { name: 'Graphic Designing', icon: 'Palette', description: 'Photoshop, Illustrator, CorelDRAW, and visual brand identity creation.' },
    { name: 'Web Designing', icon: 'Layout', description: 'Responsive HTML5, CSS3, Tailwind CSS, and modern web layouts.' },
    { name: 'Frontend Development', icon: 'Code2', description: 'Modern JavaScript, TypeScript, React.js, and Next.js engineering.' },
    { name: 'Full Stack Web Development', icon: 'Layers', description: 'End-to-end MERN / Next.js + Node.js + MongoDB application development.' },
    { name: 'Python Programming', icon: 'Terminal', description: 'Python syntax, OOP, automation, APIs, and backend foundations.' },
    { name: 'Java Programming', icon: 'Coffee', description: 'Core Java, Collections, Spring Boot fundamentals, and enterprise coding.' },
    { name: 'C Programming', icon: 'Binary', description: 'Structured programming, pointers, memory management, and logic building.' },
    { name: 'C++ Programming', icon: 'Braces', description: 'Object-oriented C++, STL, and competitive data structures.' },
    { name: 'Data Analytics', icon: 'BarChart3', description: 'SQL, Python, Power BI, Excel analytics, and business storytelling.' },
    { name: 'Digital Marketing', icon: 'Megaphone', description: 'SEO, Google Ads, Meta Ads, social media strategy, and analytics.' },
    { name: 'Hardware and Networking', icon: 'Server', description: 'PC assembly, troubleshooting, LAN/WAN, routing, and Windows/Linux admin.' },
    { name: 'Cyber Security', icon: 'ShieldCheck', description: 'Network security, ethical hacking foundations, OWASP, and SOC basics.' },
    { name: 'UI/UX Design', icon: 'Figma', description: 'User research, wireframing, Figma prototyping, and design systems.' },
  ];

  const catMap = new Map<string, any>();
  for (let i = 0; i < categoryNames.length; i++) {
    const c = categoryNames[i];
    const doc = await CourseCategory.findOneAndUpdate(
      { slug: slugify(c.name) },
      { ...c, slug: slugify(c.name), order: i + 1, isActive: true },
      { upsert: true, new: true }
    );
    catMap.set(c.name, doc);
  }

  // 4. Trainers
  const trainersSeed = [
    {
      userId: trainerUser._id,
      name: 'Vikram Malhotra',
      email: 'vikram@apextech.edu',
      phone: '+91 98765 43213',
      qualification: 'M.Tech in Computer Science',
      experience: '11+ Years',
      designation: 'Lead Full Stack Architect',
      skills: ['Next.js', 'React', 'Node.js', 'MongoDB', 'TypeScript', 'AWS'],
      bio: 'Former senior software engineer specializing in scalable MERN and cloud-native web applications.',
      photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
      socialLinks: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
      status: 'Active',
    },
    {
      name: 'Ananya Deshmukh',
      email: 'ananya@apextech.edu',
      phone: '+91 98765 43214',
      qualification: 'M.Sc. Data Science',
      experience: '8+ Years',
      designation: 'Senior Data Analytics & Python Trainer',
      skills: ['Python', 'SQL', 'Power BI', 'Tableau', 'Advanced Excel', 'Pandas'],
      bio: 'Guided over 1,400 students into data analyst and business intelligence roles across top IT firms.',
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
      socialLinks: { linkedin: 'https://linkedin.com' },
      status: 'Active',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan@apextech.edu',
      phone: '+91 98765 43215',
      qualification: 'B.E. Electronics & CEH Certified',
      experience: '9+ Years',
      designation: 'Cyber Security & Networking Head',
      skills: ['CCNA', 'Linux', 'Ethical Hacking', 'Network Security', 'Cloud Security'],
      bio: 'Certified Ethical Hacker and infrastructure specialist focusing on hands-on lab defense.',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
      socialLinks: { linkedin: 'https://linkedin.com' },
      status: 'Active',
    },
    {
      name: 'Meera Krishnan',
      email: 'meera@apextech.edu',
      phone: '+91 98765 43216',
      qualification: 'M.Com & Certified Tally Master',
      experience: '10+ Years',
      designation: 'Accounts, Tally Prime & Design Mentor',
      skills: ['Tally Prime', 'GST Filing', 'Advanced Excel', 'Figma', 'Adobe Photoshop'],
      bio: 'Specializes in practical business accounting workflows, GST compliance, and visual design.',
      photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
      socialLinks: { linkedin: 'https://linkedin.com' },
      status: 'Active',
    },
  ];

  const trainerMap = new Map<string, any>();
  for (const t of trainersSeed) {
    const doc = await Trainer.findOneAndUpdate({ email: t.email }, t, { upsert: true, new: true });
    trainerMap.set(t.email, doc);
  }

  // 5. Courses
  const coursesSeed = [
    {
      name: 'Full Stack Web Development (MERN & Next.js)',
      slug: 'full-stack-web-development',
      category: catMap.get('Full Stack Web Development')._id,
      trainer: trainerMap.get('vikram@apextech.edu')._id,
      duration: '6 Months',
      fees: 45000,
      discountedFees: 36000,
      level: 'Beginner',
      mode: 'Hybrid',
      thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
      shortDescription: 'Build production-grade full stack web apps using React, Next.js, TypeScript, Node.js, Express, and MongoDB.',
      fullDescription: 'A comprehensive project-driven bootcamp covering frontend architecture, REST API engineering, MongoDB modeling, JWT authentication, cloud deployment, and real-world capstone projects.',
      syllabus: ['HTML5, CSS3 & Tailwind CSS', 'JavaScript ES6+ & TypeScript', 'React.js & Next.js App Router', 'Node.js, Express & REST APIs', 'MongoDB & Mongoose Aggregation', 'JWT Auth, Testing & Cloud Deployment'],
      modules: [
        { title: 'Module 1: Web Foundations & Tailwind CSS', duration: '4 Weeks', topics: ['Semantic HTML5', 'Flexbox & Grid', 'Responsive UI Systems'] },
        { title: 'Module 2: JavaScript & TypeScript Mastery', duration: '5 Weeks', topics: ['Async/Await', 'DOM & Fetch API', 'Strict TypeScript'] },
        { title: 'Module 3: React & Next.js Frontend', duration: '6 Weeks', topics: ['Hooks & Context', 'App Router & SSR', 'Forms with Zod'] },
        { title: 'Module 4: Backend API & MongoDB', duration: '6 Weeks', topics: ['Express REST Architecture', 'Mongoose Schemas', 'JWT & RBAC Security'] },
      ],
      learningOutcomes: ['Deploy 4 full-stack portfolio applications', 'Write clean TypeScript on frontend and backend', 'Design secure REST APIs with MongoDB'],
      eligibility: '12th Pass / Any Graduate / Career Switchers',
      certificationInfo: 'Verified Full Stack Developer Certificate with Capstone Evaluation',
      isFeatured: true,
      isActive: true,
      seoTitle: 'Full Stack Web Development Course | ApexTech',
      seoDescription: 'Learn Next.js, React, Node.js, and MongoDB with live practical labs and placement assistance.',
    },
    {
      name: 'Data Analytics with Python, SQL & Power BI',
      slug: 'data-analytics-python-power-bi',
      category: catMap.get('Data Analytics')._id,
      trainer: trainerMap.get('ananya@apextech.edu')._id,
      duration: '4 Months',
      fees: 32000,
      discountedFees: 26500,
      level: 'Beginner',
      mode: 'Hybrid',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
      shortDescription: 'Master Advanced Excel, SQL querying, Python Pandas, and interactive Power BI executive dashboards.',
      fullDescription: 'Designed for aspiring data and business analysts. Work on real e-commerce, finance, and healthcare datasets from day one.',
      syllabus: ['Advanced Excel & Dashboards', 'Relational SQL & Joins', 'Python, NumPy & Pandas', 'Power BI DAX & Storytelling'],
      modules: [
        { title: 'Module 1: Excel & Business Metrics', duration: '3 Weeks', topics: ['PivotTables', 'XLOOKUP & Power Query'] },
        { title: 'Module 2: SQL Database Analytics', duration: '4 Weeks', topics: ['Window Functions', 'CTEs & Aggregations'] },
        { title: 'Module 3: Python & Power BI', duration: '7 Weeks', topics: ['Pandas Cleaning', 'DAX Measures & Interactive Reports'] },
      ],
      learningOutcomes: ['Build executive BI dashboards', 'Clean and analyze multi-million row datasets', 'Ace technical SQL interviews'],
      eligibility: 'Any Graduate or Final Year Student',
      certificationInfo: 'Certified Data Analyst Credential',
      isFeatured: true,
      isActive: true,
      seoTitle: 'Data Analytics Training | Python, SQL, Power BI',
      seoDescription: 'Become a job-ready Data Analyst with hands-on Python, SQL, and Power BI training.',
    },
    {
      name: 'Tally Prime with GST & Business Accounting',
      slug: 'tally-prime-with-gst',
      category: catMap.get('Tally Prime with GST')._id,
      trainer: trainerMap.get('meera@apextech.edu')._id,
      duration: '3 Months',
      fees: 14000,
      discountedFees: 11500,
      level: 'Beginner',
      mode: 'Offline',
      thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
      shortDescription: 'Complete computerized accounting, GST return preparation, e-Invoicing, TDS, and payroll in Tally Prime.',
      fullDescription: 'Practical accounting course tailored for commerce students, business owners, and accounts executives.',
      syllabus: ['Accounting Principles & Ledgers', 'Inventory & Voucher Entry', 'GST Billing, GSTR-1 & GSTR-3B', 'TDS, Payroll & Balance Sheet Finalization'],
      modules: [
        { title: 'Module 1: Core Accounting & Tally Setup', duration: '4 Weeks', topics: ['Company Creation', 'Daybook & Trial Balance'] },
        { title: 'Module 2: GST & Statutory Compliance', duration: '5 Weeks', topics: ['CGST/SGST/IGST', 'E-Way Bill & Returns'] },
      ],
      learningOutcomes: ['Manage end-to-end company accounts independently', 'Prepare accurate GST returns'],
      eligibility: '10th / 12th / Commerce Students',
      certificationInfo: 'Tally Prime & GST Practitioner Certificate',
      isFeatured: true,
      isActive: true,
      seoTitle: 'Tally Prime with GST Course | ApexTech',
      seoDescription: 'Hands-on Tally Prime, GST, TDS, and Payroll certification course.',
    },
    {
      name: 'UI/UX Design & Figma Product Prototyping',
      slug: 'ui-ux-design-figma',
      category: catMap.get('UI/UX Design')._id,
      trainer: trainerMap.get('meera@apextech.edu')._id,
      duration: '3.5 Months',
      fees: 28000,
      discountedFees: 22900,
      level: 'Beginner',
      mode: 'Hybrid',
      thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
      shortDescription: 'Learn user research, information architecture, wireframing, Figma auto-layout, and design systems.',
      fullDescription: 'Create portfolio-ready mobile and web product case studies using industry-standard UX methodologies and Figma.',
      syllabus: ['Design Thinking & User Research', 'Wireframing & User Flows', 'Visual Hierarchy & Typography', 'Figma Components & Prototyping'],
      modules: [
        { title: 'Module 1: UX Foundations', duration: '4 Weeks', topics: ['Personas', 'Journey Mapping', 'Usability Testing'] },
        { title: 'Module 2: UI Craft & Figma Systems', duration: '6 Weeks', topics: ['Auto Layout', 'Design Tokens', 'Interactive Prototypes'] },
      ],
      learningOutcomes: ['Publish 2 complete Behance/Dribbble UX case studies', 'Design responsive web & mobile interfaces'],
      eligibility: 'Open to all creative learners',
      certificationInfo: 'Certified UI/UX Product Designer',
      isFeatured: true,
      isActive: true,
      seoTitle: 'UI/UX Design Course with Figma',
      seoDescription: 'Master UI/UX Design, Wireframing, and Figma Prototyping.',
    },
    {
      name: 'Cyber Security & Ethical Hacking Foundations',
      slug: 'cyber-security-ethical-hacking',
      category: catMap.get('Cyber Security')._id,
      trainer: trainerMap.get('rohan@apextech.edu')._id,
      duration: '4 Months',
      fees: 36000,
      discountedFees: 29900,
      level: 'Intermediate',
      mode: 'Offline',
      thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
      shortDescription: 'Hands-on network defense, Linux security, vulnerability assessment, OWASP Top 10, and SIEM monitoring.',
      fullDescription: 'Train in isolated cyber range labs to identify vulnerabilities, harden servers, and defend enterprise networks.',
      syllabus: ['Networking & TCP/IP Deep Dive', 'Linux & Bash Security', 'Web App Security (OWASP)', 'Penetration Testing & SOC Basics'],
      modules: [
        { title: 'Module 1: Network & OS Security', duration: '6 Weeks', topics: ['Packet Analysis', 'Firewalls & VPNs'] },
        { title: 'Module 2: Application Pentesting', duration: '8 Weeks', topics: ['XSS & SQLi Prevention', 'Security Auditing'] },
      ],
      learningOutcomes: ['Conduct structured vulnerability assessments', 'Prepare for entry-level SOC & security roles'],
      eligibility: 'Basic networking or programming knowledge',
      certificationInfo: 'Cyber Security Practitioner Certificate',
      isFeatured: true,
      isActive: true,
      seoTitle: 'Cyber Security & Ethical Hacking Course',
      seoDescription: 'Practical cyber security training with real lab environments.',
    },
    {
      name: 'Python Programming & Automation Mastery',
      slug: 'python-programming-mastery',
      category: catMap.get('Python Programming')._id,
      trainer: trainerMap.get('ananya@apextech.edu')._id,
      duration: '2.5 Months',
      fees: 18000,
      discountedFees: 14500,
      level: 'Beginner',
      mode: 'Hybrid',
      thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80',
      shortDescription: 'From zero to building automation scripts, REST APIs, and object-oriented Python applications.',
      fullDescription: 'Build strong programming logic with Python 3, file handling, APIs, databases, and automation projects.',
      syllabus: ['Python Syntax & Data Structures', 'Functions, Modules & OOP', 'File & API Automation', 'Database Connectivity'],
      modules: [{ title: 'Core & Applied Python', duration: '10 Weeks', topics: ['Lists/Dicts', 'OOP', 'FastAPI Intro'] }],
      learningOutcomes: ['Write clean modular Python code', 'Automate repetitive workflows'],
      eligibility: '10th Pass / Beginners welcome',
      certificationInfo: 'Python Programming Specialist Certificate',
      isFeatured: false,
      isActive: true,
      seoTitle: 'Python Programming Course | ApexTech',
      seoDescription: 'Learn Python from scratch with practical coding exercises.',
    },
    {
      name: 'Advanced Excel, Power Query & VBA Macros',
      slug: 'advanced-excel-mastery',
      category: catMap.get('Advanced Excel')._id,
      trainer: trainerMap.get('ananya@apextech.edu')._id,
      duration: '6 Weeks',
      fees: 9500,
      discountedFees: 7500,
      level: 'Intermediate',
      mode: 'Online',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
      shortDescription: 'Automate MIS reporting with dynamic arrays, XLOOKUP, PivotTables, Power Query, and VBA.',
      fullDescription: 'Supercharge your spreadsheet productivity for corporate MIS, finance, and operations roles.',
      syllabus: ['Lookup & Dynamic Array Formulas', 'PivotTables & Slicers', 'Power Query ETL', 'VBA Automation Macros'],
      modules: [{ title: 'MIS & Automation', duration: '6 Weeks', topics: ['Interactive Dashboards', 'Macro Recording & Editing'] }],
      learningOutcomes: ['Build automated MIS dashboards in minutes'],
      eligibility: 'Basic Excel familiarity',
      certificationInfo: 'Advanced Excel & MIS Certificate',
      isFeatured: false,
      isActive: true,
      seoTitle: 'Advanced Excel Training | ApexTech',
      seoDescription: 'Master Excel formulas, Power Query, and VBA Macros.',
    },
    {
      name: 'Digital Marketing, SEO & Performance Ads',
      slug: 'digital-marketing-seo-ads',
      category: catMap.get('Digital Marketing')._id,
      trainer: trainerMap.get('vikram@apextech.edu')._id,
      duration: '3 Months',
      fees: 24000,
      discountedFees: 19500,
      level: 'Beginner',
      mode: 'Hybrid',
      thumbnail: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80',
      shortDescription: 'Run live Google Ads, Meta campaigns, technical SEO audits, and GA4 conversion tracking.',
      fullDescription: 'Hands-on digital marketing certification covering organic growth and paid customer acquisition.',
      syllabus: ['On-Page & Technical SEO', 'Google Search & Display Ads', 'Meta Ads Manager', 'GA4 & Conversion Optimization'],
      modules: [{ title: 'Growth & Performance Marketing', duration: '12 Weeks', topics: ['Keyword Strategy', 'ROAS Optimization'] }],
      learningOutcomes: ['Plan and execute multi-channel marketing campaigns'],
      eligibility: 'Students, Entrepreneurs & Graduates',
      certificationInfo: 'Certified Digital Marketing Strategist',
      isFeatured: true,
      isActive: true,
      seoTitle: 'Digital Marketing Course | ApexTech',
      seoDescription: 'Learn SEO, Google Ads, Social Media Marketing, and Analytics.',
    },
  ];

  const courseMap = new Map<string, any>();
  for (const c of coursesSeed) {
    const doc = await Course.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
    courseMap.set(c.slug, doc);
  }

  // Link assigned courses back to trainers
  await Trainer.findByIdAndUpdate(trainerMap.get('vikram@apextech.edu')._id, {
    assignedCourses: [courseMap.get('full-stack-web-development')._id, courseMap.get('digital-marketing-seo-ads')._id],
  });
  await Trainer.findByIdAndUpdate(trainerMap.get('ananya@apextech.edu')._id, {
    assignedCourses: [courseMap.get('data-analytics-python-power-bi')._id, courseMap.get('python-programming-mastery')._id],
  });

  // 6. Batches
  const batch1 = await Batch.findOneAndUpdate(
    { code: 'FSWD-2026-M1' },
    {
      name: 'Full Stack Morning Batch',
      code: 'FSWD-2026-M1',
      course: courseMap.get('full-stack-web-development')._id,
      trainer: trainerMap.get('vikram@apextech.edu')._id,
      startDate: new Date('2026-11-15'),
      endDate: new Date('2027-05-15'),
      classTiming: '09:00 AM - 11:30 AM',
      weekdays: ['Mon', 'Wed', 'Fri'],
      maxStudents: 30,
      room: 'Lab 01 - Full Stack Studio',
      mode: 'Hybrid',
      status: 'Ongoing',
    },
    { upsert: true, new: true }
  );

  const batch2 = await Batch.findOneAndUpdate(
    { code: 'DA-2026-E1' },
    {
      name: 'Data Analytics Evening Batch',
      code: 'DA-2026-E1',
      course: courseMap.get('data-analytics-python-power-bi')._id,
      trainer: trainerMap.get('ananya@apextech.edu')._id,
      startDate: new Date('2026-12-15'),
      endDate: new Date('2027-04-15'),
      classTiming: '06:00 PM - 08:00 PM',
      weekdays: ['Tue', 'Thu', 'Sat'],
      maxStudents: 25,
      room: 'Lab 02 - Analytics Hub',
      mode: 'Hybrid',
      status: 'Upcoming',
    },
    { upsert: true, new: true }
  );

  const batch3 = await Batch.findOneAndUpdate(
    { code: 'TALLY-2026-A1' },
    {
      name: 'Tally Prime Afternoon Batch',
      code: 'TALLY-2026-A1',
      course: courseMap.get('tally-prime-with-gst')._id,
      trainer: trainerMap.get('meera@apextech.edu')._id,
      startDate: new Date('2026-11-01'),
      endDate: new Date('2027-01-31'),
      classTiming: '02:00 PM - 04:00 PM',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      maxStudents: 25,
      room: 'Lab 03 - Commerce Lab',
      mode: 'Offline',
      status: 'Ongoing',
    },
    { upsert: true, new: true }
  );

  // 7. Students, Fees, Payments, Attendance, Certificates
  const student1 = await Student.findOneAndUpdate(
    { enrollmentId: 'CTI-2026-10001' },
    {
      userId: studentUser1._id,
      enrollmentId: 'CTI-2026-10001',
      fullName: 'Aarav Mehta',
      email: 'student@apextech.edu',
      phone: '+91 98111 22334',
      address: 'Indiranagar, Bengaluru',
      qualification: 'B.Tech Computer Science',
      course: courseMap.get('full-stack-web-development')._id,
      batch: batch1._id,
      admissionDate: new Date('2026-11-10'),
      status: 'Active',
    },
    { upsert: true, new: true }
  );

  const student2 = await Student.findOneAndUpdate(
    { enrollmentId: 'CTI-2026-10002' },
    {
      userId: studentUser2._id,
      enrollmentId: 'CTI-2026-10002',
      fullName: 'Sneha Iyer',
      email: 'sneha@apextech.edu',
      phone: '+91 98111 22335',
      address: 'Koramangala, Bengaluru',
      qualification: 'B.Com Honours',
      course: courseMap.get('data-analytics-python-power-bi')._id,
      batch: batch2._id,
      admissionDate: new Date('2026-11-18'),
      status: 'Active',
    },
    { upsert: true, new: true }
  );

  const student3 = await Student.findOneAndUpdate(
    { enrollmentId: 'CTI-2026-10003' },
    {
      enrollmentId: 'CTI-2026-10003',
      fullName: 'Rishabh Kapoor',
      email: 'rishabh.k@example.com',
      phone: '+91 98222 33445',
      address: 'Jayanagar, Bengaluru',
      qualification: 'BCA',
      course: courseMap.get('full-stack-web-development')._id,
      batch: batch1._id,
      admissionDate: new Date('2026-11-12'),
      status: 'Active',
    },
    { upsert: true, new: true }
  );

  const student4 = await Student.findOneAndUpdate(
    { enrollmentId: 'CTI-2026-10004' },
    {
      enrollmentId: 'CTI-2026-10004',
      fullName: 'Pooja Deshpande',
      email: 'pooja.d@example.com',
      phone: '+91 98333 44556',
      address: 'Whitefield, Bengaluru',
      qualification: 'M.Com',
      course: courseMap.get('tally-prime-with-gst')._id,
      batch: batch3._id,
      admissionDate: new Date('2026-10-25'),
      status: 'Completed',
    },
    { upsert: true, new: true }
  );

  // Fees & Payments
  const fee1 = await Fee.findOneAndUpdate(
    { student: student1._id, course: courseMap.get('full-stack-web-development')._id },
    {
      student: student1._id,
      course: courseMap.get('full-stack-web-development')._id,
      batch: batch1._id,
      courseFee: 36000,
      discount: 2000,
      totalPayable: 34000,
      paidAmount: 20000,
      remainingBalance: 14000,
      status: 'Partial',
      installments: [
        { title: 'Admission Installment', amount: 20000, dueDate: new Date('2026-11-15'), status: 'Paid' },
        { title: 'Second Installment', amount: 14000, dueDate: new Date('2027-01-15'), status: 'Pending' },
      ],
    },
    { upsert: true, new: true }
  );

  await Payment.findOneAndUpdate(
    { receiptNumber: 'RCPT-2026-100001' },
    {
      fee: fee1._id,
      student: student1._id,
      amount: 20000,
      paymentDate: new Date('2026-11-12'),
      paymentMode: 'UPI',
      transactionRef: 'UPI-9988776655',
      receiptNumber: 'RCPT-2026-100001',
      notes: 'First installment paid on admission',
      recordedBy: adminUser._id,
    },
    { upsert: true, new: true }
  );

  const fee2 = await Fee.findOneAndUpdate(
    { student: student4._id, course: courseMap.get('tally-prime-with-gst')._id },
    {
      student: student4._id,
      course: courseMap.get('tally-prime-with-gst')._id,
      batch: batch3._id,
      courseFee: 11500,
      discount: 0,
      totalPayable: 11500,
      paidAmount: 11500,
      remainingBalance: 0,
      status: 'Paid',
    },
    { upsert: true, new: true }
  );

  await Payment.findOneAndUpdate(
    { receiptNumber: 'RCPT-2026-100002' },
    {
      fee: fee2._id,
      student: student4._id,
      amount: 11500,
      paymentDate: new Date('2026-10-25'),
      paymentMode: 'Bank Transfer',
      transactionRef: 'NEFT-44556677',
      receiptNumber: 'RCPT-2026-100002',
      notes: 'Full fee cleared',
      recordedBy: adminUser._id,
    },
    { upsert: true, new: true }
  );

  // Attendance records
  const attDates = ['2026-11-25', '2026-11-27', '2026-11-30', '2026-12-02'];
  for (let i = 0; i < attDates.length; i++) {
    const d = new Date(attDates[i]);
    const normalized = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    await Attendance.findOneAndUpdate(
      { batch: batch1._id, date: normalized },
      {
        batch: batch1._id,
        course: batch1.course,
        date: normalized,
        markedBy: trainerUser._id,
        records: [
          { student: student1._id, status: i === 2 ? 'Leave' : 'Present', remarks: i === 2 ? 'Medical leave' : '' },
          { student: student3._id, status: i === 1 ? 'Absent' : 'Present', remarks: '' },
        ],
      },
      { upsert: true, new: true }
    );
  }

  // Certificates
  await Certificate.findOneAndUpdate(
    { certificateNumber: 'CERT-2026-100001' },
    {
      certificateNumber: 'CERT-2026-100001',
      student: student4._id,
      studentName: student4.fullName,
      course: courseMap.get('tally-prime-with-gst')._id,
      courseName: 'Tally Prime with GST & Business Accounting',
      completionDate: new Date('2026-12-01'),
      issueDate: new Date('2026-12-02'),
      grade: 'A+',
      templateName: 'Classic Navy Gold',
      status: 'Active',
      issuedBy: adminUser._id,
    },
    { upsert: true, new: true }
  );

  // Admissions & Enquiries
  await Admission.findOneAndUpdate(
    { applicationNumber: 'ADM-2026-10001' },
    {
      applicationNumber: 'ADM-2026-10001',
      studentName: 'Divya Sharma',
      email: 'divya.sharma@example.com',
      phone: '+91 98444 55667',
      address: 'HSR Layout, Bengaluru',
      qualification: 'B.E. Information Science',
      course: courseMap.get('full-stack-web-development')._id,
      preferredBatch: batch1._id,
      courseMode: 'Hybrid',
      message: 'Looking forward to joining the morning batch and building real projects.',
      status: 'Pending',
    },
    { upsert: true, new: true }
  );

  await Admission.findOneAndUpdate(
    { applicationNumber: 'ADM-2026-10002' },
    {
      applicationNumber: 'ADM-2026-10002',
      studentName: 'Nikhil Rao',
      email: 'nikhil.rao@example.com',
      phone: '+91 98555 66778',
      address: 'BTM Layout, Bengaluru',
      qualification: 'BBA',
      course: courseMap.get('data-analytics-python-power-bi')._id,
      preferredBatch: batch2._id,
      courseMode: 'Offline',
      message: 'Interested in evening analytics batch.',
      status: 'Under Review',
    },
    { upsert: true, new: true }
  );

  const enquiryCount = await Enquiry.countDocuments();
  if (enquiryCount === 0) {
    await Enquiry.create([
      {
        name: 'Siddharth Joshi',
        phone: '+91 99001 12233',
        email: 'siddharth@example.com',
        interestedCourse: courseMap.get('full-stack-web-development')._id,
        message: 'Can I attend a free demo session this Saturday?',
        status: 'New',
        source: 'Homepage CTA',
      },
      {
        name: 'Kriti Bansal',
        phone: '+91 99002 23344',
        email: 'kriti@example.com',
        interestedCourse: courseMap.get('ui-ux-design-figma')._id,
        message: 'What is the installment schedule for UI/UX Design?',
        status: 'Follow-up',
        followUpDate: new Date(Date.now() + 86400000 * 2),
        notes: 'Sent brochure over WhatsApp',
        source: 'Course Page',
      },
      {
        name: 'Manish Tiwari',
        phone: '+91 99003 34455',
        email: 'manish@example.com',
        interestedCourse: courseMap.get('tally-prime-with-gst')._id,
        message: 'Looking for weekday afternoon classes.',
        status: 'Converted',
        notes: 'Converted to batch TALLY-2026-A1',
        source: 'Walk-in',
      },
    ]);
  }

  // 8. Placements
  if ((await Placement.countDocuments()) === 0) {
    await Placement.create([
      {
        companyName: 'CloudScale Technologies',
        companyLogo: '',
        jobTitle: 'Junior Full Stack Developer (React / Node.js)',
        jobDescription: 'Build responsive SaaS dashboards and REST microservices in a fast-paced engineering team.',
        eligibility: 'Full Stack Web Development graduates with 80%+ attendance',
        salaryDetails: 'INR 5.5 - 7.5 LPA',
        location: 'Bengaluru (Hybrid)',
        deadline: new Date('2027-01-30'),
        status: 'Open',
        placedStudents: [
          {
            studentName: 'Raghavendra Kulkarni',
            role: 'Software Engineer',
            package: 'INR 6.8 LPA',
            placedDate: new Date('2026-10-15'),
            testimonial: 'ApexTech mock interviews and capstone reviews helped me clear all 4 technical rounds.',
          },
        ],
      },
      {
        companyName: 'FinMetric Insights',
        companyLogo: '',
        jobTitle: 'Associate Data & BI Analyst',
        jobDescription: 'Create SQL reporting pipelines and executive Power BI dashboards for fintech clients.',
        eligibility: 'Data Analytics / Advanced Excel certified students',
        salaryDetails: 'INR 4.8 - 6.2 LPA',
        location: 'Bengaluru / Remote',
        deadline: new Date('2027-02-15'),
        status: 'Open',
        placedStudents: [
          {
            studentName: 'Nandini Rao',
            role: 'Data Analyst',
            package: 'INR 5.6 LPA',
            placedDate: new Date('2026-11-05'),
            testimonial: 'Working on live Power BI datasets in class gave me massive confidence.',
          },
        ],
      },
    ]);
  }

  // 9. Testimonials, Gallery, Blogs, Events, Banners
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.create([
      {
        studentName: 'Raghavendra Kulkarni',
        studentPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
        courseName: 'Full Stack Web Development',
        rating: 5,
        quote: 'Every concept was taught by writing real production code. Within 3 weeks of completing my capstone project, I received two developer job offers.',
        company: 'CloudScale Technologies',
        designation: 'Software Engineer',
        isFeatured: true,
        isActive: true,
        order: 1,
      },
      {
        studentName: 'Nandini Rao',
        studentPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
        courseName: 'Data Analytics with Python & Power BI',
        rating: 5,
        quote: 'The trainers break down complex SQL and DAX problems so clearly. The placement cell helped polish my resume and GitHub portfolio.',
        company: 'FinMetric Insights',
        designation: 'Data Analyst',
        isFeatured: true,
        isActive: true,
        order: 2,
      },
      {
        studentName: 'Aditya Menon',
        studentPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
        courseName: 'UI/UX Design & Figma',
        rating: 5,
        quote: 'Small batch sizes meant I got personal feedback on every screen I designed. Now I lead product design for a growing fintech startup.',
        company: 'PayPulse Labs',
        designation: 'Product Designer',
        isFeatured: true,
        isActive: true,
        order: 3,
      },
    ]);
  }

  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.create([
      {
        title: 'Modern High-Speed Coding Lab 01',
        album: 'Computer Labs',
        mediaType: 'image',
        url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80',
        caption: 'Dual-monitor workstations with gigabit fiber connectivity for hands-on development.',
        order: 1,
      },
      {
        title: 'Live Full Stack Capstone Demo Day',
        album: 'Events & Workshops',
        mediaType: 'image',
        url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&q=80',
        caption: 'Students presenting live full-stack applications to hiring partners.',
        order: 2,
      },
      {
        title: 'Data Analytics & BI Workshop',
        album: 'Campus Life',
        mediaType: 'image',
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=80',
        caption: 'Collaborative team sprint during our weekend data hackathon.',
        order: 3,
      },
      {
        title: 'Cyber Security Range & Networking Rack',
        album: 'Computer Labs',
        mediaType: 'image',
        url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&q=80',
        caption: 'Dedicated Cisco & Linux hardware lab for practical networking training.',
        order: 4,
      },
    ]);
  }

  if ((await Blog.countDocuments()) === 0) {
    await Blog.create([
      {
        title: 'Top 7 Full Stack Skills Hiring Managers Demand in 2026',
        slug: 'top-7-full-stack-skills-2026',
        featuredImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
        excerpt: 'Discover why TypeScript, Next.js App Router, REST API design, and MongoDB aggregations define modern web engineering careers.',
        content:
          'Modern product teams expect developers to understand the complete request lifecycle—from accessible, fast React interfaces to secure Node.js APIs and indexed MongoDB schemas.\n\nAt ApexTech, every student builds and deploys real-world projects using TypeScript, Tailwind CSS, JWT authentication, and automated testing so they step into interviews with demonstrable proof of skill.',
        category: 'Web Development',
        tags: ['Next.js', 'TypeScript', 'Career Guide'],
        authorName: 'Vikram Malhotra',
        status: 'Published',
        publishedAt: new Date('2026-11-28'),
      },
      {
        title: 'How Data Analytics & Power BI Transform Non-Tech Careers',
        slug: 'data-analytics-power-bi-careers',
        featuredImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
        excerpt: 'A practical roadmap for commerce, management, and science graduates transitioning into high-growth data analytics roles.',
        content:
          'You do not need years of software engineering experience to become a sought-after Data Analyst. Mastering Excel modeling, SQL querying, Python data cleaning, and Power BI storytelling opens doors across finance, e-commerce, and healthcare.',
        category: 'Data Science',
        tags: ['Data Analytics', 'Power BI', 'SQL'],
        authorName: 'Ananya Deshmukh',
        status: 'Published',
        publishedAt: new Date('2026-11-20'),
      },
      {
        title: 'Tally Prime & GST Compliance: Essential Checklist for Accountants',
        slug: 'tally-prime-gst-checklist',
        featuredImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80',
        excerpt: 'Avoid common GST reconciliation mistakes and streamline monthly business filings with Tally Prime.',
        content:
          'Accurate invoice classification, HSN mapping, and GSTR-2B reconciliation are critical for modern accounting professionals. Our lab sessions simulate real company books to build speed and accuracy.',
        category: 'Accounting',
        tags: ['Tally Prime', 'GST', 'Finance'],
        authorName: 'Meera Krishnan',
        status: 'Published',
        publishedAt: new Date('2026-11-12'),
      },
    ]);
  }

  if ((await Event.countDocuments()) === 0) {
    await Event.create([
      {
        title: 'Free Live Bootcamp: Build & Deploy Your First Next.js + AI App',
        slug: 'nextjs-live-bootcamp-dec-2026',
        description: 'Join Lead Architect Vikram Malhotra for a 3-hour hands-on workshop building and deploying a modern web app from scratch.',
        eventDate: new Date('2026-12-20T10:30:00Z'),
        venue: 'Main Auditorium & Zoom Live',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
        registrationLink: '/admission',
        category: 'Workshop',
        status: 'Active',
      },
      {
        title: 'Career Fair & Tech Portfolio Review Day',
        slug: 'career-fair-portfolio-review-2027',
        description: 'Meet 15+ hiring partners for on-campus portfolio feedback, mock interviews, and internship placements.',
        eventDate: new Date('2027-01-10T09:30:00Z'),
        venue: 'ApexTech Innovation Campus',
        image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
        registrationLink: '/placements',
        category: 'Placement Drive',
        status: 'Active',
      },
    ]);
  }

  if ((await Banner.countDocuments()) === 0) {
    await Banner.create([
      {
        title: 'Primary Hero Banner',
        badgeText: 'Build Your Future with',
        heading: 'Industry-Ready AI & Tech Skills',
        description:
          'Get expert-led training, hands-on projects, and placement support to kickstart your career.',
        desktopImage: '/banners/hero-ai-bg.png',
        mobileImage: '/banners/hero-ai-bg.png',
        ctaText: 'Explore Courses',
        ctaUrl: '/courses',
        secondaryCtaText: 'Book Free Demo',
        secondaryCtaUrl: '/admission',
        order: 1,
        isActive: true,
      },
    ]);
  }

  // 10. CMS Pages
  const pagesSeed = [
    {
      title: 'About Our Institute',
      slug: 'about',
      subtitle: '12+ Years of Practical IT Education & Career Transformation',
      heroImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80',
      content:
        'Founded in 2014, ApexTech Computer Institute bridges the gap between academic theory and real-world industry expectations. Every course combines structured mentorship, dedicated lab practice, live projects, and dedicated placement preparation.',
      sections: [
        {
          heading: 'Our Mission & Vision',
          body: 'To make career-transforming computer education accessible, practical, and aligned with current hiring standards.',
          items: [
            { title: '80% Hands-On Lab Focus', description: 'Learn by building real software, dashboards, designs, and financial ledgers.' },
            { title: 'Industry-Veteran Faculty', description: 'Mentors with 8–15 years of production engineering and enterprise experience.' },
            { title: '100% Placement Support', description: 'Resume engineering, GitHub audits, mock interviews, and hiring partner drives.' },
          ],
        },
      ],
      seoTitle: 'About Us | ApexTech Computer Institute',
      seoDescription: 'Learn about ApexTech Computer Institute mission, faculty, and practical training methodology.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Our Infrastructure & Computer Labs',
      slug: 'infrastructure',
      subtitle: 'Purpose-built classrooms, enterprise hardware labs, and collaborative workspaces',
      heroImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80',
      content: 'Our campus features 6 air-conditioned computer labs, high-speed fiber internet, smart interactive boards, and a dedicated project incubation lounge.',
      sections: [
        {
          heading: 'Campus Facilities',
          body: 'Designed for uninterrupted coding, design, and hardware experimentation.',
          items: [
            { title: 'Full Stack & AI Labs', description: '120+ high-RAM dual-screen workstations preconfigured with Docker, VS Code, and Node/Python toolchains.', tag: 'Lab 01 & 02' },
            { title: 'Hardware & Cyber Range', description: 'Dedicated Cisco routers, switches, and isolated virtual cyber security sandboxes.', tag: 'Lab 03' },
            { title: 'Smart Seminar & Mock Interview Rooms', description: 'Acoustically treated interview pods and 4K projection classrooms.', tag: 'Career Wing' },
          ],
        },
      ],
      seoTitle: 'Infrastructure & Labs | ApexTech',
      seoDescription: 'Explore our modern computer labs, hardware racks, and smart classrooms.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Student Projects Showcase',
      slug: 'projects',
      subtitle: 'Real-world applications, dashboards, and brand systems built by our learners',
      heroImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80',
      content: 'Every graduate completes an industry-reviewed capstone project before receiving certification.',
      sections: [
        {
          heading: 'Featured Capstone Projects',
          body: 'Built in teams and individually during final project sprints.',
          items: [
            { title: 'MediCare Cloud HMS', description: 'Full-stack Hospital & Appointment Management System using Next.js, Express, and MongoDB.', tag: 'Full Stack', meta: 'By Aarav Mehta & Team' },
            { title: 'RetailPulse BI Suite', description: 'End-to-end sales forecasting and churn analytics dashboard in Python & Power BI.', tag: 'Data Analytics', meta: 'By Sneha Iyer' },
            { title: 'FinLedger GST Portal', description: 'Automated GST invoice reconciliation and MIS workbook integrated with Tally Prime.', tag: 'Tally & Excel', meta: 'By Pooja Deshpande' },
            { title: 'VaultGuard Network Monitor', description: 'Real-time packet anomaly and port audit dashboard built on Linux.', tag: 'Cyber Security', meta: 'By Cyber Batch 2026' },
          ],
        },
      ],
      seoTitle: 'Student Projects | ApexTech',
      seoDescription: 'Explore software, data analytics, UI/UX, and cyber security projects built by ApexTech students.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Career Opportunities',
      slug: 'careers',
      subtitle: 'Join our teaching, mentoring, and academic operations team',
      content: 'Passionate about teaching technology? We are always looking for experienced Full Stack Developers, Data Scientists, UI/UX Designers, and Academic Counselors.',
      sections: [
        {
          heading: 'Open Positions at ApexTech',
          body: 'Send your CV to careers@apextech.edu or reach out via our Contact page.',
          items: [
            { title: 'MERN / Next.js Technical Trainer', description: '3+ years production experience. Full-time / Weekend batches.', tag: 'Faculty' },
            { title: 'Data Science & Power BI Mentor', description: 'Strong Python, SQL, and visualization background.', tag: 'Faculty' },
            { title: 'Student Academic Counselor', description: 'Guide prospective learners on career paths and course admissions.', tag: 'Admissions' },
          ],
        },
      ],
      seoTitle: 'Careers at ApexTech',
      seoDescription: 'Explore trainer and staff career opportunities at ApexTech Computer Institute.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Frequently Asked Questions',
      slug: 'faqs',
      subtitle: 'Everything you need to know about courses, batches, fees, and placements',
      content: 'Find clear answers to common student and parent questions.',
      sections: [
        {
          heading: 'General & Admissions FAQs',
          body: '',
          items: [
            { title: 'Do I need prior coding experience?', description: 'No! All beginner-track courses start from absolute fundamentals with step-by-step lab guidance.' },
            { title: 'Are classes available in both online and offline modes?', description: 'Yes, most programs offer Offline classroom labs, Live Online interactive sessions, and Hybrid flexibility.' },
            { title: 'Can I pay course fees in installments?', description: 'Yes, flexible 2-to-3 monthly installment plans are available and tracked transparently in your Student Portal.' },
            { title: 'Do you provide placement assistance and certificates?', description: 'Yes, all students receive a verifiable certificate (with a unique ID) upon completion plus dedicated placement drives and mock interviews.' },
          ],
        },
      ],
      seoTitle: 'FAQs | ApexTech Computer Institute',
      seoDescription: 'Answers to common questions about courses, fees, batches, and certificates.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      subtitle: 'How we protect student, applicant, and visitor data',
      content:
        'ApexTech Computer Institute respects your privacy. Information collected during enquiries, online admissions, or student portal registration is used strictly for academic administration, fee receipts, certificate issuance, and authorized student communications.\n\nWe never sell personal information to third parties, never store raw payment card numbers, and enforce strict role-based access controls across all administrative systems.',
      sections: [],
      seoTitle: 'Privacy Policy | ApexTech',
      seoDescription: 'Privacy policy of ApexTech Computer Institute.',
      isPublished: true,
      isSystem: true,
    },
    {
      title: 'Terms and Conditions',
      slug: 'terms-and-conditions',
      subtitle: 'Academic policies, attendance requirements, and code of conduct',
      content:
        'By enrolling in any course at ApexTech Computer Institute, students agree to maintain a minimum of 75% attendance for placement eligibility, uphold academic integrity on project submissions, and adhere to lab safety guidelines.\n\nCourse fee schedules, batch transfer policies, and certificate verification rules are governed by institute administration.',
      sections: [],
      seoTitle: 'Terms & Conditions | ApexTech',
      seoDescription: 'Terms and conditions for ApexTech Computer Institute.',
      isPublished: true,
      isSystem: true,
    },
  ];

  for (const p of pagesSeed) {
    await Page.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
  }

  // 11. WebsiteSettings (fully dynamic nav, footer, theme, and all 19 homepage sections)
  const settingsExist = await WebsiteSettings.findOne();
  if (!settingsExist) {
    await WebsiteSettings.create({
      siteName: 'TeknikoAI',
      tagline: 'AI Training, Development & Placement Center in Noida, India',
      email: 'admissions@apextech.edu',
      phone: '+91 98765 43210',
      whatsapp: '+91 98765 43210',
      address: '3rd Floor, Tech Park Plaza, MG Road, Bengaluru 560001',
      mapUrl: 'https://maps.google.com/?q=MG+Road+Bengaluru',
      openingHours: 'Mon - Sat: 8:00 AM - 8:00 PM',
      themeColors: {
        primary: '#0f2547',
        secondary: '#1e3a6d',
        accent: '#f97316',
        accentHover: '#ea580c',
      },
      headerConfig: {
        showTopBar: true,
        ctaText: 'Apply Online',
        ctaUrl: '/admission',
        navItems: [
          { label: 'Home', url: '/', order: 1, isVisible: true },
          { label: 'Courses', url: '/courses', order: 2, isVisible: true },
          { label: 'Categories', url: '/categories', order: 3, isVisible: true },
          { label: 'Faculty', url: '/faculty', order: 4, isVisible: true },
          { label: 'Placements', url: '/placements', order: 5, isVisible: true },
          { label: 'About', url: '/about', order: 6, isVisible: true },
          { label: 'Blog', url: '/blog', order: 7, isVisible: true },
          { label: 'Contact', url: '/contact', order: 8, isVisible: true },
        ],
      },
      footerConfig: {
        description:
          'Empowering learners with practical computer skills, software engineering mastery, and dedicated career placement support since 2014.',
        quickLinks: [
          { label: 'About Institute', url: '/about', order: 1, isVisible: true },
          { label: 'Infrastructure & Labs', url: '/infrastructure', order: 2, isVisible: true },
          { label: 'Student Projects', url: '/projects', order: 3, isVisible: true },
          { label: 'Events & Workshops', url: '/events', order: 4, isVisible: true },
          { label: 'Verify Certificate', url: '/verify-certificate', order: 5, isVisible: true },
          { label: 'Careers', url: '/careers', order: 6, isVisible: true },
          { label: 'FAQs', url: '/faqs', order: 7, isVisible: true },
          { label: 'Privacy Policy', url: '/privacy-policy', order: 8, isVisible: true },
          { label: 'Terms & Conditions', url: '/terms-and-conditions', order: 9, isVisible: true },
        ],
        courseLinks: [
          { label: 'Full Stack Web Dev', url: '/courses/full-stack-web-development', order: 1, isVisible: true },
          { label: 'Data Analytics & BI', url: '/courses/data-analytics-python-power-bi', order: 2, isVisible: true },
          { label: 'Tally Prime with GST', url: '/courses/tally-prime-with-gst', order: 3, isVisible: true },
          { label: 'UI/UX Design (Figma)', url: '/courses/ui-ux-design-figma', order: 4, isVisible: true },
          { label: 'Cyber Security', url: '/courses/cyber-security-ethical-hacking', order: 5, isVisible: true },
        ],
        copyrightText: '© 2026 ApexTech Computer Institute. All rights reserved.',
      },
      homepageSections: [
        { key: 'hero', type: 'hero', title: 'Dynamic Hero Banner', subtitle: 'New Batches Starting Weekly', enabled: true, order: 1 },
        {
          key: 'intro',
          type: 'intro',
          title: 'Shaping Job-Ready Tech Professionals Since 2014',
          subtitle: 'Welcome to ApexTech Computer Institute',
          description:
            'We combine structured mentorship, 80% practical computer lab training, live enterprise projects, and dedicated placement preparation to launch thriving IT and business careers.',
          ctaText: 'Discover Our Story',
          ctaUrl: '/about',
          enabled: true,
          order: 2,
          items: [
            { title: 'ISO 9001:2015 Certified', description: 'Recognized curriculum & assessment standards' },
            { title: '1:15 Mentor Ratio', description: 'Personal code & project reviews in every batch' },
            { title: 'Flexible Modes', description: 'Classroom labs, live online, and weekend tracks' },
          ],
        },
        { key: 'popular_courses', type: 'popular_courses', title: 'Popular Career Courses', subtitle: 'Industry-Aligned Programs', ctaText: 'View All Courses', ctaUrl: '/courses', enabled: true, order: 3 },
        { key: 'categories', type: 'categories', title: 'Explore Course Categories', subtitle: '18+ Specialized Tracks', ctaText: 'All Categories', ctaUrl: '/categories', enabled: true, order: 4 },
        {
          key: 'why_choose',
          type: 'why_choose',
          title: 'Why Students Choose ApexTech',
          subtitle: 'Built for Real Career Outcomes',
          enabled: true,
          order: 5,
          items: [
            { title: 'Project-First Curriculum', description: 'Build 3 to 5 live portfolio projects instead of memorizing slides.', icon: 'Code2' },
            { title: 'Industry Practitioner Mentors', description: 'Learn from senior engineers, data analysts, and certified security leads.', icon: 'Award' },
            { title: 'Dedicated Placement Cell', description: 'Resume engineering, mock interviews, and direct hiring drives.', icon: 'Briefcase' },
            { title: 'Verifiable Certification', description: 'Every graduate receives a QR/ID-verifiable completion certificate.', icon: 'ShieldCheck' },
          ],
        },
        {
          key: 'methodology',
          type: 'methodology',
          title: 'Our 4-Step Teaching Methodology',
          subtitle: 'How You Master Every Skill',
          enabled: true,
          order: 6,
          items: [
            { title: '1. Concept Clarity', description: 'Interactive classroom & whiteboard sessions breaking down core principles.', value: '01' },
            { title: '2. Guided Lab Practice', description: 'Immediate hands-on implementation in modern dual-monitor labs.', value: '02' },
            { title: '3. Capstone Engineering', description: 'Build real production apps, dashboards, and audits under mentor review.', value: '03' },
            { title: '4. Mock Interviews & Placement', description: 'Technical mock rounds and direct interviews with partner companies.', value: '04' },
          ],
        },
        {
          key: 'practical_training',
          type: 'practical_training',
          title: '80% Practical Computer Lab Training',
          subtitle: 'Learn by Building, Not Just Watching',
          description: 'Every theory hour is backed by guided lab execution, code reviews, debugging sprints, and live deployment exercises.',
          ctaText: 'Book a Free Lab Demo',
          ctaUrl: '/contact',
          image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
          enabled: true,
          order: 7,
        },
        { key: 'trainers', type: 'trainers', title: 'Meet Our Expert Trainers', subtitle: 'Mentors from Top Tech Teams', ctaText: 'View All Faculty', ctaUrl: '/faculty', enabled: true, order: 8 },
        { key: 'stats', type: 'stats', title: 'Institute Achievements & Impact', subtitle: 'Numbers That Speak', enabled: true, order: 9, items: [
          { title: 'Students Trained', value: '12,500+' },
          { title: 'Placement Rate', value: '92%' },
          { title: 'Hiring Partners', value: '180+' },
          { title: 'Average Rating', value: '4.9/5' },
        ]},
        { key: 'placements', type: 'placements', title: 'Placement Assistance & Hiring Drives', subtitle: 'Career Launchpad', ctaText: 'Explore Placements', ctaUrl: '/placements', enabled: true, order: 10 },
        { key: 'infrastructure', type: 'infrastructure', title: 'Modern Infrastructure & Smart Labs', subtitle: 'Conducive Learning Environment', ctaText: 'Tour Our Campus', ctaUrl: '/infrastructure', enabled: true, order: 11 },
        { key: 'projects', type: 'projects', title: 'Featured Student Projects', subtitle: 'Built in Our Labs', ctaText: 'View All Projects', ctaUrl: '/projects', enabled: true, order: 12 },
        { key: 'success_stories', type: 'success_stories', title: 'Student Success Stories', subtitle: 'From Classroom to Career', ctaText: 'Read All Stories', ctaUrl: '/testimonials', enabled: true, order: 13 },
        { key: 'testimonials', type: 'testimonials', title: 'What Our Learners Say', subtitle: 'Verified Student Reviews', ctaText: 'All Testimonials', ctaUrl: '/testimonials', enabled: true, order: 14 },
        { key: 'events', type: 'events', title: 'Upcoming Workshops & Events', subtitle: 'Free Demos & Tech Drives', ctaText: 'All Events', ctaUrl: '/events', enabled: true, order: 15 },
        { key: 'blogs', type: 'blogs', title: 'Latest Articles & Career Guides', subtitle: 'Insights from Our Faculty', ctaText: 'Read Blog', ctaUrl: '/blog', enabled: true, order: 16 },
        { key: 'faqs', type: 'faqs', title: 'Frequently Asked Questions', subtitle: 'Quick Answers', ctaText: 'View All FAQs', ctaUrl: '/faqs', enabled: true, order: 17 },
        { key: 'enquiry_cta', type: 'enquiry_cta', title: 'Ready to Upgrade Your Tech Career?', subtitle: 'Request a Free Career Counseling & Demo Session', ctaText: 'Apply for Admission', ctaUrl: '/admission', enabled: true, order: 18 },
        { key: 'newsletter', type: 'newsletter', title: 'Subscribe for Scholarship & Batch Alerts', subtitle: 'Stay Updated', enabled: true, order: 19 },
      ],
    });
  }

  // Notifications, ContactMessages, Newsletter
  if ((await Notification.countDocuments()) === 0) {
    await Notification.create([
      {
        isBroadcastToStudents: true,
        title: 'Weekend Full Stack Hackathon Announcement',
        message: 'Join us this Saturday at 10:00 AM in Lab 01 for our monthly UI + API build sprint!',
        type: 'announcement',
        link: '/events',
      },
      {
        recipientUser: studentUser1._id,
        title: 'Second Installment Reminder',
        message: 'Your second fee installment of INR 14,000 is due on 15 Jan 2027.',
        type: 'info',
        link: '/student/dashboard',
      },
    ]);
  }

  if ((await ContactMessage.countDocuments()) === 0) {
    await ContactMessage.create({
      name: 'Vikash Sharma',
      email: 'vikash@example.com',
      phone: '+91 98000 11223',
      subject: 'Corporate Training Batch Inquiry',
      message: 'We want to train 12 team members in Advanced Excel & Power BI.',
      status: 'New',
    });
  }

  if ((await Newsletter.countDocuments()) === 0) {
    await Newsletter.create([
      { email: 'learner1@example.com', name: 'Rohan Das', isSubscribed: true },
      { email: 'learner2@example.com', name: 'Anjali Verma', isSubscribed: true },
    ]);
  }

  console.log('[Seed] Database seeding complete!');
}

if (require.main === module) {
  connectDatabase()
    .then(() => runSeed())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]', err);
      process.exit(1);
    });
}

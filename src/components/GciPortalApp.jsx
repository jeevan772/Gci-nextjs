'use client';
import React, { useState, useMemo, useEffect } from 'react';
import {
  Home, BookOpen, Bell, User, Search, ArrowRight, ArrowLeft,
  Calendar, CalendarCheck, Wallet, Trophy, FileText, Download,
  CheckCircle2, Clock, Lock, Mail, Eye, EyeOff, GraduationCap,
  Sparkles, Laptop, Calculator, Keyboard, Palette, Video, Globe,
  Cpu, Languages, Award, ShieldCheck, Users, Plus, X, Moon, Sun,
  LogOut, Phone, MapPin, Smartphone, Monitor, Check, PlayCircle,
  Receipt, Layers, SlidersHorizontal, Printer, Star, ChevronRight,
  BadgeCheck, Zap, Upload, Cloud, Banknote, CreditCard, Megaphone,
  Activity, FileSpreadsheet, UserCheck, Settings, Building2, ShieldAlert, Navigation, Wifi, RefreshCw
} from 'lucide-react';

import {
  useLogin,
  useLogout,
  useCourses,
  useStudents,
  useFees,
  useCertificates,
  useNotifications,
  useRecordFeePayment,
  useIssueCertificate,
  downloadCertificatePdf,
} from '../api/hooks';

const GCI_LOGO = '/assets/gci-logo.webp';

// Grounded GCI & Global Academy Data
const INSTITUTE_INFO = {
  name: 'Global Computer Institute',
  shortName: 'GCI',
  sister: 'Global Academy, Jalalabad',
  tagline: 'Learn • Practice • Grow',
  punjabiTagline: 'ਹੁਣ ਇੱਕ ਸਾਲ ਦਾ ਕੰਪਿਊਟਰ ਕੋਰਸ ਕਰਨ ਤੋਂ ਬਾਅਦ ਨਾਲ ਦੀ ਨਾਲ ਨੌਕਰੀ ਵੀ ਪਾਓ।',
  certification: 'ISO 9001:2015 Certified • Govt. Recognized',
  address: 'Near Bus Stand, Manne Wala Road, Jalalabad (West), Punjab',
  addressPa: 'ਨੇੜੇ ਬੱਸ ਸਟੈਂਡ, ਮੰਨੇ ਵਾਲਾ ਰੋਡ, ਜਲਾਲਾਬਾਦ (ਪੱ:)',
  phones: ['98770-92062', '85569-50470', '98555-25945'],
  email: 'globalacademyjbd@gmail.com',
};

const ROLES = [
  { id: 'super_admin', label: 'Principal', group: 'Admin', name: 'Principal Rajveer Singh', code: 'PRIN-01', email: 'principal@gci.edu.in', batch: 'Principal Control Center' },
  { id: 'student', label: 'Student', group: 'Student', name: 'Seerat Rai', code: 'STU001', email: 'seerat.rai@gci.edu.in', batch: 'ADCA + AI 2027' },
  { id: 'institute_admin', label: 'Institute Admin', group: 'Admin', name: 'Harpreet Kaur', code: 'ADM002', email: 'admin@gci.edu.in', batch: 'Jalalabad Campus' },
  { id: 'teacher', label: 'Teacher', group: 'Admin', name: 'Gurpreet Sharma', code: 'FAC004', email: 'faculty@gci.edu.in', batch: 'AI & Web Dept' },
  { id: 'accountant', label: 'Accountant', group: 'Admin', name: 'Maninder Gill', code: 'ACC002', email: 'accounts@gci.edu.in', batch: 'Finance Desk' },
  { id: 'receptionist', label: 'Receptionist', group: 'Admin', name: 'Simranjeet Kaur', code: 'REC001', email: 'desk@gci.edu.in', batch: 'Admissions Desk' },
];

const INITIAL_COURSES = [
  {
    id: 'ai-2027',
    title: 'AI + Adobe + Claude AI Power',
    subtitle: 'New Technology 2027 • 1 Month Special Training',
    category: 'AI & Tech',
    duration: '1 Month',
    fee: 499,
    feeLabel: '₹499 / mo',
    badge: 'Popular',
    rating: '4.9',
    icon: 'sparkles',
    color: 'from-violet-500 to-indigo-600',
    enrolled: true,
    progress: 78,
    topics: [
      'Artificial Intelligence (AI) & Claude AI Assistant',
      'Adobe Photoshop AI, Illustrator & Premiere Pro',
      'AI Graphic Design & Prompt Engineering',
      'AI Image Generation & AI Video Creation',
      'AI Productivity & Digital Marketing Tools',
    ],
  },
  {
    id: 'adca',
    title: 'ADCA (1 Year Diploma)',
    subtitle: 'Complete Computer Diploma + Job Assistance',
    category: 'Diploma',
    duration: '12 Months',
    fee: 8000,
    feeLabel: '₹8,000',
    badge: 'Job Ready',
    rating: '4.9',
    icon: 'graduation',
    color: 'from-[#155EEF] to-blue-600',
    enrolled: true,
    progress: 86,
    topics: ['Computer Fundamentals & MS Office', 'Tally Prime with GST', 'Web Design & Graphic Basics', 'Practical Lab Projects & Career Placement'],
  },
  {
    id: 'web-dev',
    title: 'Web Development',
    subtitle: 'Learn Modern Web Tech & Projects',
    category: 'Design & Web',
    duration: '6 Months',
    fee: 6500,
    feeLabel: '₹6,500',
    badge: 'Trending',
    rating: '4.8',
    icon: 'laptop',
    color: 'from-sky-500 to-blue-600',
    enrolled: false,
    progress: 0,
    topics: ['HTML5, CSS3 & Tailwind CSS', 'JavaScript & React Basics', 'Responsive Websites & Hosting', 'Live Portfolio Project'],
  },
  {
    id: 'ai-python',
    title: 'AI & Python Basics',
    subtitle: 'Future Ready Coding & Automation Skills',
    category: 'AI & Tech',
    duration: '4 Months',
    fee: 4500,
    feeLabel: '₹4,500',
    badge: 'New',
    rating: '4.9',
    icon: 'cpu',
    color: 'from-indigo-500 to-blue-700',
    enrolled: false,
    progress: 0,
    topics: ['Python Fundamentals & Logic', 'Data Handling & Automation Scripts', 'AI Prompt Workflows', 'Mini Capstone App'],
  },
  {
    id: 'deled',
    title: 'D.El.Ed. (E.T.T.) 2026–28',
    subtitle: 'Global Academy Jalalabad • Admission Open',
    category: 'Diploma',
    duration: '2 Years',
    fee: 24000,
    feeLabel: 'Session 2026–28',
    badge: 'Open',
    rating: '4.9',
    icon: 'award',
    color: 'from-emerald-500 to-teal-600',
    enrolled: false,
    progress: 0,
    topics: ['Elementary Teacher Training Curriculum', 'Experienced Faculty & Teaching Practice', 'Quality Education & Exam Guidance'],
  },
  {
    id: 'accounts-tally',
    title: 'Accounts & Tally / GST',
    subtitle: 'Special Typing & Accounts Expert Centre',
    category: 'Accounts',
    duration: '4 Months',
    fee: 4200,
    feeLabel: '₹4,200',
    badge: 'Expert',
    rating: '4.8',
    icon: 'calculator',
    color: 'from-teal-500 to-emerald-600',
    enrolled: false,
    progress: 0,
    topics: ['Accounting Principles & Vouchers', 'Tally Prime & Inventory Management', 'GST Returns, Billing & Payroll'],
  },
  {
    id: 'dca',
    title: 'DCA (6 Months)',
    subtitle: 'Diploma in Computer Applications',
    category: 'Diploma',
    duration: '6 Months',
    fee: 4800,
    feeLabel: '₹4,800',
    rating: '4.8',
    icon: 'book',
    color: 'from-blue-500 to-indigo-600',
    enrolled: false,
    progress: 0,
    topics: ['MS Word, Excel & PowerPoint', 'Internet, Email & Online Forms', 'Database & Office Automation'],
  },
  {
    id: 'cca',
    title: 'CCA (Certificate Course)',
    subtitle: 'Practical Office & Computer Skills',
    category: 'Diploma',
    duration: '3–6 Months',
    fee: 3000,
    feeLabel: '₹3,000',
    rating: '4.7',
    icon: 'layers',
    color: 'from-cyan-500 to-blue-500',
    enrolled: false,
    progress: 0,
    topics: ['Daily Office Operations', 'Spreadsheets & Reporting', 'Digital Literacy & Cloud Docs'],
  },
  {
    id: 'typing',
    title: 'Typing (English & Punjabi)',
    subtitle: 'Speed & Accuracy for Govt. Exams',
    category: 'Accounts',
    duration: '3 Months',
    fee: 1800,
    feeLabel: '₹1,800',
    rating: '4.9',
    icon: 'keyboard',
    color: 'from-amber-500 to-orange-500',
    enrolled: false,
    progress: 0,
    topics: ['English Touch Typing (40+ WPM)', 'Punjabi Raavi / Asees Font Mastery', 'PSSSB & Court Exam Mock Tests'],
  },
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    subtitle: 'Photoshop, Canva & Social Media Creatives',
    category: 'Design & Web',
    duration: '3 Months',
    fee: 3800,
    feeLabel: '₹3,800',
    rating: '4.8',
    icon: 'palette',
    color: 'from-pink-500 to-rose-500',
    enrolled: false,
    progress: 0,
    topics: ['Adobe Photoshop & Retouching', 'Canva Pro Branding Kits', 'Posters, Logos & Print Layouts'],
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    subtitle: 'Premiere Pro, Reels & YouTube Editing',
    category: 'Design & Web',
    duration: '3 Months',
    fee: 4000,
    feeLabel: '₹4,000',
    rating: '4.8',
    icon: 'video',
    color: 'from-rose-500 to-red-500',
    enrolled: false,
    progress: 0,
    topics: ['Adobe Premiere Pro Timeline Workflow', 'Color Grading, Audio & Subtitles', 'Short-Form Reels & Motion Graphics'],
  },
  {
    id: 'computer-basic',
    title: 'Computer Basic',
    subtitle: 'Beginner-Friendly Essential Computer Skills',
    category: 'Diploma',
    duration: '3 Months',
    fee: 2400,
    feeLabel: '₹2,400',
    rating: '4.7',
    icon: 'monitor',
    color: 'from-slate-600 to-slate-800',
    enrolled: false,
    progress: 0,
    topics: ['Windows Basics & File Management', 'MS Office & Typing Starter', 'Safe Internet & Online Banking'],
  },
  {
    id: 'language',
    title: 'Language (English / Punjabi)',
    subtitle: 'Spoken English, Grammar & Communication',
    category: 'Accounts',
    duration: '3 Months',
    fee: 2500,
    feeLabel: '₹2,500',
    rating: '4.8',
    icon: 'languages',
    color: 'from-orange-500 to-amber-600',
    enrolled: false,
    progress: 0,
    topics: ['Confident Spoken English', 'Interview & Workplace Communication', 'Punjabi Reading & Official Drafting'],
  },
  {
    id: 'hardware',
    title: 'Hardware & Software',
    subtitle: 'PC Assembly, OS Installation & Troubleshooting',
    category: 'AI & Tech',
    duration: '4 Months',
    fee: 4500,
    feeLabel: '₹4,500',
    rating: '4.8',
    icon: 'sliders',
    color: 'from-purple-500 to-violet-600',
    enrolled: false,
    progress: 0,
    topics: ['PC Hardware & Motherboard Diagnostics', 'Windows & Driver Installation', 'Networking, Printers & Antivirus'],
  },
];

const INITIAL_STUDENTS = [
  { id: 'STU001', name: 'Seerat Rai', course: 'ADCA + AI 2027', phone: '98765-41201', attendance: 94, presentToday: true, totalFee: 8000, paidFee: 8000, dueDate: '30 Dec 2026', status: 'Paid', admissionStatus: 'Approved' },
  { id: 'STU002', name: 'Arshdeep Singh', course: 'Accounts & Tally / GST', phone: '98765-41202', attendance: 89, presentToday: true, totalFee: 4200, paidFee: 3000, dueDate: '15 Dec 2026', status: 'Pending', admissionStatus: 'Approved' },
  { id: 'STU003', name: 'Navneet Kaur', course: 'D.El.Ed. (E.T.T.) 2026–28', phone: '98765-41203', attendance: 96, presentToday: true, totalFee: 24000, paidFee: 24000, dueDate: '30 Dec 2026', status: 'Paid', admissionStatus: 'Approved' },
  { id: 'STU004', name: 'Jashanpreet Gill', course: 'Web Development', phone: '98765-41204', attendance: 82, presentToday: false, totalFee: 6500, paidFee: 4000, dueDate: '20 Dec 2026', status: 'Pending', admissionStatus: 'Approved' },
  { id: 'STU005', name: 'Komalpreet Kaur', course: 'AI + Adobe + Claude AI', phone: '98765-41205', attendance: 98, presentToday: true, totalFee: 499, paidFee: 499, dueDate: '31 Dec 2026', status: 'Paid', admissionStatus: 'Approved' },
  { id: 'STU006', name: 'Lovepreet Sharma', course: 'Typing (English & Punjabi)', phone: '98765-41206', attendance: 91, presentToday: true, totalFee: 1800, paidFee: 1800, dueDate: '28 Dec 2026', status: 'Paid', admissionStatus: 'Pending Approval' },
];

const INITIAL_PAYMENTS = [
  { id: 'RCP-2026-114', studentId: 'STU001', studentName: 'Seerat Rai', amount: 8000, date: '10 Nov 2026', channel: 'Online', mode: 'UPI / GPay', ref: 'UTR491827364', note: 'ADCA Annual Tuition Fee' },
  { id: 'RCP-2026-109', studentId: 'STU002', studentName: 'Arshdeep Singh', amount: 3000, date: '24 Nov 2026', channel: 'Offline Cash', mode: 'Cash Counter', ref: 'CASH-DESK-09', note: 'Tally / GST Installment 1' },
  { id: 'RCP-2026-089', studentId: 'STU001', studentName: 'Seerat Rai', amount: 499, date: '02 Dec 2026', channel: 'Offline Cash', mode: 'Cash Counter', ref: 'CASH-DESK-14', note: 'AI + Adobe + Claude AI Special Batch' },
  { id: 'RCP-2026-041', studentId: 'STU003', studentName: 'Navneet Kaur', amount: 24000, date: '12 May 2026', channel: 'Online', mode: 'Bank Transfer', ref: 'NEFT88271625', note: 'D.El.Ed. Session 2026–28 Fee' },
];

const INITIAL_CERTIFICATES = [
  {
    id: 'GCI-CERT-2026-001',
    studentId: 'STU001',
    studentName: 'Seerat Rai',
    course: 'AI + Adobe + Claude AI Power',
    grade: 'A+ (Distinction)',
    issueDate: '02 Dec 2026',
    issuedBy: 'Principal Rajveer Singh',
    fileName: 'Seerat_Rai_AI_2027_Certificate.pdf',
    fileUrl: null,
  },
  {
    id: 'GCI-CERT-2026-002',
    studentId: 'STU003',
    studentName: 'Navneet Kaur',
    course: 'ADCA (1 Year Diploma)',
    grade: 'A+ (95%)',
    issueDate: '18 Nov 2026',
    issuedBy: 'Principal Rajveer Singh',
    fileName: 'Navneet_Kaur_ADCA_Diploma.pdf',
    fileUrl: null,
  },
];

const INITIAL_STAFF = [
  { id: 'FAC001', name: 'Harpreet Kaur', role: 'Senior AI & Adobe Faculty', dept: 'AI Studio', phone: '98770-92062', batches: 'AI 2027, Graphic Design', status: 'Active' },
  { id: 'FAC002', name: 'Gurpreet Sharma', role: 'ADCA & Web Lead', dept: 'Lab 01 & Lab 02', phone: '85569-50470', batches: 'ADCA, Web Dev, Python', status: 'Active' },
  { id: 'FAC003', name: 'Maninder Gill', role: 'Accounts & Tally Expert', dept: 'Accounts Desk', phone: '98555-25945', batches: 'Tally Prime, GST, Billing', status: 'Active' },
  { id: 'FAC004', name: 'Simranjeet Kaur', role: 'Typing & Reception Head', dept: 'Typing Hall', phone: '98770-92062', batches: 'EN/PA Typing, Admissions', status: 'Active' },
];

const BATCH_LABS = [
  { id: 'B1', name: 'ADCA Morning Batch', room: 'Lab 01', timing: '09:00 AM – 10:30 AM', enrolled: 22, capacity: 25, faculty: 'Gurpreet Sharma' },
  { id: 'B2', name: 'AI + Adobe + Claude AI (₹499/mo)', room: 'AI Studio', timing: '11:00 AM – 12:00 PM', enrolled: 28, capacity: 30, faculty: 'Harpreet Kaur' },
  { id: 'B3', name: 'Tally Prime & GST Expert', room: 'Accounts Lab', timing: '12:30 PM – 02:00 PM', enrolled: 17, capacity: 20, faculty: 'Maninder Gill' },
  { id: 'B4', name: 'English & Punjabi Typing', room: 'Typing Hall', timing: '02:00 PM – 04:00 PM', enrolled: 19, capacity: 25, faculty: 'Simranjeet Kaur' },
];

const TIMETABLE_DATA = [
  { id: 1, day: 'Mon – Fri', time: '09:00 AM – 10:30 AM', subject: 'ADCA Practical & Tally Prime', room: 'Lab 01', faculty: 'Gurpreet Sharma', live: true },
  { id: 2, day: 'Mon – Sat', time: '11:00 AM – 12:00 PM', subject: 'AI + Adobe + Claude AI Power', room: 'AI Studio', faculty: 'Harpreet Kaur', live: false },
  { id: 3, day: 'Tue / Thu', time: '02:00 PM – 03:00 PM', subject: 'English & Punjabi Typing Drill', room: 'Typing Hall', faculty: 'Simranjeet Kaur', live: false },
  { id: 4, day: 'Saturday', time: '10:00 AM – 11:30 AM', subject: 'Weekly Practical Project Review', room: 'Lab 02', faculty: 'Gurpreet Sharma', live: false },
];

const STUDY_NOTES = [
  { id: 1, title: 'Claude AI & Prompt Engineering Guide', course: 'AI + Adobe + Claude AI', size: '2.4 MB PDF', updated: '02 Dec 2026' },
  { id: 2, title: 'Tally Prime GST Return Filing Notes', course: 'ADCA / Accounts', size: '3.1 MB PDF', updated: '28 Nov 2026' },
  { id: 3, title: 'Adobe Photoshop AI Shortcuts Sheet', course: 'Graphic Design & AI', size: '1.8 MB PDF', updated: '21 Nov 2026' },
  { id: 4, title: 'Punjabi Raavi Typing Practice Pack', course: 'Typing (EN & PA)', size: '1.2 MB PDF', updated: '15 Nov 2026' },
];

const EXAM_RESULTS = [
  { id: 1, exam: 'ADCA Mid-Term Practical', score: '94 / 100', grade: 'A+', status: 'Distinction', date: '18 Nov 2026' },
  { id: 2, exam: 'AI + Claude AI Prompt Project', score: '48 / 50', grade: 'A+', status: 'Verified', date: '01 Dec 2026' },
  { id: 3, exam: 'Tally Prime & GST Assessment', score: '88 / 100', grade: 'A', status: 'Passed', date: '25 Oct 2026' },
];

const INITIAL_NOTIFICATIONS = [
  { id: 1, title: 'AI + Adobe + Claude AI Batch Started', body: 'New Technology 2027 special training at ₹499/month is now active in AI Studio.', time: '2h ago', unread: true, tag: 'New Batch' },
  { id: 2, title: 'Online Fee Slip Generated (₹8,000)', body: 'Your payment for ADCA Annual Tuition has been verified online. Download your slip anytime.', time: 'Yesterday', unread: true, tag: 'Fees' },
  { id: 3, title: 'D.El.Ed. (E.T.T.) 2026–28 Admissions', body: 'Global Academy Jalalabad admissions are open. Contact 98770-92062 for counseling.', time: '3 days ago', unread: false, tag: 'Admission' },
];

const GCI_SERVICES = [
  { id: 'online-form', title: 'Online Form', sub: 'Govt & Exam Forms', icon: 'file', grad: 'from-[#155EEF] to-blue-600' },
  { id: 'typing-work', title: 'Typing Work', sub: 'English & Punjabi', icon: 'keyboard', grad: 'from-sky-500 to-blue-600' },
  { id: 'accounts-work', title: 'Accounts Work', sub: 'Tally & GST Filing', icon: 'calculator', grad: 'from-teal-500 to-emerald-600' },
  { id: 'project-assign', title: 'Projects', sub: 'Assignments & PPT', icon: 'layers', grad: 'from-violet-500 to-indigo-600' },
  { id: 'print-scan', title: 'Print / Scan', sub: 'Xerox & Color Print', icon: 'printer', grad: 'from-slate-600 to-slate-800' },
  { id: 'passport-photo', title: 'Passport Photo', sub: 'Instant HD Prints', icon: 'award', grad: 'from-amber-500 to-orange-500' },
  { id: 'id-lamination', title: 'ID & Lamination', sub: 'PVC & Card Print', icon: 'shield', grad: 'from-emerald-500 to-green-600' },
  { id: 'resume-cv', title: 'Resume / CV', sub: 'Pro Job Formats', icon: 'graduation', grad: 'from-indigo-500 to-blue-700' },
  { id: 'online-apply', title: 'Online Apply', sub: 'Jobs & Admissions', icon: 'sparkles', grad: 'from-rose-500 to-pink-600' },
];

const INITIAL_AUDIT_LOGS = [
  { id: 'LOG-104', action: 'Certificate Uploaded (PDF)', detail: 'Seerat Rai • AI + Adobe + Claude AI Power', actor: 'Principal', time: 'Today, 02:15 PM' },
  { id: 'LOG-103', action: 'Offline Cash Slip Issued Online', detail: '₹499 • Seerat Rai (RCP-2026-089)', actor: 'Principal', time: '02 Dec, 11:40 AM' },
  { id: 'LOG-102', action: 'Online UPI Fee Verified', detail: '₹8,000 • Seerat Rai (UTR491827364)', actor: 'Accountant', time: '10 Nov, 10:12 AM' },
];

const INITIAL_SECURITY_LOGS = [
  { id: 'SEC-01', user: 'Principal Rajveer Singh', ip: '103.174.112.48', location: 'Jalalabad (West), Punjab (30.6061, 74.2571)', status: 'Verified', risk: 'Low', time: 'Today, 09:05 AM' },
  { id: 'SEC-02', user: 'Seerat Rai (STU001)', ip: '103.174.118.21', location: 'Manne Wala Road, Jalalabad (30.6054, 74.2568)', status: 'Verified', risk: 'Low', time: 'Today, 10:18 AM' },
  { id: 'SEC-03', user: 'Unknown Attempt', ip: '185.220.101.44', location: 'Foreign Proxy / VPN Node', status: 'Blocked (24h)', risk: 'High', time: 'Yesterday, 11:42 PM' },
];

const INITIAL_BLOCKED_IPS = [
  { ip: '185.220.101.44', reason: 'Suspicious VPN / Foreign IP Detected', location: 'Unknown Proxy', blockedUntil: '24 Hours Lock', time: 'Yesterday, 11:42 PM' },
];


function CourseIcon({ type, className = 'w-6 h-6' }) {
  switch (type) {
    case 'sparkles': return <Sparkles className={className} />;
    case 'graduation': return <GraduationCap className={className} />;
    case 'laptop': return <Laptop className={className} />;
    case 'cpu': return <Cpu className={className} />;
    case 'award': return <Award className={className} />;
    case 'calculator': return <Calculator className={className} />;
    case 'keyboard': return <Keyboard className={className} />;
    case 'palette': return <Palette className={className} />;
    case 'video': return <Video className={className} />;
    case 'monitor': return <Monitor className={className} />;
    case 'languages': return <Languages className={className} />;
    case 'sliders': return <SlidersHorizontal className={className} />;
    case 'layers': return <Layers className={className} />;
    case 'file': return <FileText className={className} />;
    case 'printer': return <Printer className={className} />;
    case 'shield': return <ShieldCheck className={className} />;
    default: return <BookOpen className={className} />;
  }
}

function CapBookEmblem({ className = 'w-32 h-28' }) {
  return (
    <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="capGrad" x1="18" y1="12" x2="122" y2="75" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#155EEF" />
        </linearGradient>
        <linearGradient id="bookGrad" x1="12" y1="78" x2="128" y2="104" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <path d="M70 12L122 34L70 56L18 34L70 12Z" fill="url(#capGrad)" />
      <path d="M40 45V63C40 69 53 75 70 75C87 75 100 69 100 63V45L70 58L40 45Z" fill="#1E40AF" />
      <path d="M114 38V62" stroke="#155EEF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="114" cy="65" r="4.5" fill="#60A5FA" />
      <path d="M68 88C54 78 33 76 16 83L12 96C30 90 52 93 68 104V88Z" fill="url(#bookGrad)" />
      <path d="M72 88C86 78 107 76 124 83L128 96C110 90 88 93 72 104V88Z" fill="#155EEF" />
      <path d="M68 84C54 74 36 72 22 77" stroke="#BFDBFE" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 84C86 74 104 72 118 77" stroke="#BFDBFE" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function LoginIllustration() {
  return (
    <svg viewBox="0 0 240 130" fill="none" className="w-44 h-28 mx-auto drop-shadow-xs" aria-hidden="true">
      <ellipse cx="120" cy="112" rx="84" ry="11" fill="#DBEAFE" />
      <circle cx="176" cy="36" r="24" fill="#EFF6FF" />
      <circle cx="62" cy="48" r="16" fill="#E0E7FF" />
      <rect x="132" y="54" width="44" height="54" rx="12" fill="#BFDBFE" />
      <path d="M98 108C98 83 114 70 132 70C150 70 162 83 162 108H98Z" fill="#155EEF" />
      <circle cx="131" cy="46" r="17" fill="#FDE68A" />
      <path d="M114 45C114 33 123 26 134 27C144 28 149 35 148 45C143 39 135 37 124 39C119 40 116 42 114 45Z" fill="#1E293B" />
      <circle cx="125" cy="47" r="1.8" fill="#1E293B" />
      <circle cx="136" cy="47" r="1.8" fill="#1E293B" />
      <path d="M127 53C129 55 133 55 135 53" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M62 80H110L118 108H70L62 80Z" fill="#1E3A8A" />
      <rect x="68" y="104" width="66" height="6" rx="3" fill="#3B82F6" />
      <circle cx="88" cy="94" r="3" fill="#93C5FD" />
      <circle cx="178" cy="40" r="11" fill="#16A34A" />
      <path d="M173 40L176.5 43.5L183.5 36.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MiniRing({ percent = 94, size = 40 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth="4" fill="none" className="text-emerald-100 dark:text-slate-700" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#16A34A" strokeWidth="4" fill="none" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className="absolute text-[10px] font-extrabold text-[#16A34A]">{percent}%</span>
    </div>
  );
}

function StudentAvatar({ name, size = 'lg' }) {
  const cleanName = (name || 'S').trim();
  const firstLetter = cleanName.charAt(0).toUpperCase();
  const dim = size === 'lg' ? 'w-20 h-20 text-3xl' : 'w-11 h-11 text-base';
  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0">
      <div className={`${dim} rounded-full bg-gradient-to-br from-[#155EEF] to-[#2563EB] text-white font-extrabold flex items-center justify-center ring-4 ring-white dark:ring-slate-800 shadow-[0_8px_22px_-6px_rgba(11,95,255,0.45)] select-none`}>
        {firstLetter}
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.58-5.15 3.58-8.83z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
  );
}

export default function App() {
  // Start directly on Principal Admin Dashboard or Splash (Splash has 1-tap Principal & Student buttons)
  const [authStage, setAuthStage] = useState('login');
  const [loginGroup, setLoginGroup] = useState('Admin');
  const [activeRoleId, setActiveRoleId] = useState('student');
  const [emailInput, setEmailInput] = useState('seerat.rai@gci.edu.in');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Real Backend API Hooks (TanStack Query)
  const loginMutation = useLogin();
  const logoutMutation = useLogout();
  const isAuthed = authStage === 'app';
  const coursesQuery = useCourses(isAuthed);
  const studentsQuery = useStudents('', isAuthed);
  const feesQuery = useFees(isAuthed);
  const certificatesQuery = useCertificates(isAuthed);
  const notificationsQuery = useNotifications(isAuthed);
  const recordFeeMutation = useRecordFeePayment();
  const issueCertMutation = useIssueCertificate();

  // Navigation
  const [activeTab, setActiveTab] = useState('home');
  const [subScreen, setSubScreen] = useState(null); // fees | attendance | results | certificates | timetable | notes | students | online_classes | staff | batches | notices_admin | controls

  // Preferences
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState('en');
  const [desktopFrame, setDesktopFrame] = useState('full');

  // Online Live State
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [courseSearch, setCourseSearch] = useState('');
  const [courseCategory, setCourseCategory] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [studentSearch, setStudentSearch] = useState('');
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [feeFilter, setFeeFilter] = useState('All'); // All | Online | Offline Cash
  const [certificates, setCertificates] = useState(INITIAL_CERTIFICATES);
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // Security Shield: Location + IP System Check + 24-Hour Brute-Force Block
  const [secChecking, setSecChecking] = useState(true);
  const [clientIp, setClientIp] = useState('103.174.112.48');
  const [locationInfo, setLocationInfo] = useState({
    status: 'checking', // checking | verified | fallback | denied
    label: 'Detecting GPS location...',
    coords: '30.6061° N, 74.2571° E',
  });
  const [suspiciousFlag, setSuspiciousFlag] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [loginError, setLoginError] = useState('');
  const [blockedUntilMs, setBlockedUntilMs] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [countdownText, setCountdownText] = useState('23:59:59');
  const [securityLogs, setSecurityLogs] = useState(INITIAL_SECURITY_LOGS);
  const [blockedIps, setBlockedIps] = useState(INITIAL_BLOCKED_IPS);

  const runLocationAndIpCheck = (simulateSuspicious = false) => {
    setSecChecking(true);
    setLoginError('');
    setSuspiciousFlag(simulateSuspicious);
    const detectedIp = simulateSuspicious ? '185.220.101.92' : '103.174.112.48';
    setClientIp(detectedIp);

    const finalizeCheck = (locLabel, locCoords, locStatus) => {
      setLocationInfo({ status: locStatus, label: locLabel, coords: locCoords });
      setSecChecking(false);

      if (simulateSuspicious) {
        const until = Date.now() + 24 * 60 * 60 * 1000;
        const reason = 'Suspicious VPN / Foreign IP Anomaly Detected';
        setBlockedUntilMs(until);
        setBlockReason(reason);
        setBlockedIps((prev) => [
          { ip: detectedIp, reason, location: locLabel, blockedUntil: '24 Hours Lock', time: 'Just now' },
          ...prev.filter((b) => b.ip !== detectedIp),
        ]);
        setSecurityLogs((prev) => [
          { id: `SEC-${Date.now()}`, user: emailInput || 'Guest', ip: detectedIp, location: `${locLabel} (${locCoords})`, status: 'Blocked (24h)', risk: 'High', time: 'Just now' },
          ...prev,
        ]);
      }
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation && !simulateSuspicious) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          finalizeCheck('GPS Location Verified (Saved)', `${lat}° N, ${lng}° E`, 'verified');
        },
        () => {
          finalizeCheck('Jalalabad (West), Punjab (Campus Zone)', '30.6061° N, 74.2571° E', 'fallback');
        },
        { timeout: 3500 }
      );
    } else {
      setTimeout(() => {
        finalizeCheck(
          simulateSuspicious ? 'Unrecognized Foreign Proxy Node' : 'Jalalabad (West), Punjab (Campus Zone)',
          simulateSuspicious ? '52.3676° N, 4.9041° E' : '30.6061° N, 74.2571° E',
          simulateSuspicious ? 'denied' : 'fallback'
        );
      }, 450);
    }
  };

  useEffect(() => {
    if (authStage === 'login') {
      runLocationAndIpCheck(false);
    }
  }, [authStage]);

  useEffect(() => {
    if (!blockedUntilMs) return;
    const tick = () => {
      const diff = Math.max(0, blockedUntilMs - Date.now());
      if (diff === 0) {
        setBlockedUntilMs(null);
        setFailedAttempts(0);
        setBlockReason('');
        return;
      }
      const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setCountdownText(`${hrs}:${mins}:${secs}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [blockedUntilMs]);


  // Principal Master Online Controls
  const [principalControls, setPrincipalControls] = useState({
    onlineAdmissions: true,
    studentCertDownload: true,
    autoFeeAlerts: true,
    attendanceLock: false,
  });

  // Modals & Toasts
  const [receiptModal, setReceiptModal] = useState(null);
  const [certPreviewModal, setCertPreviewModal] = useState(null);
  const [admissionModal, setAdmissionModal] = useState(false);
  const [feeRecordModal, setFeeRecordModal] = useState(false);
  const [serviceModal, setServiceModal] = useState(null);
  const [noticeModal, setNoticeModal] = useState(false);
  const [staffModal, setStaffModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Forms
  const [newStudentForm, setNewStudentForm] = useState({ name: '', phone: '', course: 'AI + Adobe + Claude AI Power' });
  const [newFeeForm, setNewFeeForm] = useState({ studentId: 'STU002', amount: '1200', channel: 'Online', mode: 'UPI / GPay', note: 'Course Installment' });
  const [certForm, setCertForm] = useState({ studentId: 'STU001', course: 'ADCA (1 Year Diploma)', grade: 'A+ (Distinction)', fileName: '', fileUrl: null });
  const [newNoticeForm, setNewNoticeForm] = useState({ title: '', body: '', tag: 'Principal Notice' });
  const [newStaffForm, setNewStaffForm] = useState({ name: '', role: 'Computer Instructor', dept: 'Lab 01', phone: '' });

  const [loggedDisplayName, setLoggedDisplayName] = useState('Seerat Rai');
  const activeRole = useMemo(() => {
    const base = ROLES.find((r) => r.id === activeRoleId) || ROLES[1];
    if (base.id === 'student' && loggedDisplayName) {
      return { ...base, name: loggedDisplayName };
    }
    return base;
  }, [activeRoleId, loggedDisplayName]);
  const isStudent = activeRole.id === 'student';
  const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const addAuditLog = (action, detail) => {
    const entry = {
      id: `LOG-${105 + auditLogs.length}`,
      action,
      detail,
      actor: activeRole.label,
      time: 'Just now',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleGroupSwitch = (group) => {
    setLoginGroup(group);
    if (group === 'Student') {
      setActiveRoleId('student');
      setEmailInput('seerat.rai@gci.edu.in');
    } else {
      setActiveRoleId('super_admin');
      setEmailInput('principal@gci.edu.in');
    }
  };

  const handleRoleSelect = (roleId) => {
    const r = ROLES.find((x) => x.id === roleId);
    if (!r) return;
    setActiveRoleId(r.id);
    setLoginGroup(r.group);
    setEmailInput(r.email);
    setSubScreen(null);
    setActiveTab('home');
    showToast(`Switched to ${r.label} View`);
  };

  // Sync live backend query data into UI state when connected to NestJS API
  useEffect(() => {
    if (coursesQuery.data?.items?.length) setCourses(coursesQuery.data.items);
  }, [coursesQuery.data]);
  useEffect(() => {
    if (studentsQuery.data?.items?.length) setStudents(studentsQuery.data.items);
  }, [studentsQuery.data]);
  useEffect(() => {
    if (feesQuery.data?.items?.length) setPayments(feesQuery.data.items);
  }, [feesQuery.data]);
  useEffect(() => {
    if (certificatesQuery.data?.items?.length) setCertificates(certificatesQuery.data.items);
  }, [certificatesQuery.data]);
  useEffect(() => {
    if (notificationsQuery.data?.items?.length) setNotices(notificationsQuery.data.items);
  }, [notificationsQuery.data]);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();

    if (blockedUntilMs && Date.now() < blockedUntilMs) {
      setLoginError(`IP ${clientIp} is blocked for 24 hours (${countdownText} remaining).`);
      return;
    }

    if (!emailInput.trim() || !passwordInput) {
      setLoginError('Please enter your registered email address and password.');
      return;
    }

    try {
      setLoginError('');
      const res = await loginMutation.mutateAsync({
        email: emailInput.trim().toLowerCase(),
        password: passwordInput,
        coarseLocation: locationInfo.label,
        consentGiven: locationInfo.status === 'verified',
      });

      const serverRoleMap = {
        SUPER_ADMIN: 'super_admin',
        INSTITUTE_ADMIN: 'institute_admin',
        RECEPTIONIST: 'receptionist',
        ACCOUNTANT: 'accountant',
        TEACHER: 'teacher',
        STUDENT: 'student',
      };
      const resolvedRoleId = serverRoleMap[res.user.role] || 'student';
      setActiveRoleId(resolvedRoleId);
      setLoggedDisplayName(res.user.fullName || 'Student');
      setFailedAttempts(0);
      setPasswordInput('');
      setAuthStage('app');
      setActiveTab('home');
      setSubScreen(null);
      showToast(`Welcome, ${res.user.fullName}`);
    } catch (err) {
      const status = err?.status;
      const msg = err?.message || 'Unable to reach GCI authentication server.';
      if (status === 403) {
        setBlockedUntilMs(Date.now() + 24 * 60 * 60 * 1000);
        setBlockReason(msg);
      } else if (status === 401) {
        setFailedAttempts((c) => c + 1);
      }
      setLoginError(msg);
    }
  };

  const handleResetDemoLock = () => {
    setBlockedUntilMs(null);
    setBlockReason('');
    setFailedAttempts(0);
    setSuspiciousFlag(false);
    setLoginError('');
    setPasswordInput('');
    runLocationAndIpCheck(false);
    showToast('Security lock reset for demo testing.');
  };

  const handleUnblockIp = (ip) => {
    setBlockedIps((prev) => prev.filter((b) => b.ip !== ip));
    if (ip === clientIp) {
      setBlockedUntilMs(null);
      setFailedAttempts(0);
      setSuspiciousFlag(false);
    }
    addAuditLog('Principal Unblocked IP', ip);
    showToast(`IP ${ip} unblocked by Principal.`);
  };

  const handleEnrollCourse = (courseId) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, enrolled: true, progress: c.progress || 5 } : c))
    );
    setSelectedCourse((prev) => (prev && prev.id === courseId ? { ...prev, enrolled: true, progress: prev.progress || 5 } : prev));
    showToast('Enrolled successfully! Synced to online record.');
  };

  const handleToggleAttendance = (studentId) => {
    if (principalControls.attendanceLock && activeRole.id !== 'super_admin') {
      showToast('Attendance is locked by Principal.');
      return;
    }
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, presentToday: !s.presentToday, attendance: !s.presentToday ? Math.min(100, s.attendance + 1) : Math.max(50, s.attendance - 1) }
          : s
      )
    );
  };

  const handleApproveAdmission = (studentId) => {
    setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, admissionStatus: 'Approved' } : s)));
    const st = students.find((s) => s.id === studentId);
    addAuditLog('Admission Approved Online', `${st?.name || studentId} (${studentId})`);
    showToast(`Admission approved for ${st?.name || studentId}`);
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudentForm.name.trim()) return;
    const nextNum = String(students.length + 1).padStart(3, '0');
    const created = {
      id: `STU${nextNum}`,
      name: newStudentForm.name.trim(),
      course: newStudentForm.course,
      phone: newStudentForm.phone.trim() || '98770-92062',
      attendance: 100,
      presentToday: true,
      totalFee: newStudentForm.course.includes('AI') ? 499 : 8000,
      paidFee: 0,
      dueDate: '30 Dec 2026',
      status: 'Pending',
      admissionStatus: isStudent ? 'Pending Approval' : 'Approved',
    };
    setStudents((prev) => [created, ...prev]);
    addAuditLog('New Online Admission', `${created.name} (${created.id}) • ${created.course}`);
    setAdmissionModal(false);
    setNewStudentForm({ name: '', phone: '', course: 'AI + Adobe + Claude AI Power' });
    showToast(`Online record created for ${created.name} (${created.id})`);
  };

  const handleRecordFee = (e) => {
    e.preventDefault();
    const amt = Number(newFeeForm.amount);
    if (!amt || amt <= 0) return;
    const st = students.find((s) => s.id === newFeeForm.studentId);
    if (!st) return;
    const isOnline = newFeeForm.channel === 'Online';
    const nextRec = {
      id: `RCP-2026-${115 + payments.length}`,
      studentId: st.id,
      studentName: st.name,
      amount: amt,
      date: '04 Dec 2026',
      channel: newFeeForm.channel,
      mode: isOnline ? newFeeForm.mode : 'Cash Counter',
      ref: isOnline ? `UTR${Math.floor(100000000 + Math.random() * 900000000)}` : `CASH-DESK-${20 + payments.length}`,
      note: newFeeForm.note || `${st.course} Fee`,
    };
    setPayments((prev) => [nextRec, ...prev]);
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== st.id) return s;
        const newPaid = s.paidFee + amt;
        return { ...s, paidFee: newPaid, status: newPaid >= s.totalFee ? 'Paid' : 'Pending' };
      })
    );
    addAuditLog(`${newFeeForm.channel} Fee Slip Issued`, `₹${amt.toLocaleString('en-IN')} • ${st.name} (${nextRec.id})`);
    setFeeRecordModal(false);
    setReceiptModal(nextRec); // Immediately show generated online slip!
    showToast(`Online Slip ${nextRec.id} generated (${newFeeForm.channel})!`);
  };

  const handleCertFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCertForm((prev) => ({ ...prev, fileName: file.name, fileUrl: reader.result }));
      showToast(`Attached file: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishCertificate = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === certForm.studentId);
    if (!st) return;
    const newCert = {
      id: `GCI-CERT-2026-${String(certificates.length + 1).padStart(3, '0')}`,
      studentId: st.id,
      studentName: st.name,
      course: certForm.course,
      grade: certForm.grade,
      issueDate: '04 Dec 2026',
      issuedBy: activeRole.name,
      fileName: certForm.fileName || `${st.name.replace(/\s+/g, '_')}_Certificate.pdf`,
      fileUrl: certForm.fileUrl,
    };
    setCertificates((prev) => [newCert, ...prev]);
    setNotifications((prev) => [
      {
        id: Date.now(),
        title: `Certificate Ready: ${newCert.course}`,
        body: `Principal uploaded your verified PDF certificate (${newCert.id}). Download it from Results & Certificates.`,
        time: 'Just now',
        unread: true,
        tag: 'Certificate',
      },
      ...prev,
    ]);
    addAuditLog('Certificate Uploaded (PDF)', `${st.name} • ${newCert.course} (${newCert.id})`);
    setCertForm({ studentId: st.id, course: 'ADCA (1 Year Diploma)', grade: 'A+ (Distinction)', fileName: '', fileUrl: null });
    showToast(`Certificate ${newCert.id} uploaded for ${st.name}!`);
  };

  const handleDownloadCertificatePDF = (cert) => {
    if (!principalControls.studentCertDownload && isStudent) {
      showToast('Certificate downloads are temporarily paused by Principal.');
      return;
    }
    if (cert.fileUrl) {
      const a = document.createElement('a');
      a.href = cert.fileUrl;
      a.download = cert.fileName || `${cert.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Downloading ${cert.fileName}...`);
    } else {
      setCertPreviewModal(cert);
      showToast('Official GCI Certificate opened — click Print / Save as PDF.');
    }
  };

  const handlePostNotice = (e) => {
    e.preventDefault();
    if (!newNoticeForm.title.trim()) return;
    setNotifications((prev) => [
      {
        id: Date.now(),
        title: newNoticeForm.title.trim(),
        body: newNoticeForm.body.trim() || 'Official notice published by Principal Office.',
        time: 'Just now',
        unread: true,
        tag: newNoticeForm.tag,
      },
      ...prev,
    ]);
    addAuditLog('Broadcast Notice Sent', newNoticeForm.title.trim());
    setNoticeModal(false);
    setNewNoticeForm({ title: '', body: '', tag: 'Principal Notice' });
    showToast('Notice sent live to all Students & Staff!');
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaffForm.name.trim()) return;
    const created = {
      id: `FAC00${staffList.length + 1}`,
      name: newStaffForm.name.trim(),
      role: newStaffForm.role,
      dept: newStaffForm.dept,
      phone: newStaffForm.phone || '98770-92062',
      batches: 'Assigned by Principal',
      status: 'Active',
    };
    setStaffList((prev) => [created, ...prev]);
    addAuditLog('Staff Member Added', `${created.name} (${created.role})`);
    setStaffModal(false);
    setNewStaffForm({ name: '', role: 'Computer Instructor', dept: 'Lab 01', phone: '' });
    showToast(`${created.name} added to Faculty Directory!`);
  };

  const handleExportCSV = () => {
    const header = 'ID,Name,Course,Phone,Attendance%,TotalFee,PaidFee,FeeStatus,AdmissionStatus\n';
    const rows = students.map((s) => `${s.id},"${s.name}","${s.course}",${s.phone},${s.attendance},${s.totalFee},${s.paidFee},${s.status},${s.admissionStatus}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GCI_Online_Records_2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addAuditLog('Online Records Exported', 'GCI_Online_Records_2026.csv');
    showToast('Exported all online student & fee records (CSV)!');
  };

  // Aggregated Live Metrics
  const feeStats = useMemo(() => {
    const online = payments.filter((p) => p.channel === 'Online').reduce((a, b) => a + b.amount, 0);
    const cash = payments.filter((p) => p.channel === 'Offline Cash').reduce((a, b) => a + b.amount, 0);
    const pending = students.reduce((a, s) => a + Math.max(0, s.totalFee - s.paidFee), 0);
    return { total: online + cash, online, cash, pending };
  }, [payments, students]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchCat = courseCategory === 'All' || c.category === courseCategory;
      const q = courseSearch.trim().toLowerCase();
      const matchQ = !q || c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [courses, courseCategory, courseSearch]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.course.toLowerCase().includes(q));
  }, [students, studentSearch]);

  const categories = ['All', 'AI & Tech', 'Diploma', 'Accounts', 'Design & Web'];

  // Pro Theme Tokens
  const bgPage = darkMode ? 'bg-[#090E1A] text-slate-100' : 'bg-[#F8FAFC] text-[#111827]';
  const bgCard = darkMode
    ? 'bg-[#111827] border-slate-800/90 text-slate-100 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]'
    : 'bg-white border-slate-200/70 text-[#111827] shadow-[0_8px_24px_-10px_rgba(15,23,42,0.08)]';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const inputCls = darkMode
    ? 'bg-[#162033] border-slate-700/80 text-white placeholder-slate-400'
    : 'bg-white border-slate-200/90 text-slate-900 placeholder-slate-400';

  const currentStudentRecord = students.find((s) => s.id === 'STU001') || students[0];
  const studentCertificates = certificates.filter((c) => c.studentId === 'STU001');

  // =========================================================================
  // SCREEN 1: PRO SPLASH / WELCOME SCREEN
  // =========================================================================
  if (authStage === 'splash') {
    return (
      <div className={`min-h-screen w-full overflow-x-hidden flex items-center justify-center ${darkMode ? 'bg-[#070B14]' : 'bg-gradient-to-br from-[#E2ECFB] via-[#EDF3FC] to-[#DCE8FA]'} md:p-6`}>
        <div className={`relative w-full min-h-screen md:min-h-[710px] md:max-w-[410px] md:rounded-[38px] md:shadow-[0_24px_60px_-15px_rgba(21,94,239,0.28)] md:border-4 ${darkMode ? 'bg-[#0F172A] border-slate-800' : 'bg-gradient-to-b from-[#F8FBFF] via-white to-[#F2F7FF] border-white'} flex flex-col justify-between overflow-hidden`}>
          <div className="flex items-center justify-between px-6 pt-5 z-10">
            <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border backdrop-blur-sm ${darkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-blue-100 shadow-xs'}`}>
              <img src={GCI_LOGO} alt="GCI Logo" className="w-5 h-5 rounded-full object-contain" />
              <span className="text-[11px] font-bold text-[#155EEF]">ISO 9001:2015</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700 shadow-xs'}`}
              >
                {lang === 'en' ? 'ਪੰਜਾਬੀ' : 'EN'}
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-1.5 rounded-full border transition ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-white border-slate-200 text-slate-600 shadow-xs'}`}
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center text-center px-7 my-auto py-8 z-10">
            <div className="relative flex items-center justify-center mb-5">
              <div className="absolute w-44 h-44 rounded-full bg-[#155EEF]/[0.05] animate-pulse" />
              <div className="absolute w-32 h-32 rounded-full bg-[#155EEF]/[0.09]" />
              <CapBookEmblem className="relative w-32 h-28 drop-shadow-md" />
            </div>

            <h1 className={`text-[29px] leading-[1.15] font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-[#0F172A]'}`}>
              {lang === 'en' ? 'Global' : 'ਗਲੋਬਲ'}
              <br />
              <span className="text-[#155EEF]">{lang === 'en' ? 'Computer Institute' : 'ਕੰਪਿਊਟਰ ਇੰਸਟੀਚਿਊਟ'}</span>
            </h1>

            <p className={`mt-2.5 text-sm font-semibold tracking-wide ${darkMode ? 'text-slate-300' : 'text-slate-500'}`}>
              {INSTITUTE_INFO.tagline}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[11px] font-bold">
                <BadgeCheck className="w-3.5 h-3.5" /> Govt. Recognized
              </span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                <MapPin className="w-3 h-3 text-[#155EEF]" /> Jalalabad (West)
              </span>
            </div>
          </div>

          <div className="relative pt-20 pb-8 px-7 flex flex-col items-center">
            <svg viewBox="0 0 410 210" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <defs>
                <linearGradient id="waveMain" x1="0" y1="60" x2="410" y2="210" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2563EB" />
                  <stop offset="1" stopColor="#1044C6" />
                </linearGradient>
              </defs>
              <path d="M0,42 C115,115 265,0 410,55 L410,210 L0,210 Z" fill="#93C5FD" fillOpacity="0.55" />
              <path d="M0,74 C125,138 265,24 410,78 L410,210 L0,210 Z" fill="url(#waveMain)" />
            </svg>

            <button
              onClick={() => setAuthStage('login')}
              className="group relative z-10 w-full max-w-[270px] py-3.5 px-6 rounded-full bg-white text-[#155EEF] hover:bg-blue-50 font-extrabold text-[15px] shadow-[0_12px_28px_-6px_rgba(15,23,42,0.35)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <span>{lang === 'en' ? 'Get Started' : 'ਸ਼ੁਰੂ ਕਰੋ'}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <div className="relative z-10 mt-3.5 flex items-center gap-4 text-xs font-bold text-blue-100">
              <button
                onClick={() => {
                  setActiveRoleId('super_admin');
                  setAuthStage('app');
                }}
                className="hover:text-white underline underline-offset-4"
              >
                Principal Admin →
              </button>
              <span className="opacity-50">|</span>
              <button
                onClick={() => {
                  setActiveRoleId('student');
                  setAuthStage('app');
                }}
                className="hover:text-white underline underline-offset-4"
              >
                Student App →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 2: SIMPLE, CLEAN LOGIN SCREEN (Auto Location & IP Check + 24h Block)
  // =========================================================================
  if (authStage === 'login') {
    return (
      <div className={`min-h-screen w-full overflow-x-hidden flex items-center justify-center ${darkMode ? 'bg-[#070B14]' : 'bg-gradient-to-br from-[#E2ECFB] via-[#EDF3FC] to-[#DCE8FA]'} md:p-6`}>
        <div className={`w-full min-h-screen md:min-h-[680px] md:max-w-[410px] md:rounded-[38px] md:shadow-[0_24px_60px_-15px_rgba(21,94,239,0.25)] md:border-4 ${darkMode ? 'bg-[#0F172A] border-slate-800' : 'bg-gradient-to-b from-[#F5F9FF] via-white to-[#F7FAFF] border-white'} px-6 py-6 flex flex-col justify-between`}>
          <div>
            {/* Top Minimal Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <img src={GCI_LOGO} alt="GCI" className="w-7 h-7 rounded-full bg-white p-0.5 shadow-xs" />
                <span className="text-xs font-extrabold text-[#155EEF]">Global Computer Institute</span>
              </div>
              <button
                onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
              >
                {lang === 'en' ? 'ਪੰਜਾਬੀ' : 'EN'}
              </button>
            </div>

            <LoginIllustration />

            <div className="mt-2 mb-4">
              <h2 className={`text-2xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-[#111827]'}`}>
                {lang === 'en' ? 'Welcome Back 👋' : 'ਜੀ ਆਇਆਂ ਨੂੰ 👋'}
              </h2>
              <p className={`text-xs font-medium mt-0.5 ${textMuted}`}>
                {lang === 'en' ? 'Login to continue' : 'ਜਾਰੀ ਰੱਖਣ ਲਈ ਲੌਗਇਨ ਕਰੋ'}
              </p>
            </div>

            {/* Clean 1-line Background Location & IP Status (Expands only if Blocked 24h) */}
            {blockedUntilMs ? (
              <div className="rounded-2xl p-3.5 border mb-4 bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold inline-flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                    {lang === 'en' ? 'Blocked for 24 Hours' : '24 ਘੰਟੇ ਲਈ ਬਲੌਕ'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold font-mono">
                    {countdownText}
                  </span>
                </div>
                <p className="text-[11px]">{blockReason} • IP: {clientIp}</p>
                <button
                  type="button"
                  onClick={handleResetDemoLock}
                  className="px-3 py-1 rounded-full bg-[#111827] text-white text-[10px] font-bold"
                >
                  Reset Lock (Demo)
                </button>
              </div>
            ) : (
              <div className={`mb-4 px-3 py-2 rounded-2xl border flex items-center justify-between text-[11px] ${darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-300' : 'bg-[#EEF4FF]/80 border-[#DBEAFE] text-slate-600'}`}>
                <span className="inline-flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] flex-shrink-0" />
                  <span className="truncate">{secChecking ? 'Checking Location & IP...' : `${locationInfo.label}`}</span>
                </span>
                <span className="font-mono text-[10px] font-bold text-[#155EEF] flex-shrink-0 ml-2">{clientIp}</span>
              </div>
            )}

            {loginError && !blockedUntilMs && (
              <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Email Address"
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 focus:border-[#155EEF] transition ${inputCls}`}
                  required
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password"
                  className={`w-full pl-10 pr-10 py-3 rounded-2xl border text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 focus:border-[#155EEF] transition ${inputCls}`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => showToast('Password reset link sent to your registered email.')}
                  className="text-xs font-bold text-[#155EEF] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={Boolean(blockedUntilMs)}
                className={`w-full py-3.5 rounded-full font-bold text-sm shadow-lg transition active:scale-[0.99] ${
                  blockedUntilMs
                    ? 'bg-red-600/80 text-white cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#155EEF] to-[#2563EB] hover:from-[#104CC9] hover:to-[#1D4ED8] text-white shadow-[#155EEF]/30'
                }`}
              >
                {blockedUntilMs ? `Blocked (${countdownText})` : lang === 'en' ? 'Login' : 'ਲੌਗਇਨ ਕਰੋ'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-4">
              <div className={`h-px flex-1 ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">OR</span>
              <div className={`h-px flex-1 ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setLoginError('SSO requires OAuth client credentials configured in the backend .env. Use email and password login.')}
                className={`w-full py-2.5 px-4 rounded-full border text-xs font-bold flex items-center justify-center gap-2.5 transition hover:border-[#155EEF]/40 ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700 shadow-xs'}`}
              >
                <GoogleMark />
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() => setLoginError('SSO requires OAuth client credentials configured in the backend .env. Use email and password login.')}
                className={`w-full py-2.5 px-4 rounded-full border text-xs font-bold flex items-center justify-center gap-2.5 transition hover:border-[#155EEF]/40 ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700 shadow-xs'}`}
              >
                <Smartphone className="w-4 h-4" />
                Continue with Apple
              </button>
            </div>
          </div>

          <div className={`mt-5 pt-3 border-t text-center text-[10.5px] space-y-1 ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
            <p>
              Student: <button type="button" onClick={() => setEmailInput('seerat.rai@gci.edu.in')} className="font-bold text-[#155EEF] hover:underline">seerat.rai@gci.edu.in</button>
              {' • '}
              Principal: <button type="button" onClick={() => setEmailInput('principal@gci.edu.in')} className="font-bold text-[#155EEF] hover:underline">principal@gci.edu.in</button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN PRO APP SHELL (PRINCIPAL CONTROL CENTER + STUDENT PORTAL)
  // =========================================================================
  const getHeaderTitle = () => {
    if (subScreen === 'fees') return isStudent ? (lang === 'en' ? 'Fee Details' : 'ਫੀਸ ਵੇਰਵਾ') : (lang === 'en' ? 'Fees & Online Slips' : 'ਫੀਸ ਅਤੇ ਆਨਲਾਈਨ ਸਲਿੱਪ');
    if (subScreen === 'attendance') return lang === 'en' ? 'Online Attendance' : 'ਆਨਲਾਈਨ ਹਾਜ਼ਰੀ';
    if (subScreen === 'results') return lang === 'en' ? 'Results & Certificates' : 'ਨਤੀਜੇ ਅਤੇ ਸਰਟੀਫਿਕੇਟ';
    if (subScreen === 'certificates') return isStudent ? (lang === 'en' ? 'My PDF Certificates' : 'ਮੇਰੇ PDF ਸਰਟੀਫਿਕੇਟ') : (lang === 'en' ? 'Certificate Upload Vault' : 'ਸਰਟੀਫਿਕੇਟ ਅੱਪਲੋਡ');
    if (subScreen === 'timetable') return lang === 'en' ? 'Class Timetable' : 'ਟਾਈਮ-ਟੇਬਲ';
    if (subScreen === 'notes') return lang === 'en' ? 'Study Notes' : 'ਸਟੱਡੀ ਨੋਟਸ';
    if (subScreen === 'students') return lang === 'en' ? 'Online Student Records' : 'ਆਨਲਾਈਨ ਵਿਦਿਆਰਥੀ ਰਿਕਾਰਡ';
    if (subScreen === 'online_classes') return lang === 'en' ? 'Online Classes' : 'ਆਨਲਾਈਨ ਕਲਾਸਾਂ';
    if (subScreen === 'staff') return lang === 'en' ? 'Staff & Faculty' : 'ਸਟਾਫ਼ ਅਤੇ ਟੀਚਰ';
    if (subScreen === 'batches') return lang === 'en' ? 'Batches & Labs' : 'ਬੈਚ ਅਤੇ ਲੈਬ';
    if (subScreen === 'controls') return lang === 'en' ? 'Principal Master Controls' : 'ਪ੍ਰਿੰਸੀਪਲ ਕੰਟਰੋਲ';

    if (activeTab === 'courses') return lang === 'en' ? 'Courses' : 'ਕੋਰਸ';
    if (activeTab === 'notifications') return lang === 'en' ? 'Notifications' : 'ਸੂਚਨਾਵਾਂ';
    if (activeTab === 'profile') return lang === 'en' ? 'Profile & Settings' : 'ਪ੍ਰੋਫਾਈਲ';
    return isStudent
      ? (lang === 'en' ? 'Student Dashboard' : 'ਸਟੂਡੈਂਟ ਡੈਸ਼ਬੋਰਡ')
      : (lang === 'en' ? `${activeRole.label} Dashboard` : 'ਪ੍ਰਿੰਸੀਪਲ ਐਡਮਿਨ ਡੈਸ਼ਬੋਰਡ');
  };

  const navItems = [
    { id: 'home', label: lang === 'en' ? 'Home' : 'ਹੋਮ', icon: Home },
    { id: 'courses', label: lang === 'en' ? 'Courses' : 'ਕੋਰਸ', icon: BookOpen },
    { id: 'notifications', label: lang === 'en' ? 'Alerts' : 'ਸੂਚਨਾਵਾਂ', icon: Bell, badge: unreadCount },
    { id: 'profile', label: lang === 'en' ? 'Profile' : 'ਪ੍ਰੋਫਾਈਲ', icon: User },
  ];

  const isHomeDashboard = activeTab === 'home' && !subScreen;

  const renderContent = () => {
    // --- SUB-SCREEN: FEES (ONLINE UPI + OFFLINE CASH + INSTANT ONLINE SLIP) ---
    if (subScreen === 'fees') {
      const basePayments = isStudent ? payments.filter((p) => p.studentId === 'STU001') : payments;
      const visiblePayments = feeFilter === 'All' ? basePayments : basePayments.filter((p) => p.channel === feeFilter);

      return (
        <div className="space-y-5">
          {/* Exact Mockup Fee Details Summary Card */}
          <div className={`relative overflow-hidden rounded-2xl p-5 border ${isStudent ? (darkMode ? 'bg-[#162033] border-slate-700 text-white' : 'bg-[#EEF4FF] border-[#DBEAFE] text-[#111827]') : 'bg-[#155EEF] border-[#155EEF] text-white shadow-md'}`}>
            <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold opacity-80">
                  {isStudent ? 'Total Annual Fee' : 'Total Fee Collected (Online + Cash)'}
                </p>
                <p className="text-3xl font-extrabold mt-1 tracking-tight">
                  ₹ {(isStudent ? currentStudentRecord.totalFee : feeStats.total).toLocaleString('en-IN')}
                </p>
                <p className="text-xs opacity-75 mt-1.5 font-medium">
                  {isStudent
                    ? `Due Date: ${currentStudentRecord.dueDate}`
                    : `Pending Dues: ₹${feeStats.pending.toLocaleString('en-IN')}`}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#22C55E] text-white text-xs font-extrabold shadow-sm inline-flex items-center gap-1">
                <Cloud className="w-3.5 h-3.5" /> Online Slips
              </span>
            </div>

            {!isStudent && (
              <div className="relative mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <p className="text-[10px] font-bold text-blue-100 uppercase">Online (UPI/Bank)</p>
                  <p className="text-base font-extrabold mt-0.5">₹ {feeStats.online.toLocaleString('en-IN')}</p>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <p className="text-[10px] font-bold text-blue-100 uppercase">Offline Cash</p>
                  <p className="text-base font-extrabold mt-0.5">₹ {feeStats.cash.toLocaleString('en-IN')}</p>
                </div>
              </div>
            )}

            {!isStudent && (
              <button
                onClick={() => setFeeRecordModal(true)}
                className="relative mt-4 w-full py-3 rounded-full bg-white text-[#155EEF] hover:bg-blue-50 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                <Plus className="w-4 h-4" /> Collect Fee (Online / Offline Cash) & Issue Online Slip
              </button>
            )}
          </div>

          {/* Filter Pills: All | Online | Offline Cash */}
          <div className="flex items-center gap-2 flex-wrap">
            {['All', 'Online', 'Offline Cash'].map((flt) => (
              <button
                key={flt}
                onClick={() => setFeeFilter(flt)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  feeFilter === flt
                    ? 'bg-[#155EEF] text-white shadow-sm'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {flt}
              </button>
            ))}
          </div>

          {/* Payment History & Online Slips */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold">Online Slips & Payment History</h3>
              <span className={`text-xs font-semibold ${textMuted}`}>{visiblePayments.length} Slips</span>
            </div>
            <div className="space-y-2.5">
              {visiblePayments.map((pay) => (
                <div
                  key={pay.id}
                  onClick={() => setReceiptModal(pay)}
                  className={`rounded-2xl p-4 border border-b-[3px] border-b-[#155EEF]/15 cursor-pointer hover:border-[#155EEF]/50 transition flex items-center justify-between gap-3 ${bgCard}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${pay.channel === 'Online' ? 'bg-[#155EEF]/12 text-[#155EEF]' : 'bg-emerald-500/15 text-[#16A34A]'}`}>
                      {pay.channel === 'Online' ? <CreditCard className="w-5 h-5" /> : <Banknote className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-base font-extrabold">₹ {pay.amount.toLocaleString('en-IN')}</p>
                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${pay.channel === 'Online' ? 'bg-blue-50 text-[#155EEF] dark:bg-blue-950 dark:text-blue-300' : 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950 dark:text-emerald-300'}`}>
                          {pay.channel}
                        </span>
                      </div>
                      <p className={`text-xs truncate mt-0.5 ${textMuted}`}>
                        {pay.studentName} • {pay.date} • {pay.mode}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-bold text-[#155EEF] inline-flex items-center gap-0.5">
                      Online Slip <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <p className={`text-[10px] mt-0.5 ${textMuted}`}>{pay.id}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setReceiptModal(visiblePayments[0] || payments[0])}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white font-bold text-sm shadow-lg shadow-[#155EEF]/30 flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <Download className="w-4 h-4" />
            <span>Download Latest Online Slip (PDF)</span>
          </button>
        </div>
      );
    }

    // --- SUB-SCREEN: CERTIFICATE UPLOAD VAULT (PRINCIPAL UPLOAD + STUDENT PDF DOWNLOAD) ---
    if (subScreen === 'certificates') {
      const list = isStudent ? studentCertificates : certificates;
      return (
        <div className="space-y-5">
          {/* Principal Upload Form */}
          {!isStudent && (
            <form onSubmit={handlePublishCertificate} className={`rounded-3xl p-5 border space-y-3.5 ${bgCard}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#155EEF] to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">Upload & Issue PDF Certificate</h3>
                    <p className={`text-[11px] ${textMuted}`}>Instantly available in Student App for PDF download</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${textMuted}`}>Select Student</label>
                  <select
                    value={certForm.studentId}
                    onChange={(e) => setCertForm({ ...certForm, studentId: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${textMuted}`}>Course Name</label>
                  <select
                    value={certForm.course}
                    onChange={(e) => setCertForm({ ...certForm, course: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>{c.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${textMuted}`}>Grade / Result</label>
                  <select
                    value={certForm.grade}
                    onChange={(e) => setCertForm({ ...certForm, grade: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    <option value="A+ (Distinction)">A+ (Distinction)</option>
                    <option value="A (First Division)">A (First Division)</option>
                    <option value="B+ (Very Good)">B+ (Very Good)</option>
                    <option value="Completed Successfully">Completed Successfully</option>
                  </select>
                </div>

                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${textMuted}`}>Attach PDF / Certificate File (Optional)</label>
                  <label className={`w-full px-3.5 py-2.5 rounded-xl border border-dashed border-[#155EEF]/50 text-xs font-bold text-[#155EEF] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#155EEF]/5 transition`}>
                    <Upload className="w-3.5 h-3.5" />
                    <span className="truncate">{certForm.fileName || 'Choose PDF / Image'}</span>
                    <input type="file" accept=".pdf,image/*" onChange={handleCertFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white text-xs font-extrabold shadow-md shadow-[#155EEF]/25 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Award className="w-4 h-4" /> Publish Certificate Online for Student Download
              </button>
            </form>
          )}

          {/* Issued Certificates Registry */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold">
                {isStudent ? 'My Verified PDF Certificates' : 'Online Certificate Registry'}
              </h3>
              <span className={`text-xs font-semibold ${textMuted}`}>{list.length} Issued</span>
            </div>

            {list.length === 0 ? (
              <div className={`rounded-3xl p-6 border text-center ${bgCard}`}>
                <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold">No certificates issued yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {list.map((cert) => (
                  <div key={cert.id} className={`rounded-3xl p-4 border border-b-[3px] border-b-[#155EEF]/20 ${bgCard}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Award className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold truncate">{cert.course}</p>
                          <p className={`text-xs font-semibold ${textMuted}`}>{cert.studentName} • {cert.studentId}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-[10px] font-extrabold">
                              {cert.grade}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[10px] font-extrabold">
                              {cert.id}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-semibold flex-shrink-0 ${textMuted}`}>{cert.issueDate}</span>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                      <button
                        onClick={() => setCertPreviewModal(cert)}
                        className={`flex-1 py-2 rounded-full border text-xs font-bold transition ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                      >
                        Preview
                      </button>
                      <button
                        onClick={() => handleDownloadCertificatePDF(cert)}
                        className="flex-1 py-2 rounded-full bg-[#155EEF] hover:bg-[#0F4CD4] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // --- SUB-SCREEN: ATTENDANCE ---
    if (subScreen === 'attendance') {
      const avgAttendance = Math.round(students.reduce((a, b) => a + b.attendance, 0) / students.length);
      return (
        <div className="space-y-5">
          <div className={`rounded-3xl p-5 border flex items-center justify-between ${bgCard}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wide ${textMuted}`}>
                {isStudent ? 'Overall Attendance' : 'Today’s Online Attendance'}
              </p>
              <p className="text-3xl font-extrabold mt-1">
                {isStudent ? `${currentStudentRecord.attendance}%` : `${avgAttendance}%`}
              </p>
              <p className="text-xs font-bold text-[#16A34A] mt-1">
                {isStudent ? '47 / 50 Classes Attended • Excellent' : `${students.filter((s) => s.presentToday).length} of ${students.length} Present Today`}
              </p>
            </div>
            <MiniRing percent={isStudent ? currentStudentRecord.attendance : avgAttendance} size={64} />
          </div>

          {isStudent ? (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold">Subject-Wise Breakdown</h3>
              {[
                { name: 'ADCA Core & Office Lab', pct: 96, days: '24/25' },
                { name: 'AI + Adobe + Claude AI Power', pct: 95, days: '19/20' },
                { name: 'Tally Prime & GST Lab', pct: 90, days: '18/20' },
              ].map((row) => (
                <div key={row.name} className={`rounded-2xl p-4 border ${bgCard}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold">{row.name}</span>
                    <span className="text-xs font-extrabold text-[#155EEF]">{row.pct}% ({row.days})</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#155EEF] to-[#3B82F6]" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold">Mark Daily Online Attendance</h3>
                <span className={`text-xs ${textMuted}`}>Tap badge to toggle</span>
              </div>
              <div className="space-y-2.5">
                {students.map((st) => (
                  <div key={st.id} className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${bgCard}`}>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{st.name}</p>
                      <p className={`text-xs truncate ${textMuted}`}>{st.id} • {st.course}</p>
                    </div>
                    <button
                      onClick={() => handleToggleAttendance(st.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition shadow-xs ${
                        st.presentToday ? 'bg-[#16A34A] text-white' : 'bg-[#DC2626] text-white'
                      }`}
                    >
                      {st.presentToday ? 'Present' : 'Absent'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // --- SUB-SCREEN: RESULTS & CERTIFICATES (STUDENT) ---
    if (subScreen === 'results') {
      return (
        <div className="space-y-4">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-[#155EEF] to-[#1D4ED8] text-white shadow-lg flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">Academic Standing</p>
              <p className="text-2xl font-extrabold mt-1">Grade A+ (92.4%)</p>
              <p className="text-xs text-blue-100 mt-1">{studentCertificates.length} Principal-Verified PDF Certificate(s)</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center">
              <Trophy className="w-7 h-7" />
            </div>
          </div>

          <button
            onClick={() => setSubScreen('certificates')}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white font-bold text-sm shadow-lg shadow-[#155EEF]/25 flex items-center justify-center gap-2 transition"
          >
            <Award className="w-4 h-4" />
            <span>Open My PDF Certificates ({studentCertificates.length})</span>
          </button>

          <h3 className="text-base font-extrabold">Examination Results</h3>
          <div className="space-y-2.5">
            {EXAM_RESULTS.map((ex) => (
              <div key={ex.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${bgCard}`}>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{ex.exam}</p>
                  <p className={`text-xs mt-0.5 ${textMuted}`}>{ex.date} • {ex.status}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-xs font-extrabold">
                    {ex.grade}
                  </span>
                  <p className="text-xs font-extrabold mt-1">{ex.score}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // --- SUB-SCREEN: ONLINE STUDENT RECORDS (PRINCIPAL / ADMIN) ---
    if (subScreen === 'students') {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search student name, ID, course..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-full border text-xs font-semibold ${inputCls}`}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className={`px-3.5 py-2.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" /> Export CSV
              </button>
              <button
                onClick={() => setAdmissionModal(true)}
                className="px-3.5 py-2.5 rounded-full bg-[#155EEF] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Student
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredStudents.map((st) => (
              <div key={st.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${bgCard}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <StudentAvatar name={st.name} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-extrabold truncate">{st.name}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${st.admissionStatus === 'Approved' ? 'bg-blue-50 text-[#155EEF]' : 'bg-amber-100 text-amber-700'}`}>
                        {st.admissionStatus}
                      </span>
                    </div>
                    <p className={`text-xs truncate ${textMuted}`}>{st.id} • {st.course}</p>
                    <p className={`text-[11px] mt-0.5 ${textMuted}`}>Paid ₹{st.paidFee.toLocaleString('en-IN')} / ₹{st.totalFee.toLocaleString('en-IN')} • {st.attendance}% Att.</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 flex flex-col items-end gap-1.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${st.status === 'Paid' ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-amber-100 text-amber-700'}`}>
                    {st.status}
                  </span>
                  {st.admissionStatus !== 'Approved' && (
                    <button
                      onClick={() => handleApproveAdmission(st.id)}
                      className="px-2.5 py-1 rounded-full bg-[#155EEF] text-white text-[10px] font-bold"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // --- SUB-SCREEN: STAFF & FACULTY (PRINCIPAL) ---
    if (subScreen === 'staff') {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className={`text-xs font-bold uppercase ${textMuted}`}>{staffList.length} Active Faculty & Staff</p>
            <button
              onClick={() => setStaffModal(true)}
              className="px-3.5 py-2 rounded-full bg-[#155EEF] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Add Staff
            </button>
          </div>
          <div className="space-y-2.5">
            {staffList.map((sf) => (
              <div key={sf.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${bgCard}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <StudentAvatar name={sf.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold truncate">{sf.name}</p>
                    <p className={`text-xs truncate ${textMuted}`}>{sf.role} • {sf.dept}</p>
                    <p className="text-[11px] font-semibold text-[#155EEF] mt-0.5 truncate">{sf.batches}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-[10px] font-extrabold flex-shrink-0">
                  {sf.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // --- SUB-SCREEN: BATCHES & LABS ---
    if (subScreen === 'batches') {
      return (
        <div className="space-y-3.5">
          <p className={`text-xs font-bold uppercase ${textMuted}`}>Live Lab & Batch Seat Capacity</p>
          {BATCH_LABS.map((b) => {
            const pct = Math.round((b.enrolled / b.capacity) * 100);
            return (
              <div key={b.id} className={`rounded-2xl p-4 border ${bgCard}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold">{b.name}</p>
                    <p className={`text-xs mt-0.5 ${textMuted}`}>{b.room} • {b.timing} • {b.faculty}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-xs font-extrabold">
                    {b.enrolled}/{b.capacity}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-3 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#155EEF] to-[#3B82F6]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // --- SUB-SCREEN: PRINCIPAL MASTER CONTROLS & AUDIT LOG ---
    if (subScreen === 'controls') {
      const controlItems = [
        { key: 'onlineAdmissions', title: 'Online Admissions Open', sub: 'Allow new students to apply online' },
        { key: 'studentCertDownload', title: 'Student PDF Certificate Downloads', sub: 'Enable instant PDF download in Student App' },
        { key: 'autoFeeAlerts', title: 'Auto Fee Slip & Due Alerts', sub: 'Send online receipt notification immediately' },
        { key: 'attendanceLock', title: 'Lock Daily Attendance Editing', sub: 'Only Principal can edit once locked' },
      ];
      return (
        <div className="space-y-5">
          <div className={`rounded-3xl p-4 border space-y-3 ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Principal Master Online Controls</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-[10px] font-extrabold">Live</span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {controlItems.map((ci) => {
                const enabled = principalControls[ci.key];
                return (
                  <div key={ci.key} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold">{ci.title}</p>
                      <p className={`text-[11px] ${textMuted}`}>{ci.sub}</p>
                    </div>
                    <button
                      onClick={() => {
                        setPrincipalControls((prev) => ({ ...prev, [ci.key]: !prev[ci.key] }));
                        addAuditLog('Principal Control Updated', `${ci.title}: ${!enabled ? 'ON' : 'OFF'}`);
                        showToast(`${ci.title} turned ${!enabled ? 'ON' : 'OFF'}`);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 flex-shrink-0 ${enabled ? 'bg-[#155EEF]' : 'bg-slate-300 dark:bg-slate-700'}`}
                      aria-label={ci.title}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleExportCSV}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Full Online Backup (CSV)
          </button>

          {/* Blocked IPs (24-Hour Lockout List) */}
          <div className={`rounded-3xl p-4 border space-y-3 ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5 text-[#DC2626]">
                <ShieldAlert className="w-4 h-4" /> 24-Hour Blocked IPs ({blockedIps.length})
              </h3>
              <span className="text-[10px] font-bold text-[#DC2626]">Auto-Protection</span>
            </div>
            {blockedIps.length === 0 ? (
              <p className={`text-xs ${textMuted}`}>No IPs are currently blocked.</p>
            ) : (
              <div className="space-y-2">
                {blockedIps.map((b) => (
                  <div key={b.ip} className="p-3 rounded-2xl bg-red-50/70 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold font-mono text-[#DC2626]">{b.ip}</p>
                      <p className={`text-[11px] truncate ${textMuted}`}>{b.reason} • {b.location}</p>
                    </div>
                    <button
                      onClick={() => handleUnblockIp(b.ip)}
                      className="px-3 py-1.5 rounded-full bg-[#111827] text-white text-[10px] font-bold flex-shrink-0 hover:bg-[#155EEF] transition"
                    >
                      Unblock IP
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Login Locations & IP Logs */}
          <div className={`rounded-3xl p-4 border space-y-2.5 ${bgCard}`}>
            <h3 className="text-sm font-extrabold flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-[#155EEF]" /> Saved Login Locations & IP Logs
            </h3>
            <div className="space-y-2">
              {securityLogs.slice(0, 6).map((sl) => (
                <div key={sl.id} className={`p-3 rounded-2xl flex items-start justify-between gap-2 text-xs ${darkMode ? 'bg-slate-900/70' : 'bg-[#F5F8FF]'}`}>
                  <div className="min-w-0">
                    <p className="font-extrabold truncate">{sl.user} <span className="font-mono font-semibold text-[#155EEF]">({sl.ip})</span></p>
                    <p className={`text-[11px] truncate ${textMuted}`}>{sl.location}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${sl.status.includes('Blocked') ? 'bg-red-100 text-[#DC2626]' : sl.status.includes('Failed') ? 'bg-amber-100 text-amber-700' : 'bg-[#16A34A]/15 text-[#16A34A]'}`}>
                      {sl.status}
                    </span>
                    <p className={`text-[10px] mt-0.5 ${textMuted}`}>{sl.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-extrabold mb-2.5">Live Online Activity Audit Log</h3>
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div key={log.id} className={`rounded-2xl p-3.5 border flex items-start justify-between gap-3 ${bgCard}`}>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold">{log.action}</p>
                    <p className={`text-[11px] truncate ${textMuted}`}>{log.detail}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[9.5px] font-bold">{log.actor}</span>
                    <p className={`text-[10px] mt-0.5 ${textMuted}`}>{log.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // --- SUB-SCREEN: TIMETABLE ---
    if (subScreen === 'timetable') {
      return (
        <div className="space-y-3">
          <p className={`text-xs font-bold uppercase tracking-wide ${textMuted}`}>Weekly Batch Schedule</p>
          {TIMETABLE_DATA.map((item) => (
            <div key={item.id} className={`rounded-2xl p-4 border flex items-start justify-between gap-3 ${bgCard}`}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#155EEF]/10 text-[#155EEF] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">{item.subject}</p>
                  <p className={`text-xs mt-0.5 ${textMuted}`}>{item.day} • {item.time}</p>
                  <p className="text-xs font-semibold text-[#155EEF] mt-1">{item.room} • {item.faculty}</p>
                </div>
              </div>
              {item.live && (
                <span className="px-2.5 py-1 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-[11px] font-bold flex-shrink-0">
                  Active
                </span>
              )}
            </div>
          ))}
        </div>
      );
    }

    // --- SUB-SCREEN: STUDY NOTES ---
    if (subScreen === 'notes') {
      return (
        <div className="space-y-3">
          <p className={`text-xs font-bold uppercase tracking-wide ${textMuted}`}>Downloadable Study Materials</p>
          {STUDY_NOTES.map((n) => (
            <div key={n.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${bgCard}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#155EEF] dark:bg-blue-950/60 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{n.title}</p>
                  <p className={`text-xs truncate ${textMuted}`}>{n.course} • {n.size}</p>
                </div>
              </div>
              <button
                onClick={() => showToast(`Downloading ${n.title}...`)}
                className="p-2.5 rounded-xl bg-[#155EEF]/10 text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition flex-shrink-0"
                aria-label="Download note"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      );
    }

    // --- SUB-SCREEN: ONLINE CLASSES ---
    if (subScreen === 'online_classes') {
      return (
        <div className="space-y-3.5">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-[#155EEF] to-[#1E40AF] text-white shadow-lg">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-300" /> Live Session • 11:00 AM
            </span>
            <h3 className="text-lg font-extrabold mt-2">Claude AI & Adobe Photoshop AI</h3>
            <p className="text-xs text-blue-100 mt-1">Instructor: Harpreet Kaur • Practical Project Walkthrough</p>
            <button
              onClick={() => showToast('Joining GCI Live Classroom...')}
              className="mt-4 px-5 py-2.5 rounded-full bg-white text-[#155EEF] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
            >
              <PlayCircle className="w-4 h-4" /> Join Live Class
            </button>
          </div>
          {courses.filter((c) => c.enrolled).map((c) => (
            <div key={c.id} className={`rounded-2xl p-4 border ${bgCard}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold">{c.title}</span>
                <span className="text-xs font-extrabold text-[#155EEF]">{c.progress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#155EEF] to-[#3B82F6]" style={{ width: `${c.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      );
    }

    // --- TAB 1: HOME (PRINCIPAL ADMIN CONTROL CENTER & STUDENT DASHBOARD) ---
    if (activeTab === 'home') {
      const enrolledList = courses.filter((c) => c.enrolled);

      const tiles = isStudent
        ? [
            { id: 'my-courses', title: lang === 'en' ? 'My Courses' : 'ਮੇਰੇ ਕੋਰਸ', sub: `${enrolledList.length} Active`, icon: BookOpen, grad: 'from-[#155EEF] to-blue-500', badge: 'Active', badgeCls: 'bg-blue-50 text-[#155EEF]', action: () => setActiveTab('courses') },
            { id: 'attendance', title: lang === 'en' ? 'Attendance' : 'ਹਾਜ਼ਰੀ', sub: 'On Track', icon: CalendarCheck, grad: 'from-emerald-500 to-green-600', ring: currentStudentRecord.attendance, action: () => setSubScreen('attendance') },
            { id: 'fees', title: lang === 'en' ? 'Fees & Slips' : 'ਫੀਸ ਸਲਿੱਪ', sub: 'Online Slip', icon: Wallet, grad: 'from-sky-500 to-[#155EEF]', badge: currentStudentRecord.status, badgeCls: 'bg-emerald-50 text-[#16A34A]', action: () => setSubScreen('fees') },
            { id: 'certificates', title: lang === 'en' ? 'Certificates' : 'ਸਰਟੀਫਿਕੇਟ', sub: `${studentCertificates.length} PDF Ready`, icon: Award, grad: 'from-amber-400 to-orange-500', badge: 'PDF', badgeCls: 'bg-amber-50 text-amber-600', action: () => setSubScreen('certificates') },
          ]
        : [
            { id: 'students', title: lang === 'en' ? 'Online Records' : 'ਆਨਲਾਈਨ ਰਿਕਾਰਡ', sub: `${students.length} Students`, icon: Users, grad: 'from-[#155EEF] to-blue-500', badge: 'Cloud', badgeCls: 'bg-blue-50 text-[#155EEF]', action: () => setSubScreen('students') },
            { id: 'fees', title: lang === 'en' ? 'Fees & Slips' : 'ਫੀਸ / ਕੈਸ਼ ਸਲਿੱਪ', sub: `₹${feeStats.total.toLocaleString('en-IN')}`, icon: Wallet, grad: 'from-emerald-500 to-green-600', badge: 'Online/Cash', badgeCls: 'bg-emerald-50 text-[#16A34A]', action: () => setSubScreen('fees') },
            { id: 'certificates', title: lang === 'en' ? 'Cert Upload' : 'ਸਰਟੀਫਿਕੇਟ ਅੱਪਲੋਡ', sub: `${certificates.length} PDF Issued`, icon: Upload, grad: 'from-amber-400 to-orange-500', badge: 'PDF', badgeCls: 'bg-amber-50 text-amber-600', action: () => setSubScreen('certificates') },
            { id: 'attendance', title: lang === 'en' ? 'Attendance' : 'ਹਾਜ਼ਰੀ', sub: 'Mark Online', icon: CalendarCheck, grad: 'from-violet-500 to-indigo-600', ring: 92, action: () => setSubScreen('attendance') },
          ];

      const quickActions = isStudent
        ? [
            { title: lang === 'en' ? 'View Timetable' : 'ਟਾਈਮ-ਟੇਬਲ', sub: '11:00 AM • AI Studio', cta: 'Schedule', icon: Calendar, grad: 'from-[#155EEF] to-blue-600', action: () => setSubScreen('timetable') },
            { title: lang === 'en' ? 'Download Notes' : 'ਸਟੱਡੀ ਨੋਟਸ', sub: '4 Verified PDFs', cta: 'Download', icon: FileText, grad: 'from-teal-500 to-emerald-600', action: () => setSubScreen('notes') },
            { title: lang === 'en' ? 'Exam Results' : 'ਨਤੀਜੇ', sub: 'Grade A+ (92.4%)', cta: 'View', icon: Trophy, grad: 'from-amber-500 to-orange-500', action: () => setSubScreen('results') },
            { title: lang === 'en' ? 'Online Classes' : 'ਆਨਲਾਈਨ ਕਲਾਸਾਂ', sub: 'Live Workshop Ready', cta: 'Join Live', icon: PlayCircle, grad: 'from-violet-500 to-indigo-600', action: () => setSubScreen('online_classes') },
          ]
        : [
            { title: lang === 'en' ? 'Collect Fee Slip' : 'ਫੀਸ ਸਲਿੱਪ ਕੱਟੋ', sub: 'Online UPI / Offline Cash', cta: 'Issue Slip', icon: Receipt, grad: 'from-emerald-500 to-green-600', action: () => setFeeRecordModal(true) },
            { title: lang === 'en' ? 'Staff & Faculty' : 'ਸਟਾਫ਼ ਮੈਨੇਜ', sub: `${staffList.length} Active Teachers`, cta: 'Manage', icon: UserCheck, grad: 'from-[#155EEF] to-blue-600', action: () => setSubScreen('staff') },
            { title: lang === 'en' ? 'Broadcast Notice' : 'ਨੋਟਿਸ ਭੇਜੋ', sub: 'Alert All Students', cta: 'Send Now', icon: Megaphone, grad: 'from-rose-500 to-pink-600', action: () => setNoticeModal(true) },
            { title: lang === 'en' ? 'Principal Controls' : 'ਮਾਸਟਰ ਕੰਟਰੋਲ', sub: 'Locks, Audit & CSV', cta: 'Control', icon: Settings, grad: 'from-slate-700 to-slate-900', action: () => setSubScreen('controls') },
          ];

      return (
        <div className="space-y-6">
          {/* Centered First-Letter Name Logo + Student/Principal Name (Exact Screen 3 Composition) */}
          <div className="flex flex-col items-center text-center pt-1">
            <StudentAvatar name={activeRole.name} size="lg" />
            <h2 className={`mt-3 text-xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-[#111827]'}`}>
              {activeRole.name}
            </h2>
            <p className={`text-xs font-medium mt-0.5 ${textMuted}`}>
              {isStudent ? `Student ID: ${activeRole.code}` : `${activeRole.batch} • Online Synced`}
            </p>
          </div>

          {/* Exact 2x2 Crisp White Feature Button Cards (Screen 3 Style) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {tiles.map((t) => {
              const IconComp = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={t.action}
                  className={`rounded-2xl p-4 border border-b-[2.5px] border-b-[#DCE6F7] dark:border-b-slate-700 hover:border-[#155EEF]/50 hover:-translate-y-0.5 active:scale-[0.98] transition-all flex flex-col items-center text-center group ${bgCard}`}
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${t.grad} text-white flex items-center justify-center mb-2.5 shadow-sm group-hover:scale-105 transition-transform`}>
                    <IconComp className="w-6 h-6" />
                  </div>
                  <p className="text-[14px] font-extrabold leading-snug">{t.title}</p>
                  <p className={`text-[11px] font-medium mt-0.5 ${textMuted}`}>{t.sub}</p>
                </button>
              );
            })}
          </div>

          {/* Exact Quick Actions White Horizontal Button Cards (Screen 3 Style) */}
          <div>
            <h3 className={`text-base font-extrabold mb-3 ${darkMode ? 'text-white' : 'text-[#111827]'}`}>
              {lang === 'en' ? 'Quick Actions' : 'ਤੁਰੰਤ ਕਾਰਵਾਈਆਂ'}
            </h3>
            <div className="space-y-2.5">
              {quickActions.map((qa) => {
                const QIcon = qa.icon;
                return (
                  <button
                    key={qa.title}
                    onClick={qa.action}
                    className={`w-full rounded-2xl px-4 py-3.5 border hover:border-[#155EEF]/45 active:scale-[0.99] transition flex items-center justify-between group ${bgCard}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${darkMode ? 'bg-blue-950/60 text-blue-400' : 'bg-[#EEF4FF] text-[#155EEF]'}`}>
                        <QIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-bold truncate">{qa.title}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#155EEF] flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

        // --- TAB 2: COURSES (Student sees ONLY their enrolled courses; Principal sees full catalog) ---
    if (activeTab === 'courses') {
      if (isStudent) {
        const myCourses = courses.filter((c) => c.enrolled);
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold">{lang === 'en' ? 'My Enrolled Courses' : 'ਮੇਰੇ ਕੋਰਸ'}</h2>
                <p className={`text-xs ${textMuted}`}>{myCourses.length} Active Courses • {activeRole.batch}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {myCourses.map((course) => (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  className={`w-full text-left rounded-3xl p-4 border border-b-[3px] border-b-[#155EEF]/20 hover:border-[#155EEF]/50 transition-all group ${bgCard}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${course.color} text-white flex items-center justify-center flex-shrink-0 shadow-sm`}>
                        <CourseIcon type={course.icon} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-extrabold truncate">{course.title}</p>
                        <p className={`text-xs truncate mt-0.5 ${textMuted}`}>{course.duration} • {course.feeLabel}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#155EEF] flex-shrink-0" />
                  </div>
                  <div className="mt-3.5">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                      <span className={textMuted}>Course Progress</span>
                      <span className="text-[#155EEF]">{course.progress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#155EEF] to-[#3B82F6]" style={{ width: `${course.progress}%` }} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      }

      const featuredAi = courses.find((c) => c.id === 'ai-2027');
      return (
        <div className="space-y-4">
          {featuredAi && !courseSearch && courseCategory === 'All' && (
            <div
              onClick={() => setSelectedCourse(featuredAi)}
              className="relative overflow-hidden rounded-3xl p-4 bg-gradient-to-r from-[#155EEF] via-[#2563EB] to-[#4F46E5] text-white shadow-lg cursor-pointer group"
            >
              <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase tracking-wide">
                    <Sparkles className="w-3 h-3 text-amber-300" /> New Technology 2027
                  </span>
                  <h3 className="text-base font-extrabold mt-1.5 leading-snug">AI + Adobe + Claude AI Power</h3>
                  <p className="text-xs text-blue-100 mt-0.5">1 Month Special Training • Only ₹499 / month</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white text-[#155EEF] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder={lang === 'en' ? 'Search courses...' : 'ਕੋਰਸ ਖੋਜੋ...'}
              className={`w-full pl-11 pr-4 py-3 rounded-full border text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 focus:border-[#155EEF] ${inputCls}`}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCourseCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  courseCategory === cat
                    ? 'bg-[#155EEF] text-white shadow-sm shadow-[#155EEF]/25'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white border border-slate-200/80 text-slate-700 hover:border-[#155EEF]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredCourses.map((course) => (
              <button
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                className={`w-full text-left rounded-2xl p-3.5 border border-b-[3px] border-b-[#155EEF]/15 hover:border-[#155EEF]/45 hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3 group ${bgCard}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${course.color} text-white flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <CourseIcon type={course.icon} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[14px] font-extrabold truncate">{course.title}</p>
                      {course.enrolled && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#16A34A]/15 text-[#16A34A] text-[10px] font-extrabold flex-shrink-0">
                          Enrolled
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${textMuted}`}>{course.subtitle}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] font-extrabold text-[#155EEF]">{course.feeLabel}</span>
                      <span className={`text-[11px] ${textMuted}`}>• {course.duration}</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-500">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {course.rating}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#155EEF] flex-shrink-0 transition" />
              </button>
            ))}
          </div>
        </div>
      );
    }

    // --- TAB 3: NOTIFICATIONS ---
    if (activeTab === 'notifications') {
      return (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <p className={`text-xs font-bold uppercase ${textMuted}`}>Institute Alerts & Notices</p>
            <div className="flex items-center gap-2">
              {!isStudent && (
                <button
                  onClick={() => setNoticeModal(true)}
                  className="px-3 py-1 rounded-full bg-[#155EEF] text-white text-xs font-bold"
                >
                  + Post Notice
                </button>
              )}
              {unreadCount > 0 && (
                <button
                  onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                  className="text-xs font-bold text-[#155EEF] hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
              className={`rounded-2xl p-4 border cursor-pointer transition ${bgCard} ${n.unread ? 'ring-1 ring-[#155EEF]/35' : ''}`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[10px] font-extrabold">
                  {n.tag}
                </span>
                <span className={`text-[11px] ${textMuted}`}>{n.time}</span>
              </div>
              <p className="text-sm font-extrabold flex items-center gap-2">
                {n.unread && <span className="w-2 h-2 rounded-full bg-[#155EEF] flex-shrink-0" />}
                <span>{n.title}</span>
              </p>
              <p className={`text-xs mt-1 leading-relaxed ${textMuted}`}>{n.body}</p>
            </div>
          ))}
        </div>
      );
    }

    // --- TAB 4: PROFILE & SETTINGS ---
    return (
      <div className="space-y-5">
        <div className={`rounded-3xl p-5 border flex items-center gap-4 ${bgCard}`}>
          <StudentAvatar name={activeRole.name} size="lg" />
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold truncate">{activeRole.name}</h3>
            <p className={`text-xs ${textMuted}`}>{activeRole.label} • {activeRole.code}</p>
            <p className="text-xs font-bold text-[#155EEF] mt-1 truncate">{activeRole.email}</p>
          </div>
        </div>

        {!isStudent && (
        <div className={`rounded-3xl p-4 border ${bgCard}`}>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#155EEF] mb-2.5">Switch Staff Role</p>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => handleRoleSelect(r.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  activeRoleId === r.id
                    ? 'bg-[#155EEF] text-white shadow-sm'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-[#EEF4FF] text-slate-700 hover:bg-[#DCE7FE]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        )}

        <div className={`rounded-3xl border divide-y overflow-hidden ${darkMode ? 'bg-[#111827] border-slate-800 divide-slate-800' : 'bg-white border-slate-200/70 divide-slate-100 shadow-xs'}`}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-bold"
          >
            <span className="flex items-center gap-3">
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#155EEF]" />}
              Appearance Mode
            </span>
            <span className={`text-xs font-bold ${textMuted}`}>{darkMode ? 'Dark' : 'Light'}</span>
          </button>
          <button
            onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-bold"
          >
            <span className="flex items-center gap-3">
              <Globe className="w-4 h-4 text-[#155EEF]" />
              App Language
            </span>
            <span className={`text-xs font-bold ${textMuted}`}>{lang === 'en' ? 'English' : 'ਪੰਜਾਬੀ'}</span>
          </button>
        </div>

        <div className={`rounded-3xl p-4 border space-y-2 ${bgCard}`}>
          <div className="flex items-center gap-2.5">
            <img src={GCI_LOGO} alt="GCI" className="w-8 h-8 rounded-full bg-white p-0.5 shadow-xs" />
            <div>
              <p className="text-sm font-extrabold">{INSTITUTE_INFO.name}</p>
              <p className={`text-[11px] ${textMuted}`}>{INSTITUTE_INFO.certification}</p>
            </div>
          </div>
          <p className={`text-xs flex items-start gap-2 pt-1 ${textMuted}`}>
            <MapPin className="w-3.5 h-3.5 text-[#155EEF] flex-shrink-0 mt-0.5" />
            <span>{lang === 'en' ? INSTITUTE_INFO.address : INSTITUTE_INFO.addressPa}</span>
          </p>
          <p className={`text-xs flex items-center gap-2 ${textMuted}`}>
            <Phone className="w-3.5 h-3.5 text-[#155EEF] flex-shrink-0" />
            <span>{INSTITUTE_INFO.phones.join(' • ')}</span>
          </p>
          <p className={`text-xs flex items-center gap-2 ${textMuted}`}>
            <Mail className="w-3.5 h-3.5 text-[#155EEF] flex-shrink-0" />
            <span>{INSTITUTE_INFO.email}</span>
          </p>
        </div>

        <button
          onClick={() => {
            logoutMutation.mutate(); setAuthStage('login');
            setSubScreen(null);
          }}
          className="w-full py-3.5 rounded-full border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/50 text-[#DC2626] font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100 transition"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    );
  };

  const isPhoneFrame = desktopFrame === 'phone';

  return (
    <div className={`min-h-screen w-full overflow-x-hidden ${isPhoneFrame ? (darkMode ? 'bg-[#070B14]' : 'bg-gradient-to-br from-[#E2ECFB] via-[#EDF3FC] to-[#DCE8FA]') : bgPage} flex flex-col`}>
      {/* Desktop Top Utility Bar */}
      <div className={`hidden md:flex items-center justify-between px-6 py-2.5 border-b ${darkMode ? 'bg-[#0F172A] border-slate-800' : 'bg-white border-slate-200/80'}`}>
        <div className="flex items-center gap-2.5">
          <img src={GCI_LOGO} alt="GCI" className="w-7 h-7 rounded-full object-contain bg-white p-0.5 border border-slate-200" />
          <span className="text-sm font-extrabold tracking-tight">Global Computer Institute</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[11px] font-bold">
            {activeRole.label}
          </span>
        </div>

        <div className="flex items-center gap-2">


          <div className={`inline-flex p-0.5 rounded-full border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <button
              onClick={() => setDesktopFrame('full')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition ${!isPhoneFrame ? 'bg-[#111827] text-white dark:bg-[#155EEF]' : textMuted}`}
            >
              <Monitor className="w-3.5 h-3.5" /> Full
            </button>
            <button
              onClick={() => setDesktopFrame('phone')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition ${isPhoneFrame ? 'bg-[#111827] text-white dark:bg-[#155EEF]' : textMuted}`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>

          <button
            onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
          >
            {lang === 'en' ? 'ਪੰਜਾਬੀ' : 'EN'}
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-1.5 rounded-full border ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-white border-slate-200 text-slate-600'}`}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => { logoutMutation.mutate(); setAuthStage('login'); setSubScreen(null); }}
            className="px-3 py-1.5 rounded-full text-xs font-bold text-[#DC2626] hover:bg-red-50 transition"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className={`flex-1 w-full flex ${isPhoneFrame ? 'items-center justify-center md:py-6' : ''}`}>
        {/* Clean Desktop Sidebar */}
        {!isPhoneFrame && (
          <aside className={`hidden md:flex flex-col w-60 flex-shrink-0 border-r p-4 justify-between ${darkMode ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/80'}`}>
            <div className="space-y-1.5">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const active = activeTab === item.id && !subScreen;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSubScreen(null);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-2xl text-sm font-bold flex items-center justify-between transition ${
                      active
                        ? 'bg-[#155EEF] text-white shadow-md shadow-[#155EEF]/20'
                        : darkMode
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-[#F3F7FD]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <IconComp className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-white text-[#155EEF]' : 'bg-[#155EEF] text-white'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-1">
                <p className={`px-3 text-[11px] font-bold uppercase tracking-wider mb-2 ${textMuted}`}>
                  {isStudent ? 'Student Modules' : 'Principal Modules'}
                </p>
                {(isStudent
                  ? [
                      { id: 'fees', label: 'Fees & Online Slips', icon: Wallet },
                      { id: 'certificates', label: 'PDF Certificates', icon: Award },
                      { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
                      { id: 'results', label: 'Exam Results', icon: Trophy },
                      { id: 'timetable', label: 'Timetable', icon: Calendar },
                      { id: 'notes', label: 'Study Notes', icon: FileText },
                    ]
                  : [
                      { id: 'students', label: 'Online Records', icon: Users },
                      { id: 'fees', label: 'Fees & Cash Slips', icon: Wallet },
                      { id: 'certificates', label: 'Certificate Upload', icon: Upload },
                      { id: 'attendance', label: 'Online Attendance', icon: CalendarCheck },
                      { id: 'staff', label: 'Staff & Faculty', icon: UserCheck },
                      { id: 'batches', label: 'Batches & Labs', icon: Building2 },
                      { id: 'controls', label: 'Master Controls', icon: Settings },
                    ]
                ).map((m) => {
                  const MIcon = m.icon;
                  const active = subScreen === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSubScreen(m.id)}
                      className={`w-full px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-3 transition ${
                        active
                          ? 'bg-[#EEF4FF] text-[#155EEF] dark:bg-blue-950/60 dark:text-blue-400'
                          : darkMode
                          ? 'text-slate-400 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <MIcon className="w-4 h-4" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`rounded-2xl p-3.5 border text-xs ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#F5F9FF] border-[#DBEAFE]'}`}>
              <p className="font-extrabold text-[#155EEF]">GCI Cloud Online</p>
              <p className={`mt-0.5 ${textMuted}`}>Jalalabad (West), Punjab</p>
              <p className="font-extrabold mt-1">98770-92062</p>
            </div>
          </aside>
        )}

        {/* Active App Viewport */}
        <div
          className={`flex-1 flex flex-col min-w-0 ${
            isPhoneFrame
              ? `w-full md:max-w-[410px] md:h-[760px] md:rounded-[38px] md:shadow-[0_24px_60px_-15px_rgba(21,94,239,0.25)] md:border-4 overflow-hidden ${darkMode ? 'bg-[#090E1A] border-slate-800' : 'bg-[#F8FAFC] border-white'}`
              : ''
          }`}
        >
          {/* Exact Mockup Solid Vibrant Royal Blue App Bar */}
          <header className="relative bg-[#155EEF] text-white px-4 py-4 flex items-center justify-between shadow-xs flex-shrink-0">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
            <div className="relative flex items-center gap-2.5 min-w-0">
              {subScreen && (
                <button
                  onClick={() => setSubScreen(null)}
                  className="p-1.5 -ml-1 rounded-full hover:bg-white/15 transition"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div className="min-w-0">

                <h1 className="text-lg font-extrabold tracking-tight truncate">{getHeaderTitle()}</h1>
              </div>
            </div>

            <div className="relative flex items-center gap-1.5">
              <button
                onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
                className="md:hidden px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold"
              >
                {lang === 'en' ? 'ਪੰ' : 'EN'}
              </button>
              <button
                onClick={() => {
                  setActiveTab('notifications');
                  setSubScreen(null);
                }}
                className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-300 ring-2 ring-[#155EEF]" />
                )}
              </button>
            </div>
          </header>

          {/* Scrollable Body */}
          <main className={`flex-1 overflow-y-auto px-4 ${isHomeDashboard ? 'pt-4' : 'pt-5'} pb-24 ${!isPhoneFrame ? 'md:px-8 md:pb-8 max-w-5xl w-full mx-auto' : ''}`}>
            {renderContent()}
          </main>

          {/* Glassmorphic Bottom Navigation Bar */}
          <nav
            className={`${isPhoneFrame ? 'flex' : 'flex md:hidden'} ${
              isPhoneFrame ? 'relative' : 'fixed bottom-0 inset-x-0 z-30'
            } items-center justify-around py-2 px-2 border-t backdrop-blur-md ${
              darkMode ? 'bg-[#111827]/95 border-slate-800' : 'bg-white/95 border-slate-200/80 shadow-[0_-6px_20px_-8px_rgba(15,23,42,0.08)]'
            }`}
          >
            {navItems.map((item) => {
              const IconComp = item.icon;
              const active = activeTab === item.id && !subScreen;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSubScreen(null);
                  }}
                  className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition relative ${
                    active ? 'text-[#155EEF]' : textMuted
                  }`}
                >
                  <div className={`px-3.5 py-1 rounded-full transition-all ${active ? 'bg-[#155EEF]/12' : ''}`}>
                    <IconComp className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                  </div>
                  <span className={`text-[10px] mt-0.5 ${active ? 'font-extrabold' : 'font-semibold'}`}>{item.label}</span>
                  {item.badge > 0 && (
                    <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-[#155EEF]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* COURSE DETAIL MODAL */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border max-h-[88vh] overflow-y-auto ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedCourse.color} text-white flex items-center justify-center shadow-sm`}>
                  <CourseIcon type={selectedCourse.icon} className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{selectedCourse.title}</h3>
                  <p className={`text-xs ${textMuted}`}>{selectedCourse.duration} • {selectedCourse.feeLabel}</p>
                </div>
              </div>
              <button onClick={() => setSelectedCourse(null)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs mt-3 ${textMuted}`}>{selectedCourse.subtitle}</p>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#155EEF]">Course Curriculum</p>
              {selectedCourse.topics.map((t) => (
                <div key={t} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] flex-shrink-0 mt-0.5" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex gap-2.5">
              <button
                onClick={() => handleEnrollCourse(selectedCourse.id)}
                disabled={selectedCourse.enrolled}
                className={`flex-1 py-3.5 rounded-full text-sm font-bold transition ${
                  selectedCourse.enrolled ? 'bg-[#16A34A] text-white' : 'bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white shadow-lg shadow-[#155EEF]/25'
                }`}
              >
                {selectedCourse.enrolled ? 'Enrolled ✓' : `Enroll Now (${selectedCourse.feeLabel})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL ONLINE FEE / CASH SLIP MODAL */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <img src={GCI_LOGO} alt="GCI" className="w-8 h-8 rounded-full bg-white p-0.5" />
                <div>
                  <p className="text-xs font-extrabold">{INSTITUTE_INFO.name}</p>
                  <p className={`text-[10px] ${textMuted}`}>Official Online {receiptModal.channel} Slip</p>
                </div>
              </div>
              <button onClick={() => setReceiptModal(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${receiptModal.channel === 'Online' ? 'bg-blue-50 text-[#155EEF]' : 'bg-emerald-50 text-[#16A34A]'}`}>
                {receiptModal.channel.toUpperCase()} • {receiptModal.mode}
              </span>
              <span className="text-[10px] font-bold text-[#16A34A] inline-flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5" /> Verified Online
              </span>
            </div>

            <div className="py-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className={textMuted}>Slip No.</span><span className="font-bold">{receiptModal.id}</span></div>
              <div className="flex justify-between"><span className={textMuted}>Student</span><span className="font-bold">{receiptModal.studentName} ({receiptModal.studentId})</span></div>
              <div className="flex justify-between"><span className={textMuted}>Date</span><span className="font-bold">{receiptModal.date}</span></div>
              <div className="flex justify-between"><span className={textMuted}>Reference</span><span className="font-bold">{receiptModal.ref}</span></div>
              <div className="flex justify-between"><span className={textMuted}>Particulars</span><span className="font-bold text-right max-w-[180px]">{receiptModal.note}</span></div>
              <div className="pt-2.5 mt-2 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <span className="font-bold">Amount Paid</span>
                <span className="text-xl font-extrabold text-[#16A34A]">₹ {receiptModal.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p className={`text-[10px] text-center mb-3 ${textMuted}`}>
              {INSTITUTE_INFO.address} • {INSTITUTE_INFO.phones[0]}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.print();
                  showToast('Online Slip ready for Print / Save as PDF.');
                }}
                className="flex-1 py-2.5 rounded-full bg-[#155EEF] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
              <button
                onClick={() => setReceiptModal(null)}
                className={`px-4 py-2.5 rounded-full text-xs font-bold border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL CERTIFICATE PDF PREVIEW MODAL */}
      {certPreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl p-5 bg-white text-[#111827] shadow-2xl border-4 border-[#155EEF]/25 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-[#155EEF]/10 text-[#155EEF] text-[10px] font-extrabold">
                ISO 9001:2015 • GOVT. RECOGNIZED
              </span>
              <button onClick={() => setCertPreviewModal(null)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl border-2 border-dashed border-[#155EEF]/40 p-5 text-center bg-gradient-to-b from-[#F5F9FF] to-white space-y-2">
              <img src={GCI_LOGO} alt="GCI" className="w-14 h-14 mx-auto rounded-full bg-white p-1 shadow-sm" />
              <h3 className="text-base font-extrabold text-[#155EEF] tracking-tight">{INSTITUTE_INFO.name}</h3>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Certificate of Achievement</p>
              <p className="text-xs text-slate-600 pt-1">This is to certify that</p>
              <p className="text-xl font-extrabold text-[#111827]">{certPreviewModal.studentName}</p>
              <p className="text-xs text-slate-600">has successfully completed the course</p>
              <p className="text-sm font-extrabold text-[#155EEF]">{certPreviewModal.course}</p>
              <p className="text-xs font-bold text-[#16A34A]">Grade: {certPreviewModal.grade}</p>
              <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                <span>Cert No: <strong className="text-slate-800">{certPreviewModal.id}</strong></span>
                <span>Date: <strong className="text-slate-800">{certPreviewModal.issueDate}</strong></span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 pt-1">Signed: {certPreviewModal.issuedBy}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.print();
                  showToast('Certificate ready to Save as PDF!');
                }}
                className="flex-1 py-3 rounded-full bg-[#155EEF] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-md"
              >
                <Download className="w-4 h-4" /> Download / Print PDF
              </button>
              <button
                onClick={() => setCertPreviewModal(null)}
                className="px-4 py-3 rounded-full border border-slate-200 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECORD FEE MODAL (ONLINE UPI + OFFLINE CASH) */}
      {feeRecordModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form onSubmit={handleRecordFee} className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border space-y-3.5 ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Collect Fee & Issue Online Slip</h3>
              <button type="button" onClick={() => setFeeRecordModal(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Online vs Offline Cash Switch */}
            <div className={`grid grid-cols-2 p-1 rounded-full border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
              {['Online', 'Offline Cash'].map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setNewFeeForm({ ...newFeeForm, channel: ch, mode: ch === 'Online' ? 'UPI / GPay' : 'Cash Counter' })}
                  className={`py-2 rounded-full text-xs font-extrabold transition ${newFeeForm.channel === ch ? 'bg-[#155EEF] text-white shadow-xs' : textMuted}`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <select
              value={newFeeForm.studentId}
              onChange={(e) => setNewFeeForm({ ...newFeeForm, studentId: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
              ))}
            </select>
            <input
              type="number"
              required
              min="1"
              placeholder="Amount (₹)"
              value={newFeeForm.amount}
              onChange={(e) => setNewFeeForm({ ...newFeeForm, amount: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            {newFeeForm.channel === 'Online' && (
              <select
                value={newFeeForm.mode}
                onChange={(e) => setNewFeeForm({ ...newFeeForm, mode: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="UPI / GPay">UPI / GPay / PhonePe</option>
                <option value="Bank Transfer">Net Banking / NEFT</option>
                <option value="Debit / Credit Card">Debit / Credit Card</option>
              </select>
            )}
            <input
              type="text"
              placeholder="Note / Particulars (e.g. ADCA Installment)"
              value={newFeeForm.note}
              onChange={(e) => setNewFeeForm({ ...newFeeForm, note: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <button type="submit" className="w-full py-3 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white text-sm font-bold shadow-md shadow-[#155EEF]/25">
              Save & Generate Online Slip
            </button>
          </form>
        </div>
      )}

      {/* NEW ADMISSION MODAL */}
      {admissionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form onSubmit={handleAddStudent} className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border space-y-3.5 ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Online Student Admission</h3>
              <button type="button" onClick={() => setAdmissionModal(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Student Full Name"
              value={newStudentForm.name}
              onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <input
              type="tel"
              placeholder="Mobile Number"
              value={newStudentForm.phone}
              onChange={(e) => setNewStudentForm({ ...newStudentForm, phone: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <select
              value={newStudentForm.course}
              onChange={(e) => setNewStudentForm({ ...newStudentForm, course: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
            </select>
            <button type="submit" className="w-full py-3 rounded-full bg-[#155EEF] text-white text-sm font-bold shadow-md shadow-[#155EEF]/25">
              Save to Online Records
            </button>
          </form>
        </div>
      )}

      {/* POST BROADCAST NOTICE MODAL */}
      {noticeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form onSubmit={handlePostNotice} className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border space-y-3.5 ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Post Principal Notice</h3>
              <button type="button" onClick={() => setNoticeModal(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Notice Title"
              value={newNoticeForm.title}
              onChange={(e) => setNewNoticeForm({ ...newNoticeForm, title: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <textarea
              rows={3}
              placeholder="Message for all students & staff..."
              value={newNoticeForm.body}
              onChange={(e) => setNewNoticeForm({ ...newNoticeForm, body: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <button type="submit" className="w-full py-3 rounded-full bg-[#155EEF] text-white text-sm font-bold shadow-md">
              Publish Live Notice
            </button>
          </form>
        </div>
      )}

      {/* ADD STAFF MODAL */}
      {staffModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form onSubmit={handleAddStaff} className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border space-y-3.5 ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Add Faculty / Staff</h3>
              <button type="button" onClick={() => setStaffModal(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Teacher Full Name"
              value={newStaffForm.name}
              onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <input
              type="text"
              placeholder="Role (e.g. AI & Web Instructor)"
              value={newStaffForm.role}
              onChange={(e) => setNewStaffForm({ ...newStaffForm, role: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={newStaffForm.phone}
              onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
            />
            <button type="submit" className="w-full py-3 rounded-full bg-[#155EEF] text-white text-sm font-bold shadow-md">
              Add Staff Online
            </button>
          </form>
        </div>
      )}

      {/* SERVICE BOOKING MODAL */}
      {serviceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl border space-y-4 ${darkMode ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-100 text-[#111827]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${serviceModal.grad} text-white flex items-center justify-center shadow-sm`}>
                  <CourseIcon type={serviceModal.icon} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{serviceModal.title}</h3>
                  <p className={`text-xs ${textMuted}`}>{serviceModal.sub}</p>
                </div>
              </div>
              <button onClick={() => setServiceModal(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs leading-relaxed ${textMuted}`}>
              Available at Global Computer Institute Desk, Near Bus Stand, Manne Wala Road, Jalalabad (West). Book a priority token now.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const token = `GCI-${Math.floor(100 + Math.random() * 900)}`;
                  addAuditLog('Campus Service Booked', `${serviceModal.title} (${token})`);
                  setServiceModal(null);
                  showToast(`${serviceModal.title} booked! Desk Token: ${token}`);
                }}
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#155EEF] to-[#2563EB] text-white text-xs font-extrabold shadow-md shadow-[#155EEF]/25"
              >
                Book Priority Token
              </button>
              <button
                onClick={() => setServiceModal(null)}
                className={`px-4 py-3 rounded-full text-xs font-bold border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST FEEDBACK */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#111827] text-white text-xs font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

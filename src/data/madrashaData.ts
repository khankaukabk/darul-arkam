import { LedgerEntry, StudentApplication } from '@/types/madrasha';

export const MADRASHA_INFO = {
  established: 2001,
  yearsOfSuccess: '26+',
  nameEn: 'Darul Arkam Madrasha',
  nameBn: 'দারুল আরকাম মাদ্রাসা',
  bismillah: 'বিসমিল্লাহির রাহমানির রাহিম',
  addressEn: 'Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram',
  addressBn: 'সৈকত ভবন, ১১৩ হাজী নসুমালুম লেইন, পূর্ব মাদার বাড়ী, চট্টগ্রাম।',
  contacts: [
    { roleEn: 'Office', roleBn: 'অফিস', phone: '01816-802292' },
    { roleEn: 'Hifzkhana', roleBn: 'হিফজখানা', phone: '01828-769821' },
    { roleEn: 'Head Teacher', roleBn: 'প্রধান শিক্ষক', phone: '01873-636336' },
    { roleEn: 'Director', roleBn: 'পরিচালক', phone: '01816-109464' },
  ],
};

export const DEPARTMENTS = [
  {
    id: 'pre-primary',
    titleEn: 'Pre-Primary Level (Nursery & KG)',
    titleBn: 'প্রাক প্রাথমিক স্তর: নার্সারি এবং কে জি',
    shiftEn: 'Morning & Day Shifts Available',
    shiftBn: 'প্রাতঃ ও দিবা বিভাগ',
    boardEn: 'Noorani Board Curriculum',
    boardBn: 'নূরানী বোর্ড কারিকুলাম',
    sampleAdmissionFee: 3500, // Illustrative BDT — update to match official schedule
    sampleMonthlyFee: 1200,
  },
  {
    id: 'primary',
    titleEn: 'Primary Level (Class 1 – Class 5)',
    titleBn: 'প্রাথমিক স্তর: ১ম শ্রেণি - ৫ম শ্রেণি',
    shiftEn: 'Dual-Board Structured Academic Progression',
    shiftBn: 'নিজস্ব একাডেমিক ভবনে পাঠদান',
    boardEn: 'Class 1–3: Noorani Board | Class 4–5: Bangladesh Madrasah Education Board',
    boardBn: '১ম-৩য় শ্রেণি নূরানী বোর্ড, ৪র্থ ও ৫ম শ্রেণি বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড',
    sampleAdmissionFee: 4500,
    sampleMonthlyFee: 1500,
  },
  {
    id: 'hifz',
    titleEn: 'Hifzul Quran Department (Hifzkhana)',
    titleBn: 'হিফযুল কুরআন বিভাগ (হেফজখানা)',
    shiftEn: 'Residential & Non-Residential Options',
    shiftBn: 'আবাসিক / অনাবাসিক',
    boardEn: 'Tajweed, Memorization & International Qirat Standards',
    boardBn: 'তাজবীদ ও হিফযুল কুরআন',
    sampleAdmissionFee: 6000,
    sampleMonthlyFee: 4500,
  },
  {
    id: 'najera',
    titleEn: 'Najera Department',
    titleBn: 'নাজেরা বিভাগ',
    shiftEn: 'Full-Time & Preparatory Quranic Fluency',
    shiftBn: 'বিশুদ্ধ কুরআন তিলাওয়াত শিক্ষা',
    boardEn: 'Foundational Makhraj & Fluency Preparation for Hifz',
    boardBn: 'সহীহ মাখরাজ ও তিলাওয়াত',
    sampleAdmissionFee: 4000,
    sampleMonthlyFee: 1800,
  },
];

export const FACILITIES = [
  {
    titleEn: 'Own Academic Building',
    titleBn: 'নিজস্ব একাডেমিক ভবনে পাঠদান',
    descEn: 'Spacious, dedicated classrooms built for focused Islamic and general education.',
  },
  {
    titleEn: '24/7 CCTV Security Monitoring',
    titleBn: 'সি.সি. ক্যামেরা দ্বারা সার্বক্ষণিক নিরাপত্তা পর্যবেক্ষণ',
    descEn: 'Continuous camera surveillance across entrances, corridors, and learning zones.',
  },
  {
    titleEn: 'Uninterrupted Power & Pure Water',
    titleBn: 'সার্বক্ষণিক বিদ্যুৎ ও প্রতিটি ক্লাসে বিশুদ্ধ পানির ব্যবস্থা',
    descEn: '24/7 power backup and multi-stage purified drinking water in every classroom.',
  },
  {
    titleEn: 'Board & An-Nabil Scholarship Exams',
    titleBn: 'মাদ্রাসা শিক্ষা বোর্ড বৃত্তি ও আন-নাবিল বৃত্তি পরীক্ষার ব্যবস্থা',
    descEn: 'Dedicated coaching and registration for Madrasah Education Board & An-Nabil scholarships.',
  },
];

export const INITIAL_APPLICATIONS: StudentApplication[] = [
  {
    id: 'DAM-2026-1041',
    studentName: 'Abdullah Al Mamun',
    dateOfBirth: '2018-04-12',
    department: 'Primary Level (Class 1 – Class 5)',
    classLevel: 'Class 4',
    residentialType: 'Day Shift',
    guardianName: 'Md. Rafiqul Islam',
    phone: '01812-345678',
    address: 'Purba Madarbari, Chattogram',
    status: 'Approved',
    createdAt: '2026-12-15',
  },
  {
    id: 'DAM-2026-1042',
    studentName: 'Huzaifa Bin Tariq',
    dateOfBirth: '2016-09-03',
    department: 'Hifzul Quran Department (Hifzkhana)',
    classLevel: 'Hifz Group A',
    residentialType: 'Residential (Hifz)',
    guardianName: 'Tariqul Alam',
    phone: '01711-987654',
    address: 'Agrabad C/A, Chattogram',
    status: 'Pending',
    createdAt: '2026-12-19',
  },
];

export const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: 'TXN-9001',
    date: '2026-12-05',
    type: 'INCOME',
    category: 'Admission Fee',
    description: 'Admission & Session Fee - Class 4',
    studentOrPayeeId: 'DAM-2026-1041',
    amount: 4500,
    paymentMethod: 'bKash',
  },
  {
    id: 'TXN-9002',
    date: '2026-12-08',
    type: 'INCOME',
    category: 'Hifzkhana Boarding',
    description: 'Monthly Residential Hifz Fee (12 Students Batch)',
    studentOrPayeeId: 'BATCH-HIFZ-A',
    amount: 54000,
    paymentMethod: 'Cash',
  },
  {
    id: 'TXN-9003',
    date: '2026-12-10',
    type: 'INCOME',
    category: 'Donation / Zakat',
    description: 'Lillah Boarding & Orphan Scholarship Contribution',
    studentOrPayeeId: 'DONOR-CTG-04',
    amount: 25000,
    paymentMethod: 'Bank Transfer',
  },
  {
    id: 'TXN-9004',
    date: '2026-12-12',
    type: 'EXPENSE',
    category: 'Teacher Payroll',
    description: 'Monthly Honorarium - Senior Hafez & Noorani Faculty',
    studentOrPayeeId: 'PAYROLL-DEC',
    amount: 42000,
    paymentMethod: 'Bank Transfer',
  },
  {
    id: 'TXN-9005',
    date: '2026-12-16',
    type: 'EXPENSE',
    category: 'Utilities & Water Filter',
    description: 'RO Water Purifier Cartridges & Generator Fuel Backup',
    studentOrPayeeId: 'MAINT-12',
    amount: 6800,
    paymentMethod: 'Cash',
  },
];

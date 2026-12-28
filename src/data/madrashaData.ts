import {
  DepartmentProgram,
  DirectoryContact,
  FeedbackItem,
  LedgerEntry,
  ScheduleBlock,
  StudentApplication,
  StudentProgressRecord,
} from '@/types/madrasha';

export const MADRASHA_INFO = {
  established: 2001,
  yearsOfSuccess: '26+',
  nameEn: 'Darul Arkam Madrasha',
  nameBn: 'দারুল আরকাম মাদ্রাসা',
  bismillah: 'বিসমিল্লাহির রাহমানির রাহিম',
  addressEn: 'Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram',
  addressBn: 'সৈকত ভবন, ১১৩ হাজী নসুমালুম লেইন, পূর্ব মাদার বাড়ী, চট্টগ্রাম।',
  contacts: [
    { roleEn: 'Office Desk', roleBn: 'অফিস', phone: '01816-802292' },
    { roleEn: 'Hifzkhana', roleBn: 'হিফজখানা', phone: '01828-769821' },
    { roleEn: 'Head Teacher', roleBn: 'প্রধান শিক্ষক', phone: '01873-636336' },
    { roleEn: 'Director', roleBn: 'পরিচালক', phone: '01816-109464' },
  ],
};

export const DEPARTMENTS: DepartmentProgram[] = [
  {
    id: 'pre-primary',
    titleEn: 'Pre-Primary (Nursery & KG)',
    titleBn: 'প্রাক প্রাথমিক স্তর: নার্সারি এবং কে জি',
    shiftEn: 'Morning & Day Shifts (প্রাতঃ ও দিবা)',
    boardBadge: 'Noorani Board Foundation',
    boardEn:
      'Early childhood Islamic & foundational academics under the Noorani Board system in small, attentive classroom groups.',
    masteryPillars: [
      'Noorani Qaida & Sahih Makhraj articulation',
      'Daily Masnoon Duas, Kalimahs & practical Salat habits',
      'Bangla & English alphabet phonics, handwriting & early numeracy',
    ],
    sampleAdmissionFee: 3500,
    sampleMonthlyFee: 1200,
  },
  {
    id: 'primary',
    titleEn: 'Primary Level (Class 1 – Class 5)',
    titleBn: 'প্রাথমিক স্তর: ১ম শ্রেণি – ৫ম শ্রেণি',
    shiftEn: 'Own Academic Building',
    boardBadge: 'Noorani + Bangladesh Madrasah Board',
    boardEn:
      'Class 1–3 follows the Noorani Board curriculum; Class 4–5 transitions seamlessly into the Bangladesh Madrasah Education Board syllabus with targeted scholarship preparation.',
    masteryPillars: [
      'Quran Tilawat fluency, Aqeedah, Fiqh & Arabic grammar foundations',
      'Core Bangla, English, Mathematics & General Science mastery',
      'Structured coaching for Madrasah Education Board & An-Nabil Scholarship exams',
    ],
    sampleAdmissionFee: 4500,
    sampleMonthlyFee: 1500,
  },
  {
    id: 'najera',
    titleEn: 'Najera Department (নাজেরা বিভাগ)',
    titleBn: 'নাজেরা বিভাগ',
    shiftEn: 'Full-Time Quranic Fluency',
    boardBadge: 'Tajweed & Hifz Readiness',
    boardEn:
      'Dedicated fluency track ensuring accurate Tajweed, breath control, and confident sight-recitation across all 30 Paras prior to Hifz.',
    masteryPillars: [
      'Complete 30-Para sight recitation with applied Tajweed rules',
      'Daily individual listening checks with senior Qari instructors',
      'Essential Masail, Adab & memorization of selected Surahs',
    ],
    sampleAdmissionFee: 4000,
    sampleMonthlyFee: 1800,
  },
  {
    id: 'hifz',
    titleEn: 'Hifzul Quran (হেফজখানা)',
    titleBn: 'হিফযুল কুরআন বিভাগ (আবাসিক/অনাবাসিক)',
    shiftEn: 'Residential & Non-Residential',
    boardBadge: '30-Para Memorization & Revision',
    boardEn:
      'Structured 3-tier Hifz methodology (Sabaq, Sabqi, and Amukhata/Manzil) with supervised residential care, balanced nutrition, and Tartil standards.',
    masteryPillars: [
      'Daily new lesson (Sabaq) paired with 7-day Sabqi retention checks',
      ' Rotated Amukhata cycles so earlier Paras stay strong and accurate',
      'Qirat modulation, congregation leadership & disciplined Tarbiyah',
    ],
    sampleAdmissionFee: 6000,
    sampleMonthlyFee: 4500,
  },
];

export const DAILY_SCHEDULES: Record<'academic' | 'hifz', ScheduleBlock[]> = {
  academic: [
    {
      time: '07:30 AM',
      activity: 'Morning Assembly, Dua & Moral Tarbiyah',
      focus: 'Attendance check, Masnoon Duas, cleanliness & Adab briefing',
    },
    {
      time: '08:00 AM',
      activity: 'Quran Lab & Noorani / Arabic Block',
      focus: 'Makhraj drills, Qaida/Ampara recitation & Arabic language skills',
    },
    {
      time: '09:30 AM',
      activity: 'Core Mathematics & English Mastery',
      focus: 'Problem solving, grammar, reading comprehension & board exercises',
    },
    {
      time: '11:00 AM',
      activity: 'Supervised Tiffin & Pure Water Break',
      focus: 'Healthy rest inside CCTV-monitored academic building',
    },
    {
      time: '11:30 AM',
      activity: 'Bangla, Science & Scholarship Prep Workshop',
      focus: 'Class 1–5 syllabus work + Madrasah Board & An-Nabil model practice',
    },
    {
      time: '01:10 PM',
      activity: 'Zuhr Salat Practice & Safe Dismissal',
      focus: 'Congregational prayer training & verified guardian pickup',
    },
  ],
  hifz: [
    {
      time: 'Fajr – 07:30 AM',
      activity: 'Fajr Jamaat & Fresh Sabaq (New Lesson)',
      focus: 'One-on-one Sabaq recitation & Tajweed correction with Hafez Ustadh',
    },
    {
      time: '07:30 – 09:00 AM',
      activity: 'Breakfast & Personal Care Break',
      focus: 'Supervised residential dining & rest',
    },
    {
      time: '09:00 – 12:15 PM',
      activity: 'Sabqi (Recent 7-Para Retention Circle)',
      focus: ' Peer-paired revision & teacher verification before Zuhr',
    },
    {
      time: '12:15 – 03:30 PM',
      activity: 'Lunch, Qailulah (Midday Rest) & Zuhr Jamaat',
      focus: 'Essential memory-consolidation rest required for young Huffaz',
    },
    {
      time: 'Asr – Maghrib',
      activity: 'Amukhata (Old Para Cycle) & Masnoon Adab',
      focus: 'Full/half-Para daily rotation ensuring long-term retention',
    },
    {
      time: 'Maghrib – Isha',
      activity: 'Next-Day Sabaq Preparation & Early Sleep',
      focus: 'Previewing tomorrow’s lines with Ustadh before dinner & lights out',
    },
  ],
};

export const HONOR_BADGES = [
  {
    title: 'Sahih Tajweed Award',
    bn: 'সহীহ তাজবীদ সম্মাননা',
    desc: 'Recognizes accurate Makhraj, Sifaat, and measured Tartil in recitation.',
  },
  {
    title: 'Scholarship Track Honor',
    bn: 'বৃত্তি প্রস্তুতি শ্রেষ্ঠত্ব',
    desc: 'High achievement in Madrasah Education Board & An-Nabil benchmark assessments.',
  },
  {
    title: 'Exemplary Adab & Akhlaq',
    bn: 'উত্তম আদব ও আখলাক',
    desc: 'Consistent respect toward teachers, elders, classmates, and Salat discipline.',
  },
  {
    title: '98%+ Attendance Star',
    bn: 'নিয়মিত উপস্থিতি পদক',
    desc: 'Punctual daily attendance and prepared homework habits across the term.',
  },
];

export const INITIAL_PROGRESS: StudentProgressRecord[] = [
  {
    studentId: 'DAM-2026-1041',
    studentName: 'Abdullah Al Mamun',
    classLevel: 'Class 4',
    department: 'Primary Level (Bangladesh Madrasah Education Board)',
    guardianPhone: '01812-345678',
    attendancePct: 97,
    completedParas: 3,
    currentPara: 4,
    sabaqToday: 'Surah Aal-e-Imran (Ayat 92–108) — Fluent with Tajweed',
    sabqiStatus: 'Para 30, 1 & 2 verified without prompts',
    amukhataStatus: 'Weekly Juz 30 & Daily Duas passed',
    honors: ['Scholarship Track Honor', '98%+ Attendance Star'],
    subjects: [
      { subject: 'Quran Majid & Tajweed', level: 'Mastered', scorePct: 94 },
      { subject: 'Aqaid & Fiqh', level: 'Mastered', scorePct: 91 },
      { subject: 'Arabic Literature & Grammar', level: 'Proficient', scorePct: 87 },
      { subject: 'Mathematics (Scholarship Prep)', level: 'Mastered', scorePct: 92 },
      { subject: 'English & Bangla Language', level: 'Proficient', scorePct: 89 },
    ],
    teacherNote:
      'Abdullah is progressing strongly in Class 4 Madrasah Board model sets and has been selected for the An-Nabil Scholarship practice group.',
    updatedAt: '2026-12-27',
  },
  {
    studentId: 'DAM-2026-1042',
    studentName: 'Huzaifa Bin Tariq',
    classLevel: 'Hifz Group',
    department: 'Hifzul Quran (হেফজখানা — Residential)',
    guardianPhone: '01711-987654',
    attendancePct: 100,
    completedParas: 14,
    currentPara: 15,
    sabaqToday: 'Para 15, Page 6 (15 lines memorized cleanly after Fajr)',
    sabqiStatus: 'Paras 9–14 reviewed; zero stuck points today',
    amukhataStatus: 'Para 5 recited smoothly to Hafez Ustadh after Asr',
    honors: ['Sahih Tajweed Award', 'Exemplary Adab & Akhlaq'],
    subjects: [
      { subject: 'Daily Sabaq Accuracy', level: 'Mastered', scorePct: 96 },
      { subject: '7-Para Sabqi Retention', level: 'Mastered', scorePct: 93 },
      { subject: 'Amukhata Old-Para Cycle', level: 'Proficient', scorePct: 90 },
      { subject: 'Salat & Dormitory Adab', level: 'Mastered', scorePct: 98 },
    ],
    teacherNote:
      'MashaAllah, Huzaifa completed Para 14 last week with strong Madd and Ghunnah control and is nearly halfway through the Quran.',
    updatedAt: '2026-12-28',
  },
];

export const INITIAL_APPLICATIONS: StudentApplication[] = [
  {
    id: 'DAM-2026-1041',
    studentName: 'Abdullah Al Mamun',
    dateOfBirth: '2017-04-12',
    department: 'Primary Level (Class 1 – Class 5)',
    classLevel: 'Class 4',
    residentialType: 'Day Shift',
    guardianName: 'Md. Rafiqul Islam',
    phone: '01812-345678',
    address: 'Purba Madarbari, Chattogram',
    status: 'Enrolled',
    createdAt: '2026-12-15',
  },
  {
    id: 'DAM-2026-1042',
    studentName: 'Huzaifa Bin Tariq',
    dateOfBirth: '2015-09-03',
    department: 'Hifzul Quran (হেফজখানা)',
    classLevel: 'Hifz Group',
    residentialType: 'Residential (Hifz)',
    guardianName: 'Tariqul Alam',
    phone: '01711-987654',
    address: 'Agrabad C/A, Chattogram',
    status: 'Enrolled',
    createdAt: '2026-12-20',
  },
];

export const INITIAL_CONTACTS: DirectoryContact[] = [
  {
    id: 'DIR-101',
    name: 'Director Office',
    role: 'Administration',
    departmentOrClass: 'Executive Management',
    guardianOrTitle: 'পরিচালক (Director)',
    phone: '01816-109464',
    address: 'Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari',
  },
  {
    id: 'DIR-102',
    name: 'Head Teacher Desk',
    role: 'Administration',
    departmentOrClass: 'Academic Administration',
    guardianOrTitle: 'প্রধান শিক্ষক (Head Teacher)',
    phone: '01873-636336',
    address: 'Saikat Bhaban, Purba Madarbari, Chattogram',
  },
  {
    id: 'DIR-103',
    name: 'Hifzkhana In-Charge',
    role: 'Teacher / Faculty',
    departmentOrClass: 'Hifzul Quran (হেফজখানা)',
    guardianOrTitle: 'Senior Hafez & Supervisor',
    phone: '01828-769821',
    address: 'Darul Arkam Residential Wing, Purba Madarbari',
  },
  {
    id: 'DIR-104',
    name: 'Abdullah Al Mamun',
    role: 'Student & Parent',
    departmentOrClass: 'Class 4 (Day Shift)',
    guardianOrTitle: 'Guardian: Md. Rafiqul Islam',
    phone: '01812-345678',
    address: 'Purba Madarbari, Chattogram',
  },
  {
    id: 'DIR-105',
    name: 'Huzaifa Bin Tariq',
    role: 'Student & Parent',
    departmentOrClass: 'Hifz Group (Residential)',
    guardianOrTitle: 'Guardian: Tariqul Alam',
    phone: '01711-987654',
    address: 'Agrabad C/A, Chattogram',
  },
];

export const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: 'TXN-9001',
    date: '2026-12-05',
    type: 'INCOME',
    fund: 'General Fund',
    category: 'Admission Fee',
    description: 'Admission & Session Fee - Abdullah (Class 4)',
    studentOrPayeeId: 'DAM-2026-1041',
    amount: 4500,
    paymentMethod: 'bKash',
  },
  {
    id: 'TXN-9002',
    date: '2026-12-08',
    type: 'INCOME',
    fund: 'General Fund',
    category: 'Hifzkhana Boarding',
    description: 'Monthly Residential Hifz Fees (12 Students)',
    studentOrPayeeId: 'BATCH-HIFZ-A',
    amount: 54000,
    paymentMethod: 'Cash',
  },
  {
    id: 'TXN-9003',
    date: '2026-12-10',
    type: 'INCOME',
    fund: 'Zakat Fund (Restricted)',
    category: 'Zakat Contribution',
    description: 'Annual Zakat for Orphan & Needy Hifz Students',
    studentOrPayeeId: 'DONOR-CTG-04',
    amount: 30000,
    paymentMethod: 'Bank Transfer',
  },
  {
    id: 'TXN-9004',
    date: '2026-12-11',
    type: 'INCOME',
    fund: 'Lillah / Sadaqah Fund',
    category: 'Lillah / Sadaqah',
    description: 'Friday Sadaqah for Hifzkhana Boarding Meals',
    studentOrPayeeId: 'WELLWISHER-11',
    amount: 12000,
    paymentMethod: 'Nagad',
  },
  {
    id: 'TXN-9005',
    date: '2026-12-14',
    type: 'EXPENSE',
    fund: 'General Fund',
    category: 'Teacher Payroll',
    description: 'Monthly Honorarium - Noorani & Madrasah Board Faculty',
    studentOrPayeeId: 'PAYROLL-DEC',
    amount: 42000,
    paymentMethod: 'Bank Transfer',
  },
  {
    id: 'TXN-9006',
    date: '2026-12-16',
    type: 'EXPENSE',
    fund: 'Zakat Fund (Restricted)',
    category: 'Orphan & Poor Student Aid',
    description: 'Books, Winter Clothing & Food Stipend for 6 Eligible Students',
    studentOrPayeeId: 'ZAKAT-AID-12',
    amount: 9500,
    paymentMethod: 'Cash',
  },
  {
    id: 'TXN-9007',
    date: '2026-12-18',
    type: 'EXPENSE',
    fund: 'General Fund',
    category: 'Utilities & Water Filter',
    description: 'Classroom RO Water Filter Service & Power Backup Fuel',
    studentOrPayeeId: 'MAINT-18',
    amount: 5200,
    paymentMethod: 'Cash',
  },
];

export const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: 'FDB-101',
    authorName: 'Guardian of Class 2 Student',
    relation: 'Parent',
    message: 'Checking daily Quran Sabaq and attendance from phone makes following up at home much easier.',
    createdAt: '2026-12-22',
  },
];

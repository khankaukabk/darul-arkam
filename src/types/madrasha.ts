export type AdmissionStatus = 'Pending' | 'Approved' | 'Enrolled';

export interface StudentApplication {
  id: string;
  studentName: string;
  dateOfBirth: string;
  department: string;
  classLevel: string;
  residentialType: 'Morning Shift' | 'Day Shift' | 'Non-Residential' | 'Residential (Hifz)';
  guardianName: string;
  phone: string;
  address: string;
  status: AdmissionStatus;
  createdAt: string;
}

export interface DepartmentProgram {
  id: string;
  titleEn: string;
  titleBn: string;
  shiftEn: string;
  boardBadge: string;
  boardEn: string;
  masteryPillars: string[];
  sampleAdmissionFee: number;
  sampleMonthlyFee: number;
}

export interface ScheduleBlock {
  time: string;
  activity: string;
  focus: string;
}

export interface SubjectMastery {
  subject: string;
  level: 'Mastered' | 'Proficient' | 'Developing';
  scorePct: number;
}

export interface StudentProgressRecord {
  studentId: string;
  studentName: string;
  classLevel: string;
  department: string;
  guardianPhone: string;
  attendancePct: number;
  completedParas: number; // 0 to 30
  currentPara: number;
  sabaqToday: string;
  sabqiStatus: string;
  amukhataStatus: string;
  honors: string[];
  subjects: SubjectMastery[];
  teacherNote: string;
  updatedAt: string;
}

export type FundType =
  | 'General Fund'
  | 'Zakat Fund (Restricted)'
  | 'Lillah / Sadaqah Fund';

export type TransactionType = 'INCOME' | 'EXPENSE';

export type TransactionCategory =
  | 'Admission Fee'
  | 'Monthly Tuition'
  | 'Hifzkhana Boarding'
  | 'Zakat Contribution'
  | 'Lillah / Sadaqah'
  | 'Orphan & Poor Student Aid'
  | 'Hifz Food & Welfare'
  | 'Teacher Payroll'
  | 'Utilities & Water Filter'
  | 'Building & CCTV Security';

export interface LedgerEntry {
  id: string;
  date: string;
  type: TransactionType;
  fund: FundType;
  category: TransactionCategory;
  description: string;
  studentOrPayeeId?: string;
  amount: number;
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank Transfer';
}

export type ContactRole = 'Student & Parent' | 'Teacher / Faculty' | 'Administration';

export interface DirectoryContact {
  id: string;
  name: string;
  role: ContactRole;
  departmentOrClass: string;
  guardianOrTitle: string;
  phone: string;
  address: string;
}

export interface FeedbackItem {
  id: string;
  authorName: string;
  relation: 'Parent' | 'Teacher / Staff' | 'Student / Alumni' | 'Well-Wisher';
  message: string;
  createdAt: string;
}

export type AdmissionStatus = 'Pending' | 'Approved' | 'Enrolled';

export type StaffRole =
  | 'Admin / Director'
  | 'Government Head Teacher'
  | 'Head Teacher'
  | 'Computer Operator / Office'
  | 'Teacher / Faculty';

export interface StudentApplication {
  id: string;
  studentName: string;
  dateOfBirth: string;
  department: string;
  classLevel: string;
  residentialType: 'Morning Shift' | 'Day Shift' | 'Non-Residential' | 'Residential (Hifz)';
  guardianName: string;
  phone: string;
  guardianEmail?: string;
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
  completedParas: number;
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

export type TransactionType = 'INCOME' | 'EXPENSE' | 'BANK_DEPOSIT';

export type TransactionCategory =
  | 'Student Monthly Tuition'
  | 'Teacher Tuition Handover'
  | 'Admission Fee'
  | 'Monthly Tuition'
  | 'Hifzkhana Boarding'
  | 'Zakat Contribution'
  | 'Lillah / Sadaqah'
  | 'Teacher Salary'
  | 'Teacher Payroll'
  | 'Mason & Labourer Wages'
  | 'Building Repair & Maintenance'
  | 'Building & CCTV Security'
  | 'Banners, Posters & Calendar'
  | 'Utilities & Water Filter'
  | 'Orphan & Poor Student Aid'
  | 'Hifz Food & Welfare'
  | 'Bank Deposit (Cash to Bank)';

export type VoucherStatus = 'ACTIVE' | 'FLAGGED' | 'VOID';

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
  recordedBy?: string;
  status?: VoucherStatus;
  flagNote?: string;
  verifiedBy?: string;
  billingMonth?: string;
  projectTag?: string;
  bankSlipNo?: string;
  collectedVia?: string;
}

export interface EnrolledStudentFee {
  studentId: string;
  studentName: string;
  classLevel: string;
  monthlyFee: number;
  guardianName: string;
  guardianPhone: string;
}

export interface TeacherSalaryRoster {
  teacherId: string;
  teacherName: string;
  roleTitle: string;
  phone: string;
  monthlySalary: number;
}

export interface PrintOrderItem {
  id: string;
  itemTitle: string;
  orderType: 'Banner / Poster' | 'Leaflets / Flyers' | 'Annual Calendar' | 'ID Cards & Stationery';
  vendorName: string;
  quantity: string;
  totalCost: number;
  paymentStatus: 'Ordered' | 'Delivered' | 'Paid';
  dueDate: string;
  voucherId?: string;
  createdAt: string;
}

export interface OfficeTaskItem {
  id: string;
  title: string;
  assignedTo: string;
  category: 'Accounts & Bank' | 'Computer / Office' | 'Building Repair' | 'Printing & Calendar' | 'Academic';
  dueDate: string;
  completed: boolean;
  completedBy?: string;
  createdAt: string;
}

export type ContactRole =
  | 'Student & Parent'
  | 'Government Head Teacher'
  | 'Head Teacher'
  | 'Teacher / Faculty'
  | 'Office / Computer Operator'
  | 'Administration';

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

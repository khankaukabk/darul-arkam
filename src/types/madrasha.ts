export type Language = 'en' | 'bn';

export type AdmissionStatus = 'Pending' | 'Approved' | 'Enrolled';

export interface StudentApplication {
  id: string;
  studentName: string;
  dateOfBirth: string;
  department: string;
  classLevel: string;
  residentialType: 'Non-Residential' | 'Residential (Hifz)' | 'Day Shift' | 'Morning Shift';
  guardianName: string;
  phone: string;
  address: string;
  status: AdmissionStatus;
  createdAt: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionCategory =
  | 'Admission Fee'
  | 'Monthly Tuition'
  | 'Hifzkhana Boarding'
  | 'Donation / Zakat'
  | 'Teacher Payroll'
  | 'Utilities & Water Filter'
  | 'Building & Security';

export interface LedgerEntry {
  id: string;
  date: string;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  studentOrPayeeId?: string;
  amount: number; // BDT
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank Transfer';
}

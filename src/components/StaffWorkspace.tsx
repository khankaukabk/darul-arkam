'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileSpreadsheet,
  Flag,
  GraduationCap,
  Hammer,
  Landmark,
  Megaphone,
  Plus,
  Printer,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  addLedgerEntryAction,
  addOfficeTaskAction,
  addPrintOrderAction,
  flagLedgerEntryAction,
  toggleOfficeTaskAction,
  updateApplicationStatusAction,
  updatePrintOrderStatusAction,
  upsertEnrolledStudentAction,
  upsertTeacherRosterAction,
  verifyLedgerEntryAction,
  voidLedgerEntryAction,
} from '@/app/actions';
import { StaffAccessCard } from '@/components/StaffAuthBox';
import { MADRASHA_INFO } from '@/data/madrashaData';
import {
  AdmissionStatus,
  EnrolledStudentFee,
  FundType,
  LedgerEntry,
  OfficeTaskItem,
  PrintOrderItem,
  StaffRole,
  StudentApplication,
  TeacherSalaryRoster,
  TransactionCategory,
  TransactionType,
} from '@/types/madrasha';

type WorkspaceSection =
  | 'tuition'
  | 'voucher'
  | 'salaries'
  | 'operations'
  | 'monthly-report'
  | 'access';

const CLASS_OPTIONS = [
  'ALL',
  'Nursery',
  'KG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Najera',
  'Hifz Group',
];

export function StaffWorkspace({
  staffEmail,
  staffRole,
  applications,
  ledger,
  enrolledStudents,
  teacherRoster,
  printOrders,
  officeTasks,
  onRefresh,
  onOpenReceipt,
}: {
  staffEmail: string | null;
  staffRole: StaffRole | null;
  applications: StudentApplication[];
  ledger: LedgerEntry[];
  enrolledStudents: EnrolledStudentFee[];
  teacherRoster: TeacherSalaryRoster[];
  printOrders: PrintOrderItem[];
  officeTasks: OfficeTaskItem[];
  onRefresh: () => Promise<void>;
  onOpenReceipt: (entry: LedgerEntry) => void;
}) {
  const currentDefaultMonth = new Date().toISOString().slice(0, 7);
  const [section, setSection] = useState<WorkspaceSection>('tuition');
  const [selectedMonth, setSelectedMonth] = useState(currentDefaultMonth);

  const canApproveOrVoid =
    staffRole === 'Admin / Director' ||
    staffRole === 'Government Head Teacher' ||
    staffRole === 'Head Teacher';

  // 1. Student Tuition By Name & Class State
  const [classFilter, setClassFilter] = useState('ALL');
  const [studentSearch, setStudentSearch] = useState('');
  const [collectedViaTeacher, setCollectedViaTeacher] = useState('Direct at Office');
  const [tuitionMethod, setTuitionMethod] = useState<LedgerEntry['paymentMethod']>('Cash');
  const [collectingStudentId, setCollectingStudentId] = useState<string | null>(null);

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuClass, setNewStuClass] = useState('Class 1');
  const [newStuFee, setNewStuFee] = useState('1500');
  const [newStuGuardian, setNewStuGuardian] = useState('');
  const [newStuPhone, setNewStuPhone] = useState('');

  // 2. Quick Voucher & Ledger State
  const [txnType, setTxnType] = useState<TransactionType>('EXPENSE');
  const [txnFund, setTxnFund] = useState<FundType>('General Fund');
  const [txnCategory, setTxnCategory] =
    useState<TransactionCategory>('Mason & Labourer Wages');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnMethod, setTxnMethod] = useState<LedgerEntry['paymentMethod']>('Cash');
  const [projectTag, setProjectTag] = useState('');
  const [bankSlipNo, setBankSlipNo] = useState('');
  const [savingVoucher, setSavingVoucher] = useState(false);
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | FundType>('ALL');

  // 3. Teacher Salaries State
  const [payingTeacherId, setPayingTeacherId] = useState<string | null>(null);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [newTchName, setNewTchName] = useState('');
  const [newTchRole, setNewTchRole] = useState('Teacher / Faculty');
  const [newTchPhone, setNewTchPhone] = useState('');
  const [newTchSalary, setNewTchSalary] = useState('12000');

  // 4. Print Orders & Office Tasks State
  const [prtTitle, setPrtTitle] = useState('');
  const [prtType, setPrtType] = useState<PrintOrderItem['orderType']>('Banner / Poster');
  const [prtVendor, setPrtVendor] = useState('');
  const [prtQty, setPrtQty] = useState('');
  const [prtCost, setPrtCost] = useState('');
  const [prtDue, setPrtDue] = useState('');
  const [prtPayNow, setPrtPayNow] = useState(true);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('Computer Operator / Office');
  const [taskCategory, setTaskCategory] =
    useState<OfficeTaskItem['category']>('Computer / Office');
  const [taskDue, setTaskDue] = useState('');

  // Active (non-void) ledger entries
  const activeLedger = useMemo(
    () => ledger.filter((e) => e.status !== 'VOID'),
    [ledger]
  );

  // Overall Treasury & Cash/Bank Reconciliation
  const financials = useMemo(() => {
    const calcFund = (fundName: FundType) => {
      const inc = activeLedger
        .filter((i) => i.fund === fundName && i.type === 'INCOME')
        .reduce((a, b) => a + b.amount, 0);
      const exp = activeLedger
        .filter((i) => i.fund === fundName && i.type === 'EXPENSE')
        .reduce((a, b) => a + b.amount, 0);
      return { income: inc, expense: exp, balance: inc - exp };
    };
    const general = calcFund('General Fund');
    const zakat = calcFund('Zakat Fund (Restricted)');
    const lillah = calcFund('Lillah / Sadaqah Fund');

    const bankDeposits = activeLedger
      .filter((i) => i.type === 'BANK_DEPOSIT')
      .reduce((a, b) => a + b.amount, 0);

    const cashIn = activeLedger
      .filter((i) => i.type === 'INCOME' && i.paymentMethod === 'Cash')
      .reduce((a, b) => a + b.amount, 0);
    const cashOut = activeLedger
      .filter((i) => i.type === 'EXPENSE' && i.paymentMethod === 'Cash')
      .reduce((a, b) => a + b.amount, 0);

    return {
      general,
      zakat,
      lillah,
      bankDeposits,
      cashInHand: cashIn - cashOut - bankDeposits,
      totalBalance: general.balance + zakat.balance + lillah.balance,
    };
  }, [activeLedger]);

  // Monthly Statement Math for Selected Month (YYYY-MM)
  const monthlyReport = useMemo(() => {
    const entryMonth = (e: LedgerEntry) => e.billingMonth || e.date.slice(0, 7);

    const priorEntries = activeLedger.filter((e) => entryMonth(e) < selectedMonth);
    const openingBalance =
      priorEntries
        .filter((e) => e.type === 'INCOME')
        .reduce((a, b) => a + b.amount, 0) -
      priorEntries
        .filter((e) => e.type === 'EXPENSE')
        .reduce((a, b) => a + b.amount, 0);

    const monthEntries = activeLedger.filter((e) => entryMonth(e) === selectedMonth);
    const monthIncome = monthEntries
      .filter((e) => e.type === 'INCOME')
      .reduce((a, b) => a + b.amount, 0);
    const monthExpense = monthEntries
      .filter((e) => e.type === 'EXPENSE')
      .reduce((a, b) => a + b.amount, 0);
    const monthBankDeposits = monthEntries
      .filter((e) => e.type === 'BANK_DEPOSIT')
      .reduce((a, b) => a + b.amount, 0);

    const byCategory = new Map<string, { type: TransactionType; total: number }>();
    for (const item of monthEntries) {
      const prev = byCategory.get(item.category) || { type: item.type, total: 0 };
      byCategory.set(item.category, {
        type: item.type,
        total: prev.total + item.amount,
      });
    }

    return {
      openingBalance,
      monthIncome,
      monthExpense,
      monthBankDeposits,
      closingBalance: openingBalance + monthIncome - monthExpense,
      monthEntries,
      categoryBreakdown: Array.from(byCategory.entries()),
    };
  }, [activeLedger, selectedMonth]);

  // Map of Paid Student Tuitions for Selected Month
  const paidTuitionByStudent = useMemo(() => {
    const map = new Map<string, LedgerEntry>();
    for (const entry of activeLedger) {
      const m = entry.billingMonth || entry.date.slice(0, 7);
      if (
        m === selectedMonth &&
        entry.type === 'INCOME' &&
        entry.studentOrPayeeId &&
        (entry.category === 'Student Monthly Tuition' ||
          entry.category === 'Monthly Tuition' ||
          entry.category === 'Teacher Tuition Handover')
      ) {
        map.set(entry.studentOrPayeeId, entry);
      }
    }
    return map;
  }, [activeLedger, selectedMonth]);

  // Map of Paid Teacher Salaries for Selected Month
  const paidSalaryByTeacher = useMemo(() => {
    const map = new Map<string, LedgerEntry>();
    for (const entry of activeLedger) {
      const m = entry.billingMonth || entry.date.slice(0, 7);
      if (
        m === selectedMonth &&
        entry.type === 'EXPENSE' &&
        entry.category === 'Teacher Salary' &&
        entry.studentOrPayeeId
      ) {
        map.set(entry.studentOrPayeeId, entry);
      }
    }
    return map;
  }, [activeLedger, selectedMonth]);

  // Repair & Maintenance Job Spend Summary
  const repairJobTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of activeLedger) {
      if (
        e.projectTag &&
        (e.category === 'Mason & Labourer Wages' ||
          e.category === 'Building Repair & Maintenance')
      ) {
        map.set(e.projectTag, (map.get(e.projectTag) || 0) + e.amount);
      }
    }
    return Array.from(map.entries());
  }, [activeLedger]);

  const visibleStudents = useMemo(() => {
    return enrolledStudents.filter((s) => {
      if (classFilter !== 'ALL' && s.classLevel !== classFilter) return false;
      if (!studentSearch.trim()) return true;
      const q = studentSearch.toLowerCase();
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.guardianPhone.toLowerCase().includes(q)
      );
    });
  }, [enrolledStudents, classFilter, studentSearch]);

  const zakatComplianceWarning = useMemo(() => {
    if (
      txnType === 'EXPENSE' &&
      txnFund === 'Zakat Fund (Restricted)' &&
      txnCategory !== 'Orphan & Poor Student Aid' &&
      txnCategory !== 'Hifz Food & Welfare'
    ) {
      return 'Restricted Zakat funds are reserved for Orphan & Poor Student Aid. Switch to General Fund for salaries, mason wages, repairs, or printing.';
    }
    return '';
  }, [txnType, txnFund, txnCategory]);

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'ALL') return ledger;
    return ledger.filter((entry) => entry.fund === ledgerFilter);
  }, [ledger, ledgerFilter]);

  async function handleCollectStudentTuition(stu: EnrolledStudentFee) {
    setCollectingStudentId(stu.studentId);
    try {
      const viaNote =
        collectedViaTeacher && collectedViaTeacher !== 'Direct at Office'
          ? ` (Submitted via ${collectedViaTeacher})`
          : ' (Direct at Office)';
      const created = await addLedgerEntryAction({
        type: 'INCOME',
        fund: 'General Fund',
        category: 'Student Monthly Tuition',
        description: `${stu.studentName} — ${stu.classLevel} — Tuition (${selectedMonth})${viaNote}`,
        studentOrPayeeId: stu.studentId,
        amount: stu.monthlyFee,
        paymentMethod: tuitionMethod,
        billingMonth: selectedMonth,
        collectedVia: collectedViaTeacher,
      });
      await onRefresh();
      onOpenReceipt(created);
    } finally {
      setCollectingStudentId(null);
    }
  }

  async function handleAddStudentToRoster(e: React.FormEvent) {
    e.preventDefault();
    await upsertEnrolledStudentAction({
      studentName: newStuName,
      classLevel: newStuClass,
      monthlyFee: Number(newStuFee) || 1500,
      guardianName: newStuGuardian,
      guardianPhone: newStuPhone,
    });
    setNewStuName('');
    setNewStuGuardian('');
    setNewStuPhone('');
    setShowAddStudent(false);
    await onRefresh();
  }

  async function handlePayTeacherSalary(tch: TeacherSalaryRoster) {
    setPayingTeacherId(tch.teacherId);
    try {
      const created = await addLedgerEntryAction({
        type: 'EXPENSE',
        fund: 'General Fund',
        category: 'Teacher Salary',
        description: `Monthly Salary (${selectedMonth}) — ${tch.teacherName} (${tch.roleTitle})`,
        studentOrPayeeId: tch.teacherId,
        amount: tch.monthlySalary,
        paymentMethod: 'Cash',
        billingMonth: selectedMonth,
      });
      await onRefresh();
      onOpenReceipt(created);
    } finally {
      setPayingTeacherId(null);
    }
  }

  async function handleAddTeacherToRoster(e: React.FormEvent) {
    e.preventDefault();
    await upsertTeacherRosterAction({
      teacherName: newTchName,
      roleTitle: newTchRole,
      phone: newTchPhone,
      monthlySalary: Number(newTchSalary) || 12000,
    });
    setNewTchName('');
    setNewTchPhone('');
    setShowAddTeacher(false);
    await onRefresh();
  }

  async function handleSaveQuickVoucher(e: React.FormEvent) {
    e.preventDefault();
    if (zakatComplianceWarning) return;
    const numericAmount = Number(txnAmount);
    if (!numericAmount || numericAmount <= 0) return;

    setSavingVoucher(true);
    try {
      const extraRef =
        txnType === 'BANK_DEPOSIT' && bankSlipNo.trim()
          ? ` [Slip #${bankSlipNo.trim()}]`
          : projectTag.trim()
          ? ` [Job: ${projectTag.trim()}]`
          : '';
      const created = await addLedgerEntryAction({
        type: txnType,
        fund: txnFund,
        category: txnCategory,
        description: `${txnDesc.trim()}${extraRef}`,
        amount: numericAmount,
        paymentMethod: txnMethod,
        billingMonth: selectedMonth,
        projectTag: projectTag.trim() || undefined,
        bankSlipNo: bankSlipNo.trim() || undefined,
      });
      setTxnDesc('');
      setTxnAmount('');
      setBankSlipNo('');
      await onRefresh();
      onOpenReceipt(created);
    } finally {
      setSavingVoucher(false);
    }
  }

  async function handleFlagMistake(entry: LedgerEntry) {
    const note = window.prompt(
      `Describe the mistake on voucher ${entry.id} (Head Teacher will review and void it):`,
      'Wrong amount entered'
    );
    if (note === null) return;
    await flagLedgerEntryAction(entry.id, note);
    await onRefresh();
  }

  async function handleVoidEntry(entry: LedgerEntry) {
    const ok = window.confirm(
      `Void voucher ${entry.id} (৳${entry.amount.toLocaleString()})? It will stay in the audit trail marked VOID and stop counting in balances.`
    );
    if (!ok) return;
    await voidLedgerEntryAction(entry.id, 'Voided after review');
    await onRefresh();
  }

  async function handleVerifyEntry(entry: LedgerEntry) {
    await verifyLedgerEntryAction(entry.id);
    await onRefresh();
  }

  async function handleCreatePrintOrder(e: React.FormEvent) {
    e.preventDefault();
    await addPrintOrderAction({
      itemTitle: prtTitle,
      orderType: prtType,
      vendorName: prtVendor,
      quantity: prtQty,
      totalCost: Number(prtCost) || 0,
      paymentStatus: prtPayNow ? 'Paid' : 'Ordered',
      dueDate: prtDue,
      recordVoucherNow: prtPayNow,
    });
    setPrtTitle('');
    setPrtVendor('');
    setPrtQty('');
    setPrtCost('');
    setPrtDue('');
    await onRefresh();
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await addOfficeTaskAction({
      title: taskTitle,
      assignedTo: taskAssignee,
      category: taskCategory,
      dueDate: taskDue,
    });
    setTaskTitle('');
    setTaskDue('');
    await onRefresh();
  }

  async function handleUpdateAdmission(id: string, status: AdmissionStatus) {
    await updateApplicationStatusAction(id, status);
    await onRefresh();
  }

  function exportLedgerCSV() {
    const headers = [
      'Voucher',
      'Date',
      'Month',
      'Status',
      'Fund',
      'Type',
      'Category',
      'Particulars',
      'Method',
      'BDT',
      'RecordedBy',
    ];
    const rows = ledger.map((r) => [
      r.id,
      r.date,
      r.billingMonth || r.date.slice(0, 7),
      r.status || 'ACTIVE',
      `"${r.fund}"`,
      r.type,
      `"${r.category}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      r.paymentMethod,
      r.amount,
      r.recordedBy || '',
    ]);
    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `darul_arkam_accounts_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-5 sm:space-y-6 min-w-0">
      {/* Top Role & Accounting Month Bar */}
      <div className="frosted-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#0B2545] text-white">
              {staffRole || 'Staff'}
            </span>
            <span className="text-xs text-slate-600 truncate">{staffEmail}</span>
          </div>
          <p className="text-xs text-slate-500">
            {canApproveOrVoid
              ? 'Full approval access: Verify entries, void mistakes, approve admissions, and print monthly sign-off sheets.'
              : 'Operator mode: Collect student tuition, log daily bills, and flag any entry mistakes for Head Teacher review.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-bold text-[#0B2545]">Accounting Month:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || currentDefaultMonth)}
            className="rounded-xl bg-white border border-slate-300 px-3 py-2 text-sm font-mono font-bold text-[#0B2545]"
          />
        </div>
      </div>

      {/* 4 Live Treasury Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 min-w-0 no-print">
        <div className="navy-card text-white rounded-2xl p-5 min-w-0">
          <span className="text-xs font-bold text-blue-200">TOTAL MADRASHA BALANCE</span>
          <p className="text-2xl font-extrabold text-white font-mono mt-1">
            ৳{financials.totalBalance.toLocaleString()}
          </p>
          <p className="text-[11px] text-blue-200 mt-1">
            General Fund: ৳{financials.general.balance.toLocaleString()}
          </p>
        </div>

        <div className="frosted-card rounded-2xl p-5 min-w-0">
          <span className="text-xs font-bold text-slate-600 flex items-center justify-between">
            <span>OFFICE CASH IN HAND</span>
            <Wallet className="w-4 h-4 text-[#1D4ED8]" />
          </span>
          <p className="text-2xl font-extrabold text-[#0F172A] font-mono mt-1">
            ৳{financials.cashInHand.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Physical cash before bank deposit
          </p>
        </div>

        <div className="frosted-card rounded-2xl p-5 min-w-0">
          <span className="text-xs font-bold text-slate-600 flex items-center justify-between">
            <span>DEPOSITED IN BANK</span>
            <Landmark className="w-4 h-4 text-[#1D4ED8]" />
          </span>
          <p className="text-2xl font-extrabold text-[#0B2545] font-mono mt-1">
            ৳{financials.bankDeposits.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Transferred from cash to bank
          </p>
        </div>

        <div className="frosted-card rounded-2xl p-5 border-blue-300 min-w-0">
          <span className="text-xs font-bold text-[#1D4ED8] flex items-center justify-between gap-2">
            <span>ZAKAT & LILLAH FUNDS</span>
            <ShieldCheck className="w-4 h-4 shrink-0" />
          </span>
          <p className="text-2xl font-extrabold text-[#0B2545] font-mono mt-1">
            ৳{(financials.zakat.balance + financials.lillah.balance).toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Zakat: ৳{financials.zakat.balance.toLocaleString()} • Lillah: ৳
            {financials.lillah.balance.toLocaleString()}
          </p>
        </div>
      </div>

      {/* English-Only Sub-Navigation Bar */}
      <div className="w-full max-w-full overflow-x-auto no-scrollbar no-print">
        <div className="flex gap-2 w-max pb-1">
          {[
            { id: 'tuition' as const, label: '1. Student Tuition (By Class)', icon: GraduationCap },
            { id: 'voucher' as const, label: '2. Quick Bills, Bank & Ledger', icon: Receipt },
            { id: 'salaries' as const, label: '3. Teacher Salaries', icon: Users },
            { id: 'operations' as const, label: '4. Print Orders, Tasks & Admissions', icon: ClipboardList },
            { id: 'monthly-report' as const, label: '5. Monthly Account Sheet', icon: FileSpreadsheet },
            ...(canApproveOrVoid
              ? [{ id: 'access' as const, label: '6. Staff Logins', icon: ShieldCheck }]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= SECTION 1: STUDENT TUITION BY NAME & CLASS ================= */}
      {section === 'tuition' && (
        <div className="space-y-4 min-w-0 no-print">
          <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0B2545]">
                  Student Tuition Collection — {selectedMonth}
                </h3>
                <p className="text-xs text-slate-600">
                  Select a class and click <strong>Collect Tuition</strong> next to each student's name. If a class teacher handed over the fees, select their name first.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddStudent(!showAddStudent)}
                className="px-3.5 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Student to Class
              </button>
            </div>

            {showAddStudent && (
              <form
                onSubmit={handleAddStudentToRoster}
                className="grid sm:grid-cols-5 gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200"
              >
                <input
                  required
                  value={newStuName}
                  onChange={(e) => setNewStuName(e.target.value)}
                  placeholder="Student Full Name *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                />
                <select
                  value={newStuClass}
                  onChange={(e) => setNewStuClass(e.target.value)}
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {CLASS_OPTIONS.filter((c) => c !== 'ALL').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min="0"
                  value={newStuFee}
                  onChange={(e) => setNewStuFee(e.target.value)}
                  placeholder="Monthly Fee (BDT) *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-mono"
                />
                <input
                  value={newStuPhone}
                  onChange={(e) => setNewStuPhone(e.target.value)}
                  placeholder="Guardian Phone"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-mono"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1D4ED8] text-white font-bold text-xs py-2.5 px-4 cursor-pointer"
                >
                  Save Student
                </button>
              </form>
            )}

            {/* Collection Settings Bar: Submitted Via Teacher + Method + Search */}
            <div className="grid sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <div>
                <label className="block text-[11px] font-bold text-[#0B2545] mb-1">
                  Collected / Handed Over By
                </label>
                <select
                  value={collectedViaTeacher}
                  onChange={(e) => setCollectedViaTeacher(e.target.value)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Direct at Office">Direct at Office</option>
                  {teacherRoster.map((t) => (
                    <option key={t.teacherId} value={t.teacherName}>
                      Teacher: {t.teacherName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#0B2545] mb-1">
                  Payment Method
                </label>
                <select
                  value={tuitionMethod}
                  onChange={(e) =>
                    setTuitionMethod(e.target.value as LedgerEntry['paymentMethod'])
                  }
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Cash">Cash</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#0B2545] mb-1">
                  Find Student
                </label>
                <input
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Type student name or ID..."
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Class Filter Pills */}
            <div className="w-full max-w-full overflow-x-auto no-scrollbar">
              <div className="flex gap-1.5 w-max">
                {CLASS_OPTIONS.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(cls)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer shrink-0 ${
                      classFilter === cls
                        ? 'bg-[#0B2545] text-white border-[#0B2545]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {cls === 'ALL' ? 'All Classes' : cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Student Roster Rows */}
            <div className="space-y-2">
              {visibleStudents.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No students listed in this class filter yet. Click "Add Student to Class" above to add students.
                </p>
              ) : (
                visibleStudents.map((stu) => {
                  const paidVoucher = paidTuitionByStudent.get(stu.studentId);
                  return (
                    <div
                      key={stu.studentId}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8]">
                            {stu.classLevel}
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {stu.studentId}
                          </span>
                        </div>
                        <p className="font-extrabold text-[#0F172A] text-sm sm:text-base mt-1">
                          {stu.studentName}
                        </p>
                        {paidVoucher ? (
                          <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                            Paid on {paidVoucher.date} ({paidVoucher.id})
                            {paidVoucher.collectedVia
                              ? ` • Via: ${paidVoucher.collectedVia}`
                              : ''}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500 mt-0.5">
                            Monthly Tuition: ৳{stu.monthlyFee.toLocaleString()}
                            {stu.guardianPhone ? ` • ${stu.guardianPhone}` : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {paidVoucher ? (
                          <>
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              Paid ৳{paidVoucher.amount.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenReceipt(paidVoucher)}
                              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0B2545] cursor-pointer"
                              title="Print Tuition Receipt"
                            >
                              <Receipt className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={collectingStudentId === stu.studentId}
                            onClick={() => handleCollectStudentTuition(stu)}
                            className="px-4 py-2 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-400 text-white text-xs font-bold cursor-pointer"
                          >
                            {collectingStudentId === stu.studentId
                              ? 'Saving...'
                              : `Collect ৳${stu.monthlyFee.toLocaleString()}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 2: QUICK BILLS, REPAIRS, BANK DEPOSIT & LEDGER ================= */}
      {section === 'voucher' && (
        <div className="space-y-5 min-w-0 no-print">
          <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
            <div>
              <h3 className="font-extrabold text-[#0B2545] text-base">
                Step 1: Select What You Are Recording
              </h3>
              <p className="text-xs text-slate-600">
                Click one button below to pre-select the right account category, then fill in the amount.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                {
                  label: 'Mason / Labour Wage',
                  icon: Hammer,
                  type: 'EXPENSE' as const,
                  fund: 'General Fund' as const,
                  category: 'Mason & Labourer Wages' as const,
                  method: 'Cash' as const,
                  desc: 'Daily wage paid to mason / labourer',
                },
                {
                  label: 'Building Repair',
                  icon: Hammer,
                  type: 'EXPENSE' as const,
                  fund: 'General Fund' as const,
                  category: 'Building Repair & Maintenance' as const,
                  method: 'Cash' as const,
                  desc: 'Building repair materials & maintenance',
                },
                {
                  label: 'Bank Deposit',
                  icon: Landmark,
                  type: 'BANK_DEPOSIT' as const,
                  fund: 'General Fund' as const,
                  category: 'Bank Deposit (Cash to Bank)' as const,
                  method: 'Bank Transfer' as const,
                  desc: 'Cash deposited into Madrasha bank account',
                },
                {
                  label: 'Banners & Calendar',
                  icon: Megaphone,
                  type: 'EXPENSE' as const,
                  fund: 'General Fund' as const,
                  category: 'Banners, Posters & Calendar' as const,
                  method: 'Cash' as const,
                  desc: 'Banners, posters, leaflets, or annual calendar printing',
                },
                {
                  label: 'Admission / Misc Fee',
                  icon: GraduationCap,
                  type: 'INCOME' as const,
                  fund: 'General Fund' as const,
                  category: 'Admission Fee' as const,
                  method: 'Cash' as const,
                  desc: 'New student admission / session fee',
                },
                {
                  label: 'Zakat / Lillah Aid',
                  icon: ShieldCheck,
                  type: 'INCOME' as const,
                  fund: 'Zakat Fund (Restricted)' as const,
                  category: 'Zakat Contribution' as const,
                  method: 'Cash' as const,
                  desc: 'Donor Zakat contribution received',
                },
              ].map((btn) => {
                const Icon = btn.icon;
                const active = txnCategory === btn.category;
                return (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      setTxnType(btn.type);
                      setTxnFund(btn.fund);
                      setTxnCategory(btn.category);
                      setTxnMethod(btn.method);
                      setTxnDesc(btn.desc);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1.5 ${
                      active
                        ? 'bg-[#0B2545] text-white border-[#0B2545]'
                        : 'bg-white text-[#0F172A] border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${active ? 'text-blue-200' : 'text-[#1D4ED8]'}`}
                    />
                    <span className="text-xs font-bold leading-snug">{btn.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Voucher Entry Form */}
            <form
              onSubmit={handleSaveQuickVoucher}
              className="grid md:grid-cols-12 gap-3 pt-2 border-t border-slate-200"
            >
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Entry Type
                </label>
                <select
                  value={txnType}
                  onChange={(e) => {
                    const next = e.target.value as TransactionType;
                    setTxnType(next);
                    if (next === 'BANK_DEPOSIT') {
                      setTxnCategory('Bank Deposit (Cash to Bank)');
                      setTxnMethod('Bank Transfer');
                    } else if (next === 'INCOME') {
                      setTxnCategory('Admission Fee');
                    } else {
                      setTxnCategory('Mason & Labourer Wages');
                    }
                  }}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-bold"
                >
                  <option value="INCOME">+ Money Received (Income)</option>
                  <option value="EXPENSE">− Money Paid Out (Expense)</option>
                  <option value="BANK_DEPOSIT">→ Bank Deposit (Cash to Bank)</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Fund
                </label>
                <select
                  value={txnFund}
                  onChange={(e) => setTxnFund(e.target.value as FundType)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="General Fund">General Fund</option>
                  <option value="Zakat Fund (Restricted)">Zakat Fund (Restricted)</option>
                  <option value="Lillah / Sadaqah Fund">Lillah / Sadaqah Fund</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Account Category
                </label>
                <select
                  value={txnCategory}
                  onChange={(e) => setTxnCategory(e.target.value as TransactionCategory)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {txnType === 'BANK_DEPOSIT' ? (
                    <option value="Bank Deposit (Cash to Bank)">
                      Bank Deposit (Cash to Bank)
                    </option>
                  ) : txnType === 'INCOME' ? (
                    <>
                      <option value="Student Monthly Tuition">Student Monthly Tuition</option>
                      <option value="Admission Fee">Admission Fee</option>
                      <option value="Hifzkhana Boarding">Hifzkhana Boarding</option>
                      <option value="Zakat Contribution">Zakat Contribution</option>
                      <option value="Lillah / Sadaqah">Lillah / Sadaqah</option>
                    </>
                  ) : (
                    <>
                      <option value="Mason & Labourer Wages">Mason & Labourer Wages</option>
                      <option value="Building Repair & Maintenance">
                        Building Repair & Maintenance
                      </option>
                      <option value="Teacher Salary">Teacher Salary</option>
                      <option value="Banners, Posters & Calendar">
                        Banners, Posters & Calendar
                      </option>
                      <option value="Utilities & Water Filter">
                        Utilities & Water Filter
                      </option>
                      <option value="Orphan & Poor Student Aid">
                        Orphan & Poor Student Aid
                      </option>
                      <option value="Hifz Food & Welfare">Hifz Food & Welfare</option>
                    </>
                  )}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Method
                </label>
                <select
                  value={txnMethod}
                  onChange={(e) =>
                    setTxnMethod(e.target.value as LedgerEntry['paymentMethod'])
                  }
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="Cash">Cash</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              {/* Conditional Helper Fields: Bank Slip No OR Repair Job Tag */}
              {txnType === 'BANK_DEPOSIT' && (
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-bold text-[#1D4ED8] mb-1">
                    Bank Deposit Slip / Reference No.
                  </label>
                  <input
                    value={bankSlipNo}
                    onChange={(e) => setBankSlipNo(e.target.value)}
                    placeholder="e.g., IBBL Slip #48291"
                    className="w-full rounded-xl bg-white border border-blue-300 px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              )}

              {(txnCategory === 'Mason & Labourer Wages' ||
                txnCategory === 'Building Repair & Maintenance') && (
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-bold text-[#1D4ED8] mb-1">
                    Repair / Maintenance Job Name (Optional)
                  </label>
                  <input
                    value={projectTag}
                    onChange={(e) => setProjectTag(e.target.value)}
                    placeholder="e.g., 2nd Floor Plastering or Water Filter"
                    className="w-full rounded-xl bg-white border border-blue-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Particulars / Details *
                </label>
                <input
                  required
                  value={txnDesc}
                  onChange={(e) => setTxnDesc(e.target.value)}
                  placeholder="Who was paid or what was purchased *"
                  className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Amount (BDT) *
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  required
                  value={txnAmount}
                  onChange={(e) => setTxnAmount(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm font-mono font-bold"
                />
              </div>

              {zakatComplianceWarning && (
                <div className="md:col-span-12 p-3 rounded-xl bg-amber-50 border border-amber-400 text-xs text-amber-950 flex gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{zakatComplianceWarning}</span>
                </div>
              )}

              <div className="md:col-span-12">
                <button
                  type="submit"
                  disabled={Boolean(zakatComplianceWarning) || savingVoucher}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-300 text-white font-bold text-sm cursor-pointer"
                >
                  {savingVoucher ? 'Saving Voucher...' : 'Save & Generate Voucher'}
                </button>
              </div>
            </form>

            {repairJobTotals.length > 0 && (
              <div className="pt-3 border-t border-slate-200">
                <span className="text-xs font-bold text-slate-600 block mb-2">
                  Repair & Construction Job Totals (Mason Wages + Materials):
                </span>
                <div className="flex flex-wrap gap-2">
                  {repairJobTotals.map(([job, total]) => (
                    <span
                      key={job}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0B2545]"
                    >
                      {job}: <strong className="font-mono">৳{total.toLocaleString()}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* General Ledger with Maker-Checker Controls */}
          <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
              <h3 className="font-extrabold text-[#0B2545]">
                General Ledger & Audit Trail ({filteredLedger.length})
              </h3>
              <div className="w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar">
                <div className="flex gap-1.5 w-max">
                  {(
                    [
                      'ALL',
                      'General Fund',
                      'Zakat Fund (Restricted)',
                      'Lillah / Sadaqah Fund',
                    ] as const
                  ).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setLedgerFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer border ${
                        ledgerFilter === f
                          ? 'bg-[#0B2545] text-white border-[#0B2545]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {f === 'ALL' ? 'All Funds' : f.split(' ')[0]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={exportLedgerCSV}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 bg-blue-50 text-[#0B2545] border border-blue-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredLedger.map((entry) => {
                const isVoid = entry.status === 'VOID';
                const isFlagged = entry.status === 'FLAGGED';
                return (
                  <div
                    key={entry.id}
                    className={`p-3.5 sm:p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 min-w-0 ${
                      isVoid
                        ? 'bg-slate-100/70 border-slate-200 opacity-65'
                        : isFlagged
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono font-bold text-slate-500">{entry.id}</span>
                        <span>•</span>
                        <span className="font-bold text-[#1D4ED8]">{entry.category}</span>
                        <span>•</span>
                        <span className="text-slate-600">{entry.date}</span>
                        {entry.verifiedBy && !isVoid && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Verified
                          </span>
                        )}
                        {isFlagged && (
                          <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 text-[10px] font-bold inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Flagged Mistake
                          </span>
                        )}
                        {isVoid && (
                          <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold">
                            VOID
                          </span>
                        )}
                      </div>
                      <p
                        className={`font-bold text-sm mt-0.5 ${
                          isVoid ? 'line-through text-slate-500' : 'text-[#0F172A]'
                        }`}
                      >
                        {entry.description}
                      </p>
                      {entry.flagNote && (
                        <p className="text-xs text-amber-900 mt-0.5">{entry.flagNote}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <span
                        className={`font-mono font-extrabold text-sm sm:text-base ${
                          isVoid
                            ? 'line-through text-slate-400'
                            : entry.type === 'INCOME'
                            ? 'text-emerald-700'
                            : entry.type === 'BANK_DEPOSIT'
                            ? 'text-[#1D4ED8]'
                            : 'text-red-700'
                        }`}
                      >
                        {entry.type === 'INCOME'
                          ? '+'
                          : entry.type === 'BANK_DEPOSIT'
                          ? '→ '
                          : '−'}
                        ৳{entry.amount.toLocaleString()}
                      </span>

                      {!isVoid && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(entry)}
                            title="Print Voucher"
                            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[#0B2545] cursor-pointer"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>

                          {!isFlagged && (
                            <button
                              type="button"
                              onClick={() => handleFlagMistake(entry)}
                              title="Flag Mistake for Head Teacher Review"
                              className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-amber-50 text-amber-700 cursor-pointer"
                            >
                              <Flag className="w-4 h-4" />
                            </button>
                          )}

                          {canApproveOrVoid && !entry.verifiedBy && (
                            <button
                              type="button"
                              onClick={() => handleVerifyEntry(entry)}
                              title="Verify & Approve Entry"
                              className="p-2 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {canApproveOrVoid && (
                            <button
                              type="button"
                              onClick={() => handleVoidEntry(entry)}
                              title="Void Mistaken Entry"
                              className="p-2 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 3: TEACHER MONTHLY SALARY CHECKLIST ================= */}
      {section === 'salaries' && (
        <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#0B2545]">
                Teacher Monthly Salary Checklist — {selectedMonth}
              </h3>
              <p className="text-xs text-slate-600">
                One click records the teacher's salary voucher for {selectedMonth} and prevents duplicate payments.
              </p>
            </div>
            {canApproveOrVoid && (
              <button
                type="button"
                onClick={() => setShowAddTeacher(!showAddTeacher)}
                className="px-3.5 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add / Update Teacher Salary
              </button>
            )}
          </div>

          {showAddTeacher && canApproveOrVoid && (
            <form
              onSubmit={handleAddTeacherToRoster}
              className="grid sm:grid-cols-4 gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200"
            >
              <input
                required
                value={newTchName}
                onChange={(e) => setNewTchName(e.target.value)}
                placeholder="Teacher Name *"
                className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
              />
              <select
                value={newTchRole}
                onChange={(e) => setNewTchRole(e.target.value)}
                className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="Government Head Teacher">Government Head Teacher</option>
                <option value="Head Teacher">Head Teacher</option>
                <option value="Teacher / Faculty">Teacher / Faculty</option>
                <option value="Office / Computer Operator">Office / Computer Operator</option>
              </select>
              <input
                type="number"
                required
                min="0"
                value={newTchSalary}
                onChange={(e) => setNewTchSalary(e.target.value)}
                placeholder="Monthly Salary (BDT) *"
                className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-mono"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#1D4ED8] text-white font-bold text-xs py-2.5 px-4 cursor-pointer"
              >
                Save to Payroll
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {teacherRoster.map((tch) => {
              const paidVoucher = paidSalaryByTeacher.get(tch.teacherId);
              return (
                <div
                  key={tch.teacherId}
                  className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-blue-50 text-[#1D4ED8]">
                      {tch.roleTitle}
                    </span>
                    <p className="font-extrabold text-[#0F172A] text-base mt-1">
                      {tch.teacherName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Monthly Salary: ৳{tch.monthlySalary.toLocaleString()}
                      {tch.phone ? ` • ${tch.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {paidVoucher ? (
                      <>
                        <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          Paid ({paidVoucher.date})
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenReceipt(paidVoucher)}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0B2545] cursor-pointer"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={payingTeacherId === tch.teacherId}
                        onClick={() => handlePayTeacherSalary(tch)}
                        className="px-4 py-2 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-400 text-white text-xs font-bold cursor-pointer"
                      >
                        {payingTeacherId === tch.teacherId
                          ? 'Recording...'
                          : `Pay Salary ৳${tch.monthlySalary.toLocaleString()}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SECTION 4: PRINT/CALENDAR ORDERS, TASKS & ADMISSIONS ================= */}
      {section === 'operations' && (
        <div className="space-y-6 min-w-0 no-print">
          <div className="grid lg:grid-cols-12 gap-5 min-w-0">
            {/* Banners, Posters, Leaflets & Annual Calendar Order Tracker */}
            <div className="lg:col-span-7 frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
              <div>
                <h3 className="font-extrabold text-[#0B2545] flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#1D4ED8]" />
                  Banners, Posters, Leaflets & Annual Calendar Orders
                </h3>
                <p className="text-xs text-slate-600">
                  Track printing press orders and automatically post the expense voucher when paid.
                </p>
              </div>

              <form
                onSubmit={handleCreatePrintOrder}
                className="grid sm:grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <select
                  value={prtType}
                  onChange={(e) =>
                    setPrtType(e.target.value as PrintOrderItem['orderType'])
                  }
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="Banner / Poster">Banner / Poster</option>
                  <option value="Leaflets / Flyers">Leaflets / Flyers</option>
                  <option value="Annual Calendar">Annual Calendar</option>
                  <option value="ID Cards & Stationery">ID Cards & Stationery</option>
                </select>
                <input
                  required
                  value={prtTitle}
                  onChange={(e) => setPrtTitle(e.target.value)}
                  placeholder="Item (e.g., 2027 Wall Calendar) *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  value={prtVendor}
                  onChange={(e) => setPrtVendor(e.target.value)}
                  placeholder="Press / Vendor Name *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  value={prtQty}
                  onChange={(e) => setPrtQty(e.target.value)}
                  placeholder="Quantity (e.g., 1,000 pcs) *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="number"
                  required
                  min="0"
                  value={prtCost}
                  onChange={(e) => setPrtCost(e.target.value)}
                  placeholder="Total Cost BDT *"
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-mono"
                />
                <input
                  type="date"
                  value={prtDue}
                  onChange={(e) => setPrtDue(e.target.value)}
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                />
                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
                  <input
                    type="checkbox"
                    checked={prtPayNow}
                    onChange={(e) => setPrtPayNow(e.target.checked)}
                    className="rounded"
                  />
                  Paid cash now (auto-create expense voucher in General Ledger)
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B2545] text-white font-bold text-xs py-2.5 px-4 cursor-pointer"
                >
                  Save Order
                </button>
              </form>

              <div className="space-y-2">
                {printOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    No banner, leaflet, or calendar orders logged yet.
                  </p>
                ) : (
                  printOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#1D4ED8]">
                          {ord.orderType} • {ord.quantity}
                        </span>
                        <p className="font-bold text-sm text-[#0F172A]">{ord.itemTitle}</p>
                        <p className="text-xs text-slate-500">
                          Vendor: {ord.vendorName} • ৳{ord.totalCost.toLocaleString()}
                          {ord.dueDate ? ` • Delivery: ${ord.dueDate}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                            ord.paymentStatus === 'Paid'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {ord.paymentStatus}
                        </span>
                        {ord.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updatePrintOrderStatusAction(ord.id, 'Paid');
                              await onRefresh();
                            }}
                            className="text-xs bg-[#0B2545] text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Office & Administrative Task Board */}
            <div className="lg:col-span-5 frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
              <div>
                <h3 className="font-extrabold text-[#0B2545] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#1D4ED8]" />
                  Office & Operator Task Board
                </h3>
                <p className="text-xs text-slate-600">
                  Assign daily administrative duties and track completion.
                </p>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-2.5">
                <input
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="New task (e.g., Deposit cash at bank)..."
                  className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Computer Operator / Office">
                      Computer Operator / Office
                    </option>
                    <option value="Head Teacher">Head Teacher</option>
                    <option value="Government Head Teacher">Government Head Teacher</option>
                  </select>
                  <select
                    value={taskCategory}
                    onChange={(e) =>
                      setTaskCategory(e.target.value as OfficeTaskItem['category'])
                    }
                    className="rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Computer / Office">Computer / Office</option>
                    <option value="Accounts & Bank">Accounts & Bank</option>
                    <option value="Building Repair">Building Repair</option>
                    <option value="Printing & Calendar">Printing & Calendar</option>
                    <option value="Academic">Academic</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
                >
                  Add Office Task
                </button>
              </form>

              <div className="space-y-2">
                {officeTasks.map((t) => (
                  <label
                    key={t.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer ${
                      t.completed
                        ? 'bg-slate-50 border-slate-200 opacity-65'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={async (e) => {
                        await toggleOfficeTaskAction(t.id, e.target.checked);
                        await onRefresh();
                      }}
                      className="mt-1 rounded"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-bold ${
                          t.completed ? 'line-through text-slate-500' : 'text-[#0F172A]'
                        }`}
                      >
                        {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {t.assignedTo} • {t.category}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Online Admission Approvals */}
          <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
            <h3 className="font-extrabold text-[#0B2545] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1D4ED8]" />
              Online Admission Applications ({applications.length})
            </h3>
            <div className="space-y-2.5">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {app.id}
                    </span>
                    <p className="font-bold text-[#0F172A] text-sm">{app.studentName}</p>
                    <p className="text-xs text-slate-600">
                      {app.classLevel} ({app.residentialType}) • {app.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                      {app.status}
                    </span>
                    {canApproveOrVoid && app.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateAdmission(app.id, 'Approved')}
                        className="text-xs bg-[#1D4ED8] text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                    {canApproveOrVoid && app.status === 'Approved' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateAdmission(app.id, 'Enrolled')}
                        className="text-xs bg-[#0B2545] text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                      >
                        Enroll & Add to Class
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 5: PRINTABLE MONTHLY ACCOUNT STATEMENT ================= */}
      {section === 'monthly-report' && (
        <div className="frosted-card rounded-2xl p-6 sm:p-8 space-y-6 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                {MADRASHA_INFO.nameEn} — Monthly Account Statement
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {MADRASHA_INFO.addressEn} • Statement Month: <strong>{selectedMonth}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer no-print"
            >
              <Printer className="w-4 h-4" />
              Print Monthly Statement
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Opening Balance', val: monthlyReport.openingBalance },
              { label: 'Month Income (+)', val: monthlyReport.monthIncome },
              { label: 'Month Expenses (−)', val: monthlyReport.monthExpense },
              { label: 'Bank Deposits', val: monthlyReport.monthBankDeposits },
              { label: 'Closing Balance', val: monthlyReport.closingBalance },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <span className="text-[11px] font-bold text-slate-500 block">
                  {item.label}
                </span>
                <strong className="text-base sm:text-lg font-extrabold font-mono text-[#0B2545]">
                  ৳{item.val.toLocaleString()}
                </strong>
              </div>
            ))}
          </div>

          {/* Category Summary Table */}
          <div className="space-y-2">
            <h4 className="text-sm font-extrabold text-[#0B2545]">
              Category Summary ({selectedMonth})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-600">
                    <th className="py-2 pr-4">Account Head</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 text-right">Total (BDT)</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.categoryBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-4 text-slate-500">
                        No active transactions recorded in {selectedMonth}.
                      </td>
                    </tr>
                  ) : (
                    monthlyReport.categoryBreakdown.map(([cat, info]) => (
                      <tr key={cat} className="border-b border-slate-200">
                        <td className="py-2 pr-4 font-semibold text-[#0F172A]">{cat}</td>
                        <td className="py-2 pr-4 text-slate-600">{info.type}</td>
                        <td className="py-2 text-right font-mono font-bold">
                          ৳{info.total.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Itemized Vouchers for the Month */}
          <div className="space-y-2">
            <h4 className="text-sm font-extrabold text-[#0B2545]">
              Itemized Vouchers ({monthlyReport.monthEntries.length})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-600">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Voucher</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Particulars</th>
                    <th className="py-2 text-right">Amount (BDT)</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.monthEntries.map((e) => (
                    <tr key={e.id} className="border-b border-slate-100">
                      <td className="py-1.5 pr-3 font-mono">{e.date}</td>
                      <td className="py-1.5 pr-3 font-mono">{e.id}</td>
                      <td className="py-1.5 pr-3">{e.category}</td>
                      <td className="py-1.5 pr-3">{e.description}</td>
                      <td className="py-1.5 text-right font-mono font-bold">
                        {e.type === 'INCOME' ? '+' : e.type === 'BANK_DEPOSIT' ? '→ ' : '−'}৳
                        {e.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formal Signature Blocks for Monthly Closing */}
          <div className="grid grid-cols-3 gap-6 pt-14 text-center text-xs text-slate-700">
            <div className="border-t border-slate-400 pt-2">
              <strong className="block text-[#0B2545]">Prepared By</strong>
              <span>Office Assistant / Computer Operator</span>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <strong className="block text-[#0B2545]">Checked By</strong>
              <span>Head Teacher</span>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <strong className="block text-[#0B2545]">Approved By</strong>
              <span>Government Head Teacher</span>
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 6: AUTHORIZED STAFF ACCESS ================= */}
      {section === 'access' && canApproveOrVoid && <StaffAccessCard />}
    </div>
  );
}

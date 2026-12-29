/* eslint-disable @next/next/no-img-element */
'use client';

import { StaffWorkspace } from '@/components/StaffWorkspace';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileImage,
  GraduationCap,
  Hammer,
  Image as ImageIcon,
  Landmark,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquare,
  Phone,
  PhoneCall,
  Plus,
  Printer,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { authClient } from '@/lib/auth/client';
import { StaffAccessCard, StaffAuthBox } from '@/components/StaffAuthBox';
import {
  addContactAction,
  addLedgerEntryAction,
  checkStaffAuthorization,
  loadStaffWorkspaceAction,
  lookupApplicationsAction,
  lookupStudentProgressAction,
  submitAdmissionAction,
  submitFeedbackAction,
  updateApplicationStatusAction,
  updateStudentProgressAction,
} from '@/app/actions';
import {
  DAILY_SCHEDULES,
  DEPARTMENTS,
  INITIAL_PROGRESS,
  MADRASHA_INFO,
} from '@/data/madrashaData';
import {
  AdmissionStatus,
  ContactRole,
  DepartmentProgram,
  DirectoryContact,
  EnrolledStudentFee,
  OfficeTaskItem,
  PrintOrderItem,
  StaffRole,
  TeacherSalaryRoster,
  FundType,
  LedgerEntry,
  StudentApplication,
  StudentProgressRecord,
  TransactionCategory,
  TransactionType,
} from '@/types/madrasha';

type ActiveTab = 'overview' | 'progress' | 'admissions' | 'directory' | 'accounting';
type GalleryCategory = 'ALL' | 'Classrooms' | "Girls' Section" | '24/7 CCTV';

interface GalleryPhoto {
  src: string;
  category: Exclude<GalleryCategory, 'ALL'>;
  title: string;
  subtitle: string;
}

const CAMPUS_GALLERY: GalleryPhoto[] = [
  {
    src: '/images/classroom.jpg',
    category: 'Classrooms',
    title: 'Classroom Session at Saikat Bhaban',
    subtitle: 'Darul Arkam Madrasha, Purba Madarbari',
  },
  {
    src: '/images/female-classroom.jpg',
    category: "Girls' Section",
    title: "Girls' Classroom Wing",
    subtitle: 'Dedicated learning space with attentive supervision',
  },
  {
    src: '/images/cctv.jpg',
    category: '24/7 CCTV',
    title: '24/7 CCTV Campus Monitoring',
    subtitle: 'Continuous camera coverage across classrooms and corridors',
  },
  {
    src: '/images/classroom-1.jpg',
    category: 'Classrooms',
    title: 'Daily Quran & Board Lesson',
    subtitle: 'Noorani & Bangladesh Madrasah Education Board tracks',
  },
  {
    src: '/images/classroom-2.jpg',
    category: 'Classrooms',
    title: 'Small-Group Instruction',
    subtitle: 'Direct teacher attention for every student',
  },
  {
    src: '/images/female-classroom-2.jpg',
    category: "Girls' Section",
    title: "Girls' Section Study Hour",
    subtitle: 'Structured recitation and core classwork',
  },
  {
    src: '/images/cctv-2.jpg',
    category: '24/7 CCTV',
    title: 'Multi-Floor Security View',
    subtitle: 'Monitored entrances and academic areas',
  },
  {
    src: '/images/classroom-3.jpg',
    category: 'Classrooms',
    title: 'Primary & Noorani Classwork',
    subtitle: 'Own academic building in Purba Madarbari, Chattogram',
  },
  {
    src: '/images/classroom-4.jpg',
    category: 'Classrooms',
    title: 'Guided Reading & Writing',
    subtitle: 'Purified drinking water and power backup in classrooms',
  },
  {
    src: '/images/female-classroom-3.jpg',
    category: "Girls' Section",
    title: "Girls' Classroom Activity",
    subtitle: 'Calm, well-organized learning environment',
  },
  {
    src: '/images/classroom-5.jpg',
    category: 'Classrooms',
    title: 'Exam & Scholarship Preparation',
    subtitle: 'Madrasah Education Board & An-Nabil scholarship coaching',
  },
  {
    src: '/images/cctv-3.jpg',
    category: '24/7 CCTV',
    title: 'Office CCTV Control Screen',
    subtitle: 'Round-the-clock safety oversight during school hours',
  },
];

function formatWhatsAppUrl(phone: string) {
  const digits = phone.replace(/\D/g, '');
  const bdDigits = digits.startsWith('01') ? `88${digits}` : digits;
  return `https://wa.me/${bdDigits}`;
}

function PhotoCard({
  photo,
  onClick,
  className = 'h-56 sm:h-64',
}: {
  photo: GalleryPhoto;
  onClick?: () => void;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full min-w-0 text-left rounded-2xl overflow-hidden group bg-[#0B2545] border border-slate-200/90 shadow-xs cursor-pointer block ${className}`}
    >
      {!missing ? (
        <img
          src={photo.src}
          alt={`${photo.title} — Darul Arkam Madrasha, Chattogram`}
          loading="lazy"
          onError={() => setMissing(true)}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#0B2545] to-[#1E3A8A] flex flex-col items-center justify-center p-5 text-center">
          <ImageIcon className="w-6 h-6 text-blue-200 mb-2" />
          <span className="text-xs text-blue-100 break-all">Photo: {photo.src}</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#07172C]/85 via-[#07172C]/20 to-transparent pointer-events-none" />
      <div className="absolute top-3 left-3">
        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/95 text-[#0B2545] shadow-xs">
          {photo.category}
        </span>
      </div>
      <div className="absolute bottom-3.5 inset-x-3.5 text-white">
        <h3 className="font-bold text-sm sm:text-base leading-snug">{photo.title}</h3>
        <p className="text-xs text-slate-200 mt-0.5 line-clamp-1">{photo.subtitle}</p>
      </div>
    </button>
  );
}

export default function DarulArkamPortal() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showPosterModal, setShowPosterModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [heroPhotoIdx, setHeroPhotoIdx] = useState(0);

  const [scheduleMode, setScheduleMode] = useState<'academic' | 'hifz'>('academic');
  const [selectedProgram, setSelectedProgram] = useState<DepartmentProgram | null>(null);
  const [showCallSheet, setShowCallSheet] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [logoMissing, setLogoMissing] = useState(false);

  // Neon Managed Better Auth Client State
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState('');

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isAuthorizedStaff, setIsAuthorizedStaff] = useState(false);
  const [staffEmail, setStaffEmail] = useState<string | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [enrolledStudents, setEnrolledStudents] = useState<EnrolledStudentFee[]>([]);
  const [teacherRoster, setTeacherRoster] = useState<TeacherSalaryRoster[]>([]);
  const [printOrders, setPrintOrders] = useState<PrintOrderItem[]>([]);
  const [officeTasks, setOfficeTasks] = useState<OfficeTaskItem[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Neon Workspace Data
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [progressRecords, setProgressRecords] =
    useState<StudentProgressRecord[]>(INITIAL_PROGRESS);
  const [contacts, setContacts] = useState<DirectoryContact[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  // Public Student Progress Search
  const [progressQuery, setProgressQuery] = useState('DAM-2026-1042');
  const [matchedProgress, setMatchedProgress] = useState<StudentProgressRecord | null>(
    INITIAL_PROGRESS[1]
  );
  const [progressSearching, setProgressSearching] = useState(false);

  // Teacher Progress Edit State
  const [editStudentId, setEditStudentId] = useState('DAM-2026-1042');
  const [editParas, setEditParas] = useState('14');
  const [editSabaq, setEditSabaq] = useState('');
  const [editNote, setEditNote] = useState('');
  const [progressSavedToast, setProgressSavedToast] = useState(false);

  // Public Admission Form
  const [studentName, setStudentName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0].titleEn);
  const [classLevel, setClassLevel] = useState('Nursery');
  const [residentialType, setResidentialType] =
    useState<StudentApplication['residentialType']>('Morning Shift');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [address, setAddress] = useState('');
  const [submittingAdmission, setSubmittingAdmission] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<StudentApplication | null>(null);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState<StudentApplication[]>([]);

  // Directory State
  const [contactSearch, setContactSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | ContactRole>('ALL');
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRole, setNewContactRole] = useState<ContactRole>('Student & Parent');
  const [newContactDept, setNewContactDept] = useState('');
  const [newContactGuardian, setNewContactGuardian] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactAddress, setNewContactAddress] = useState('');

  // Operator-Friendly Accounting State
  const [txnType, setTxnType] = useState<TransactionType>('INCOME');
  const [txnFund, setTxnFund] = useState<FundType>('General Fund');
  const [txnCategory, setTxnCategory] =
    useState<TransactionCategory>('Teacher Tuition Handover');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnMethod, setTxnMethod] = useState<LedgerEntry['paymentMethod']>('Cash');
  const [savingVoucher, setSavingVoucher] = useState(false);
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | FundType>('ALL');
  const [activeReceipt, setActiveReceipt] = useState<LedgerEntry | null>(null);

  // Feedback State
  const [fbName, setFbName] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSent, setFbSent] = useState(false);

  const refreshStaffWorkspace = useCallback(async () => {
    setStaffLoading(true);
    setDbError(null);
    try {
      const authStatus = await checkStaffAuthorization();
      setIsSignedIn(authStatus.isSignedIn);
      setIsAuthorizedStaff(authStatus.isAuthorizedStaff);
      setStaffEmail(authStatus.email);
      setStaffRole(authStatus.staffRole);

      if (authStatus.isAuthorizedStaff) {
        const workspace = await loadStaffWorkspaceAction();
        setApplications(workspace.applications);
        setContacts(workspace.contacts);
        setLedger(workspace.ledger);
        setEnrolledStudents(workspace.enrolledStudents);
        setTeacherRoster(workspace.teacherRoster);
        setPrintOrders(workspace.printOrders);
        setOfficeTasks(workspace.officeTasks);
        if (workspace.progressRecords.length > 0) {
          setProgressRecords(workspace.progressRecords);
        }
      }
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Database connection error');
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStaffWorkspace();
  }, [refreshStaffWorkspace]);

  useEffect(() => {
    const q = progressQuery.trim();
    if (!q) {
      setMatchedProgress(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setProgressSearching(true);
      try {
        const rec = await lookupStudentProgressAction(q);
        if (!cancelled) setMatchedProgress(rec);
      } catch {
        const fallback =
          INITIAL_PROGRESS.find(
            (r) =>
              r.studentId.toLowerCase() === q.toLowerCase() ||
              r.studentName.toLowerCase().includes(q.toLowerCase())
          ) || null;
        if (!cancelled) setMatchedProgress(fallback);
      } finally {
        if (!cancelled) setProgressSearching(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [progressQuery]);

  useEffect(() => {
    const q = lookupQuery.trim();
    if (!q) {
      setLookupResults([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await lookupApplicationsAction(q);
        if (!cancelled) setLookupResults(res);
      } catch {
        if (!cancelled) setLookupResults([]);
      }
    }, 280);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lookupQuery]);

  function switchTab(tab: ActiveTab) {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function applyQuickPreset(preset: {
    type: TransactionType;
    fund: FundType;
    category: TransactionCategory;
    method: LedgerEntry['paymentMethod'];
    placeholderDesc: string;
  }) {
    setTxnType(preset.type);
    setTxnFund(preset.fund);
    setTxnCategory(preset.category);
    setTxnMethod(preset.method);
    setTxnDesc(preset.placeholderDesc);
  }

  const visibleGallery = useMemo(() => {
    if (galleryFilter === 'ALL') return CAMPUS_GALLERY;
    return CAMPUS_GALLERY.filter((p) => p.category === galleryFilter);
  }, [galleryFilter]);

  const financials = useMemo(() => {
    const calcFund = (fundName: FundType) => {
      const inc = ledger
        .filter((i) => i.fund === fundName && i.type === 'INCOME')
        .reduce((a, b) => a + b.amount, 0);
      const exp = ledger
        .filter((i) => i.fund === fundName && i.type === 'EXPENSE')
        .reduce((a, b) => a + b.amount, 0);
      return { income: inc, expense: exp, balance: inc - exp };
    };
    const general = calcFund('General Fund');
    const zakat = calcFund('Zakat Fund (Restricted)');
    const lillah = calcFund('Lillah / Sadaqah Fund');

    const bankDeposits = ledger
      .filter((i) => i.type === 'BANK_DEPOSIT')
      .reduce((a, b) => a + b.amount, 0);

    const cashIn = ledger
      .filter((i) => i.type === 'INCOME' && i.paymentMethod === 'Cash')
      .reduce((a, b) => a + b.amount, 0);
    const cashOut = ledger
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
  }, [ledger]);

  const zakatComplianceWarning = useMemo(() => {
    if (
      txnType === 'EXPENSE' &&
      txnFund === 'Zakat Fund (Restricted)' &&
      txnCategory !== 'Orphan & Poor Student Aid' &&
      txnCategory !== 'Hifz Food & Welfare'
    ) {
      return 'Restricted Zakat funds are reserved for Orphan & Poor Student Aid. Switch to General Fund for salaries, mason wages, repairs, or banners.';
    }
    return '';
  }, [txnType, txnFund, txnCategory]);

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const roleMatch = roleFilter === 'ALL' || c.role === roleFilter;
      if (!roleMatch) return false;
      if (!contactSearch.trim()) return true;
      const q = contactSearch.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.departmentOrClass.toLowerCase().includes(q)
      );
    });
  }, [contacts, roleFilter, contactSearch]);

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'ALL') return ledger;
    return ledger.filter((entry) => entry.fund === ledgerFilter);
  }, [ledger, ledgerFilter]);

  // Browser-side Neon Managed Better Auth Sign-In & Sign-Up (via /api/auth/[...path])
  async function handleNeonAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthErr('');
    try {
      const res =
        authMode === 'signin'
          ? await authClient.signIn.email({
              email: authEmail.trim(),
              password: authPassword,
            })
          : await authClient.signUp.email({
              name: authName.trim() || 'Madrasha Staff',
              email: authEmail.trim(),
              password: authPassword,
            });

      if (res.error) {
        setAuthErr(res.error.message || 'Could not authenticate. Check email & password.');
      } else {
        setAuthPassword('');
        setShowLoginModal(false);
        await refreshStaffWorkspace();
        if (activeTab === 'overview') {
          switchTab('accounting');
        }
      }
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Authentication request failed');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    setIsSignedIn(false);
    setIsAuthorizedStaff(false);
    setStaffEmail(null);
  }

  async function handleAdmissionSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingAdmission(true);
    setDbError(null);
    try {
      const created = await submitAdmissionAction({
        studentName,
        dateOfBirth,
        department,
        classLevel,
        residentialType,
        guardianName,
        phone,
        guardianEmail,
        address,
      });
      setSubmittedApp(created);
      setStudentName('');
      setDateOfBirth('');
      setGuardianName('');
      setPhone('');
      setGuardianEmail('');
      setAddress('');
      if (isAuthorizedStaff) await refreshStaffWorkspace();
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Could not submit application');
    } finally {
      setSubmittingAdmission(false);
    }
  }

  async function handleTeacherProgressUpdate(e: React.FormEvent) {
    e.preventDefault();
    await updateStudentProgressAction({
      studentId: editStudentId,
      completedParas: Number(editParas) || 0,
      sabaqToday: editSabaq,
      teacherNote: editNote,
    });
    setEditSabaq('');
    setEditNote('');
    setProgressSavedToast(true);
    setTimeout(() => setProgressSavedToast(false), 3000);
    await refreshStaffWorkspace();
    const updated = await lookupStudentProgressAction(editStudentId);
    setMatchedProgress(updated);
    setProgressQuery(editStudentId);
  }

  async function handleUpdateAppStatus(id: string, status: AdmissionStatus) {
    await updateApplicationStatusAction(id, status);
    await refreshStaffWorkspace();
  }

  async function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    await addContactAction({
      name: newContactName,
      role: newContactRole,
      departmentOrClass: newContactDept,
      guardianOrTitle: newContactGuardian,
      phone: newContactPhone,
      address: newContactAddress || 'Chattogram',
    });
    setNewContactName('');
    setNewContactDept('');
    setNewContactGuardian('');
    setNewContactPhone('');
    setNewContactAddress('');
    setShowAddContact(false);
    await refreshStaffWorkspace();
  }

  async function handleAddLedgerEntry(e: React.FormEvent) {
    e.preventDefault();
    if (zakatComplianceWarning) return;
    const numericAmount = Number(txnAmount);
    if (!numericAmount || numericAmount <= 0) return;

    setSavingVoucher(true);
    try {
      const created = await addLedgerEntryAction({
        type: txnType,
        fund: txnFund,
        category: txnCategory,
        description: txnDesc,
        studentOrPayeeId: txnRef || undefined,
        amount: numericAmount,
        paymentMethod: txnMethod,
      });
      setTxnDesc('');
      setTxnRef('');
      setTxnAmount('');
      setActiveReceipt(created);
      await refreshStaffWorkspace();
    } finally {
      setSavingVoucher(false);
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    await submitFeedbackAction({
      authorName: fbName,
      relation: 'Parent',
      message: fbMessage,
    });
    setFbName('');
    setFbMessage('');
    setFbSent(true);
    setTimeout(() => {
      setFbSent(false);
      setShowFeedbackModal(false);
    }, 1800);
  }

  function exportLedgerCSV() {
    const headers = ['Voucher', 'Date', 'Fund', 'Type', 'Category', 'Particulars', 'Method', 'BDT'];
    const rows = ledger.map((r) => [
      r.id,
      r.date,
      `"${r.fund}"`,
      r.type,
      `"${r.category}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      r.paymentMethod,
      r.amount,
    ]);
    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `darul_arkam_monthly_accounts.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const renderAuthFormContent = (title: string) => (
    <StaffAuthBox
      title={title}
      staffLoading={staffLoading}
      isSignedIn={isSignedIn}
      staffEmail={staffEmail}
      onAuthenticated={async () => {
        setShowLoginModal(false);
        await refreshStaffWorkspace();
        if (activeTab === 'overview') {
          switchTab('accounting');
        }
      }}
      onSignOut={handleSignOut}
    />
  );

  const renderNeonAuthGate = (title: string) => (
    <div className="max-w-md w-full mx-auto frosted-card rounded-2xl p-6 sm:p-8 my-8">
      {renderAuthFormContent(title)}
    </div>
  );

  const heroSlides = [CAMPUS_GALLERY[0], CAMPUS_GALLERY[1], CAMPUS_GALLERY[2]];

  return (
    <div className="w-full max-w-full overflow-x-clip min-h-dvh blue-white-canvas flex flex-col pb-24 lg:pb-12">
      {/* Top Royal Blue Bismillah Bar */}
      <div className="w-full bg-[#0B2545] text-white text-xs py-2 px-3.5 sm:px-6 no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 min-w-0">
          <span className="font-bengali font-medium text-blue-100 truncate">
            {MADRASHA_INFO.bismillah}
          </span>
          <span className="text-blue-100 hidden sm:inline shrink-0">
            Saikat Bhaban, Purba Madarbari, Chattogram • Est. 2001
          </span>
          <a
            href="tel:01816802292"
            className="sm:hidden font-mono font-semibold text-white underline shrink-0"
          >
            01816-802292
          </a>
        </div>
      </div>

      {/* Compact Mobile-Safe Sticky Header with Visible Staff Login Button */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200/90 no-print">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <button
            onClick={() => switchTab('overview')}
            className="flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer min-w-0 flex-1"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#0B2545] border-2 border-blue-200 flex items-center justify-center overflow-hidden shrink-0">
              {!logoMissing ? (
                <img
                  src="/images/logo.png"
                  alt="Darul Arkam Madrasha Logo"
                  onError={() => setLogoMissing(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-extrabold text-white tracking-tight">DA</span>
              )}
            </div>
            <div className="min-w-0">
              <span className="block font-extrabold text-sm sm:text-lg text-[#0B2545] leading-tight truncate">
                Darul Arkam Madrasha
              </span>
              <span className="block font-bengali text-[11px] sm:text-xs text-slate-600 font-medium truncate">
                {MADRASHA_INFO.nameBn} • ২০০১
              </span>
            </div>
          </button>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 shrink-0">
            {[
              { id: 'overview' as const, label: 'Campus & Programs' },
              { id: 'progress' as const, label: 'Student Progress' },
              { id: 'admissions' as const, label: 'Admissions' },
              { id: 'directory' as const, label: 'Directory' },
              { id: 'accounting' as const, label: 'Accounts' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0B2545] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B2545]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setShowCallSheet(true)}
              aria-label="Call Madrasha"
              className="p-2.5 sm:px-3 sm:py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0B2545] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#1D4ED8]" />
              <span className="hidden sm:inline">Call</span>
            </button>
            <button
              onClick={() => switchTab('admissions')}
              className="px-3 sm:px-3.5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              Apply
            </button>
            {!isSignedIn ? (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="p-2.5 sm:px-3.5 sm:py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <LogIn className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Staff Login</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                title={`Signed in as ${staffEmail || 'Staff'} — Click to sign out`}
                className="p-2.5 sm:px-3 sm:py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0B2545] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#1D4ED8]" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 max-w-6xl w-full min-w-0 mx-auto px-3.5 sm:px-6 pt-5 sm:pt-10 ${activeReceipt ? "no-print" : ""}`}>
        {dbError && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center justify-between gap-2">
            <span>{dbError}</span>
            <button
              onClick={() => setDbError(null)}
              className="font-bold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ================= TAB 1: CAMPUS & PROGRAMS ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-10 sm:space-y-16 min-w-0">
            <section className="grid lg:grid-cols-12 gap-6 sm:gap-10 items-center min-w-0">
              <div className="lg:col-span-6 space-y-4 sm:space-y-5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">
                    <span className="w-2 h-2 rounded-full bg-[#1D4ED8] shrink-0" />
                    <span className="text-xs font-bold text-[#0B2545] font-bengali">
                      ভর্তি চলছে • Admissions Open
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPosterModal(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] bg-white border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-lg cursor-pointer transition"
                  >
                    <FileImage className="w-3.5 h-3.5" />
                    View Official Notice
                  </button>
                </div>

                <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-[#0B2545] leading-[1.18]">
                  Nursery to Class 5, Najera & Hifzul Quran in Chattogram
                </h1>

                <p className="text-slate-700 text-sm sm:text-lg leading-relaxed">
                  Serving families in Purba Madarbari since 2001. Nursery to Class 3 follows the{' '}
                  <strong className="text-[#0F172A]">Noorani Board</strong> curriculum, and Class 4 to Class 5 follows the{' '}
                  <strong className="text-[#0F172A]">Bangladesh Madrasah Education Board</strong> syllabus inside our own CCTV-monitored academic building.
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-1">
                  <button
                    onClick={() => switchTab('admissions')}
                    className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    Apply for Admission
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => switchTab('progress')}
                    className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-[#0B2545] font-bold text-sm sm:text-base inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    <GraduationCap className="w-5 h-5 text-[#1D4ED8]" />
                    Check Student Progress
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                  {[
                    { value: '2001', label: 'Founded' },
                    { value: '26+ Yrs', label: 'Experience' },
                    { value: '24/7', label: 'CCTV & Power' },
                  ].map((item) => (
                    <div key={item.label} className="frosted-card rounded-xl p-3 sm:p-3.5 min-w-0">
                      <p className="text-base sm:text-xl font-extrabold text-[#0B2545]">
                        {item.value}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-600 font-medium truncate">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-2.5 min-w-0">
                <PhotoCard
                  photo={heroSlides[heroPhotoIdx]}
                  onClick={() => setLightboxIndex(heroPhotoIdx)}
                  className="h-64 sm:h-[380px]"
                />
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { idx: 0, label: 'Classrooms' },
                    { idx: 1, label: "Girls' Wing" },
                    { idx: 2, label: '24/7 CCTV' },
                  ].map((pill) => (
                    <button
                      key={pill.idx}
                      type="button"
                      onClick={() => setHeroPhotoIdx(pill.idx)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold transition cursor-pointer border truncate ${
                        heroPhotoIdx === pill.idx
                          ? 'bg-[#0B2545] text-white border-[#0B2545]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Leadership & Faculty */}
            <section aria-labelledby="leadership-heading" className="space-y-4 sm:space-y-5 min-w-0">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  Leadership & Faculty • পরিচালনা ও শিক্ষকমণ্ডলী
                </p>
                <h2
                  id="leadership-heading"
                  className="text-xl sm:text-3xl font-extrabold text-[#0B2545]"
                >
                  Guided by Dedicated Scholars & Teachers
                </h2>
              </div>

              <div className="grid md:grid-cols-12 gap-4 sm:gap-5 min-w-0">
                <div className="md:col-span-5 frosted-card rounded-2xl overflow-hidden flex flex-col min-w-0">
                  <div className="h-64 sm:h-72 bg-slate-100 overflow-hidden">
                    <img
                      src="/images/head-or-principal-of-madrasha.jpg"
                      alt="Head Teacher of Darul Arkam Madrasha"
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8] border border-blue-100">
                        Government Head Teacher & Head Teacher
                      </span>
                      <h3 className="text-lg font-extrabold text-[#0B2545] mt-2">
                        Academic & Campus Leadership
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                        Leading classroom teaching, monthly accounting oversight, faculty coordination, and campus care at Saikat Bhaban.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Head Teacher Desk</span>
                      <a
                        href="tel:01873636336"
                        className="font-mono font-bold text-[#0B2545] hover:underline"
                      >
                        01873-636336
                      </a>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 frosted-card rounded-2xl overflow-hidden flex flex-col min-w-0">
                  <div className="h-64 sm:h-72 bg-slate-100 overflow-hidden">
                    <img
                      src="/images/teachers.jpg"
                      alt="Faculty and Teachers of Darul Arkam Madrasha"
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8] border border-blue-100">
                        Our Faculty (<span className="font-bengali">শিক্ষকমণ্ডলী</span>)
                      </span>
                      <h3 className="text-lg font-extrabold text-[#0B2545] mt-2">
                        Experienced Hafez, Qari & Board-Trained Teachers
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                        Dedicated educators mentoring Pre-Primary, Primary (Class 1–5), Najera, and Residential Hifzkhana students with personal attention and daily Tarbiyah.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">Office & Hifzkhana Enquiries</span>
                      <a
                        href="tel:01816802292"
                        className="font-mono font-bold text-[#0B2545] hover:underline"
                      >
                        01816-802292
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Academic Departments */}
            <section aria-labelledby="programs-heading" className="space-y-4 sm:space-y-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Academic Departments
                  </p>
                  <h2
                    id="programs-heading"
                    className="text-xl sm:text-3xl font-extrabold text-[#0B2545]"
                  >
                    Programs & Curriculum
                  </h2>
                </div>
                <span className="text-xs text-slate-600">
                  Tap any department for syllabus details & sample fees
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-5 min-w-0">
                {DEPARTMENTS.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedProgram(dept)}
                    className="frosted-card rounded-2xl p-5 sm:p-6 text-left hover:border-blue-400 transition group flex flex-col justify-between gap-4 cursor-pointer min-w-0"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8] border border-blue-100 truncate">
                          {dept.boardBadge}
                        </span>
                        <span className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#0B2545] group-hover:text-white flex items-center justify-center text-slate-700 transition shrink-0">
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] pt-1">
                        {dept.titleEn}
                      </h3>
                      <p className="text-sm font-bengali text-slate-700 font-medium">
                        {dept.titleBn}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed pt-0.5">
                        {dept.boardEn}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 text-xs">
                      <span className="text-slate-600 font-medium truncate">{dept.shiftEn}</span>
                      <span className="font-bold text-[#0B2545] shrink-0">Details →</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 12-Photo Campus Gallery */}
            <section aria-labelledby="gallery-heading" className="space-y-4 sm:space-y-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Campus Tour
                  </p>
                  <h2
                    id="gallery-heading"
                    className="text-xl sm:text-3xl font-extrabold text-[#0B2545]"
                  >
                    Inside Our Academic Building
                  </h2>
                </div>

                <div className="w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar">
                  <div className="flex gap-1.5 pb-1 w-max">
                    {(
                      [
                        { id: 'ALL', label: 'All (12)' },
                        { id: 'Classrooms', label: 'Classrooms (6)' },
                        { id: "Girls' Section", label: "Girls' Wing (3)" },
                        { id: '24/7 CCTV', label: '24/7 CCTV (3)' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setGalleryFilter(cat.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer border ${
                          galleryFilter === cat.id
                            ? 'bg-[#0B2545] text-white border-[#0B2545]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 min-w-0">
                {visibleGallery.map((photo) => {
                  const masterIdx = CAMPUS_GALLERY.findIndex((p) => p.src === photo.src);
                  return (
                    <PhotoCard
                      key={photo.src}
                      photo={photo}
                      onClick={() => setLightboxIndex(masterIdx)}
                      className="h-56 sm:h-64"
                    />
                  );
                })}
              </div>
            </section>

            {/* Daily Class Timetable */}
            <section aria-labelledby="schedule-heading" className="frosted-card rounded-2xl p-4 sm:p-8 space-y-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Class Routine
                  </p>
                  <h2 id="schedule-heading" className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                    Daily Campus Schedule
                  </h2>
                </div>

                <div className="w-full sm:w-auto grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-bold border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setScheduleMode('academic')}
                    className={`px-3 py-2.5 rounded-lg transition cursor-pointer text-center ${
                      scheduleMode === 'academic'
                        ? 'bg-[#0B2545] text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    Nursery – Class 5
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleMode('hifz')}
                    className={`px-3 py-2.5 rounded-lg transition cursor-pointer text-center ${
                      scheduleMode === 'hifz'
                        ? 'bg-[#0B2545] text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    Residential Hifz
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DAILY_SCHEDULES[scheduleMode].map((slot, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 min-w-0"
                  >
                    <span className="inline-block text-xs font-mono font-bold text-[#1D4ED8] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                      {slot.time}
                    </span>
                    <p className="font-bold text-[#0F172A] text-sm leading-snug">
                      {slot.activity}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{slot.focus}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Location & Direct Phone Directory */}
            <section aria-labelledby="contact-heading" className="navy-card text-white rounded-2xl p-5 sm:p-8 grid md:grid-cols-12 gap-5 sm:gap-6 items-center min-w-0">
              <div className="md:col-span-6 space-y-2 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Campus Address & Office Desk
                </p>
                <h2 id="contact-heading" className="text-xl sm:text-2xl font-extrabold text-white">
                  Visit Darul Arkam Madrasha
                </h2>
                <p className="text-sm text-blue-100 flex items-start gap-2 pt-1">
                  <MapPin className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                  <span>
                    {MADRASHA_INFO.addressEn}
                    <span className="block font-bengali text-blue-200 mt-0.5">
                      {MADRASHA_INFO.addressBn}
                    </span>
                  </span>
                </p>
              </div>

              <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {MADRASHA_INFO.contacts.map((c) => (
                  <a
                    key={c.phone}
                    href={`tel:${c.phone.replace(/-/g, '')}`}
                    className="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-3.5 transition flex sm:block items-center justify-between gap-2 min-w-0"
                  >
                    <span className="block text-xs text-blue-200">
                      {c.roleEn} (<span className="font-bengali">{c.roleBn}</span>)
                    </span>
                    <span className="font-mono font-bold text-sm sm:text-base text-white sm:mt-0.5 block shrink-0">
                      {c.phone}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: STUDENT PROGRESS ================= */}
        {activeTab === 'progress' && (
          <div className="space-y-5 sm:space-y-6 min-w-0">
            <div className="frosted-card rounded-2xl p-4 sm:p-8 space-y-4 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Student Records
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                    30-Para Quran & Class Progress
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {progressRecords.slice(0, 2).map((rec) => (
                    <button
                      key={rec.studentId}
                      onClick={() => setProgressQuery(rec.studentId)}
                      className={`text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer border ${
                        progressQuery.toUpperCase() === rec.studentId
                          ? 'bg-[#0B2545] text-white border-[#0B2545]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Sample: {rec.studentName.split(' ')[0]} ({rec.classLevel})
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                <input
                  value={progressQuery}
                  onChange={(e) => setProgressQuery(e.target.value)}
                  placeholder="Student ID (DAM-2026-1042) or Mobile..."
                  className="w-full rounded-xl bg-white border border-slate-300 pl-10 pr-3.5 py-3 text-base text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {progressSearching ? (
              <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
                <span>Looking up student record...</span>
              </div>
            ) : (
              matchedProgress && (
                <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
                  <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
                    <div className="navy-card text-white rounded-2xl p-5 sm:p-8 space-y-5 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold bg-white/15 px-3 py-1 rounded-md text-blue-100">
                            {matchedProgress.studentId}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-extrabold mt-2">
                            {matchedProgress.studentName}
                          </h3>
                          <p className="text-xs text-blue-100 mt-0.5">
                            {matchedProgress.classLevel} • {matchedProgress.department}
                          </p>
                        </div>
                        <div className="bg-white/10 rounded-xl px-3.5 py-2 text-center border border-white/15 shrink-0">
                          <span className="text-[10px] uppercase text-blue-200 block">
                            Attendance
                          </span>
                          <strong className="text-xl sm:text-2xl font-extrabold text-white font-mono">
                            {matchedProgress.attendancePct}%
                          </strong>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-2.5 sm:gap-3">
                        {[
                          { label: 'Current Sabaq', val: matchedProgress.sabaqToday },
                          { label: 'Recent Sabqi', val: matchedProgress.sabqiStatus },
                          { label: 'Amukhata Revision', val: matchedProgress.amukhataStatus },
                        ].map((box) => (
                          <div
                            key={box.label}
                            className="bg-white/10 rounded-xl p-3.5 border border-white/15 min-w-0"
                          >
                            <span className="text-[11px] font-bold text-blue-200">
                              {box.label}
                            </span>
                            <p className="text-xs text-white mt-1 leading-relaxed">{box.val}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-extrabold text-[#0B2545] text-sm sm:text-base">
                          30-Para Completion ({matchedProgress.completedParas} / 30)
                        </h4>
                        <span className="text-xs font-mono font-bold text-[#1D4ED8] bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                          Para {matchedProgress.currentPara}
                        </span>
                      </div>
                      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
                        {Array.from({ length: 30 }, (_, idx) => {
                          const p = idx + 1;
                          const done = p <= matchedProgress.completedParas;
                          const curr = p === matchedProgress.currentPara;
                          return (
                            <div
                              key={p}
                              className={`h-10 rounded-lg flex items-center justify-center font-mono text-xs font-bold border ${
                                done
                                  ? 'bg-[#0B2545] text-white border-[#0B2545]'
                                  : curr
                                  ? 'bg-blue-100 text-[#0B2545] border-[#1D4ED8] ring-2 ring-blue-400'
                                  : 'bg-slate-50 text-slate-500 border-slate-200'
                              }`}
                            >
                              {p}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-5 sm:space-y-6 min-w-0">
                    <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
                      <h4 className="font-extrabold text-[#0B2545]">Subject Evaluations</h4>
                      <div className="space-y-3.5">
                        {matchedProgress.subjects.map((sub, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between gap-2 text-xs font-bold">
                              <span className="text-slate-800 truncate">{sub.subject}</span>
                              <span className="text-[#1D4ED8] shrink-0">{sub.scorePct}%</span>
                            </div>
                            <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${sub.scorePct}%` }}
                                className="h-full bg-[#1D4ED8] rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                        <span className="font-bold text-[#0B2545] block mb-1">
                          Class Teacher Remark ({matchedProgress.updatedAt})
                        </span>
                        {matchedProgress.teacherNote}
                      </div>
                    </div>

                    {isAuthorizedStaff && (
                      <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-3 min-w-0">
                        <h4 className="font-extrabold text-[#0B2545] text-sm">
                          Record Daily Lesson Update
                        </h4>
                        {progressSavedToast && (
                          <p className="text-xs font-bold text-blue-700">Saved to Neon.</p>
                        )}
                        <form onSubmit={handleTeacherProgressUpdate} className="space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={editStudentId}
                              onChange={(e) => setEditStudentId(e.target.value)}
                              className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm"
                            >
                              {progressRecords.map((r) => (
                                <option key={r.studentId} value={r.studentId}>
                                  {r.studentName}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="0"
                              max="30"
                              value={editParas}
                              onChange={(e) => setEditParas(e.target.value)}
                              placeholder="Paras"
                              className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-base font-mono"
                            />
                          </div>
                          <input
                            value={editSabaq}
                            onChange={(e) => setEditSabaq(e.target.value)}
                            placeholder="Today's Sabaq / Lesson..."
                            className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-base"
                          />
                          <input
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            placeholder="Teacher note for guardian..."
                            className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-base"
                          />
                          <button
                            type="submit"
                            className="w-full bg-[#0B2545] text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer"
                          >
                            Save Update
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* ================= TAB 3: ADMISSIONS ================= */}
        {activeTab === 'admissions' && (
          <div className="grid lg:grid-cols-12 gap-5 sm:gap-8 min-w-0">
            <div className="lg:col-span-7 frosted-card rounded-2xl p-4 sm:p-8 space-y-5 min-w-0">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  Online Admission Form • ভর্তি ফরম
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545] mt-0.5">
                  Register a New Student
                </h2>
              </div>

              {submittedApp && (
                <div className="p-4 sm:p-5 rounded-xl bg-[#0B2545] text-white space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-200">
                      Saved to Database
                    </span>
                    <button
                      onClick={() => window.print()}
                      className="text-xs bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Slip
                    </button>
                  </div>
                  <p className="text-base sm:text-lg font-mono font-extrabold text-white break-all">
                    ID: {submittedApp.id}
                  </p>
                  <p className="text-xs text-blue-100">
                    {submittedApp.studentName} • {submittedApp.classLevel} ({submittedApp.residentialType})
                  </p>
                </div>
              )}

              <form onSubmit={handleAdmissionSubmit} className="space-y-4 min-w-0">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Full Name *
                    </label>
                    <input
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Department *
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 px-3 py-3 text-base truncate"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.id} value={d.titleEn}>
                          {d.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Class / Group *
                    </label>
                    <select
                      value={classLevel}
                      onChange={(e) => setClassLevel(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 px-3 py-3 text-base"
                    >
                      {['Nursery', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Najera', 'Hifz Group'].map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Shift / Residence *
                    </label>
                    <select
                      value={residentialType}
                      onChange={(e) =>
                        setResidentialType(
                          e.target.value as StudentApplication['residentialType']
                        )
                      }
                      className="w-full rounded-xl bg-white border border-slate-300 px-3 py-3 text-base"
                    >
                      <option value="Morning Shift">Morning Shift</option>
                      <option value="Day Shift">Day Shift</option>
                      <option value="Non-Residential">Non-Residential</option>
                      <option value="Residential (Hifz)">Residential Hifz</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Parent / Guardian Name *
                    </label>
                    <input
                      required
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Father or Mother Name"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="018XXXXXXXX"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email (Optional — for confirmation slip)
                    </label>
                    <input
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      placeholder="parent@email.com"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Present Address *
                    </label>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Lane, Area, Chattogram"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-3 text-base"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingAdmission}
                  className="w-full bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-400 text-white font-bold py-4 rounded-xl shadow-xs transition cursor-pointer text-base"
                >
                  {submittingAdmission ? 'Submitting...' : 'Submit Admission Form'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-5 min-w-0">
              <div className="frosted-card rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                      Official Circular
                    </p>
                    <h3 className="text-base font-extrabold text-[#0B2545] font-bengali">
                      ভর্তি বিজ্ঞপ্তি • Admission Notice
                    </h3>
                  </div>
                  <a
                    href="/images/admission-advertise.jpg"
                    download="Darul-Arkam-Admission-Notice.jpg"
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-blue-50 text-[#0B2545] border border-blue-200 hover:bg-blue-100 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Save
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPosterModal(true)}
                  className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 cursor-pointer block"
                >
                  <img
                    src="/images/admission-advertise.jpg"
                    alt="Official Admission Notice for Darul Arkam Madrasha"
                    loading="lazy"
                    className="w-full h-auto object-contain"
                  />
                </button>
              </div>

              <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
                <h3 className="text-lg font-extrabold text-[#0B2545]">
                  Check Application Status
                </h3>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Exact ID (DAM-2026-1041) or Mobile..."
                    className="w-full rounded-xl bg-white border border-slate-300 pl-10 pr-4 py-3 text-base"
                  />
                </div>
                {lookupQuery.trim() !== '' && (
                  <div className="space-y-2.5">
                    {lookupResults.length === 0 ? (
                      <p className="text-xs text-slate-600">No matching application found.</p>
                    ) : (
                      lookupResults.map((app) => (
                        <div
                          key={app.id}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-bold text-[#1D4ED8] truncate">
                              {app.id}
                            </p>
                            <p className="font-bold text-[#0F172A] text-sm truncate">
                              {app.studentName}
                            </p>
                            <p className="text-xs text-slate-600">{app.classLevel}</p>
                          </div>
                          <span className="text-xs font-bold px-3 py-1 rounded-md bg-blue-100 text-[#0B2545] shrink-0">
                            {app.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: NEON-PROTECTED CONTACT DIRECTORY ================= */}
        {activeTab === 'directory' && (
          <div className="min-w-0">
            {!isAuthorizedStaff ? (
              renderNeonAuthGate('Staff, Student & Parent Directory')
            ) : (
              <div className="space-y-5 sm:space-y-6 min-w-0">
                <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                      Contact Directory ({filteredContacts.length})
                    </h2>
                    <button
                      onClick={() => setShowAddContact(!showAddContact)}
                      className="px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Contact
                    </button>
                  </div>

                  {showAddContact && (
                    <form
                      onSubmit={handleAddContact}
                      className="grid sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 min-w-0"
                    >
                      <select
                        value={newContactRole}
                        onChange={(e) => setNewContactRole(e.target.value as ContactRole)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base bg-white"
                      >
                        <option value="Student & Parent">Student & Parent</option>
                        <option value="Government Head Teacher">Government Head Teacher</option>
                        <option value="Head Teacher">Head Teacher</option>
                        <option value="Teacher / Faculty">Teacher / Faculty</option>
                        <option value="Office / Computer Operator">
                          Office / Computer Operator
                        </option>
                      </select>
                      <input
                        required
                        value={newContactName}
                        onChange={(e) => setNewContactName(e.target.value)}
                        placeholder="Full Name *"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base bg-white"
                      />
                      <input
                        required
                        value={newContactDept}
                        onChange={(e) => setNewContactDept(e.target.value)}
                        placeholder="Class / Department *"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base bg-white"
                      />
                      <input
                        required
                        value={newContactGuardian}
                        onChange={(e) => setNewContactGuardian(e.target.value)}
                        placeholder="Guardian / Designation *"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base bg-white"
                      />
                      <input
                        required
                        type="tel"
                        value={newContactPhone}
                        onChange={(e) => setNewContactPhone(e.target.value)}
                        placeholder="Phone (018...) *"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base font-mono bg-white"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-[#1D4ED8] text-white font-bold py-2.5 text-sm cursor-pointer"
                      >
                        Save Record
                      </button>
                    </form>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 min-w-0">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        value={contactSearch}
                        onChange={(e) => setContactSearch(e.target.value)}
                        placeholder="Search name, class, or mobile..."
                        className="w-full rounded-xl bg-white border border-slate-300 pl-10 pr-4 py-2.5 text-base"
                      />
                    </div>
                    <div className="w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar">
                      <div className="flex gap-1.5 w-max">
                        {(
                          [
                            'ALL',
                            'Student & Parent',
                            'Government Head Teacher',
                            'Head Teacher',
                            'Teacher / Faculty',
                            'Office / Computer Operator',
                          ] as const
                        ).map((r) => (
                          <button
                            key={r}
                            onClick={() => setRoleFilter(r)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer border ${
                              roleFilter === r
                                ? 'bg-[#0B2545] text-white border-[#0B2545]'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {r === 'ALL' ? 'All' : r}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
                  {filteredContacts.map((c) => (
                    <div
                      key={c.id}
                      className="frosted-card rounded-2xl p-5 flex flex-col justify-between gap-4 min-w-0"
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8] border border-blue-100">
                          {c.role}
                        </span>
                        <h4 className="font-extrabold text-[#0F172A] text-base mt-2.5 truncate">
                          {c.name}
                        </h4>
                        <p className="text-xs font-semibold text-[#0B2545]">
                          {c.departmentOrClass}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">{c.guardianOrTitle}</p>
                        <p className="text-xs font-mono text-slate-500 mt-1">{c.phone}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={`tel:${c.phone.replace(/-/g, '')}`}
                          className="py-2.5 rounded-xl bg-[#0B2545] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call
                        </a>
                        <a
                          href={formatWhatsAppUrl(c.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: OPERATOR-FRIENDLY HALAL ACCOUNTS & OFFICE ================= */}
        {activeTab === 'accounting' && (
          <div className="min-w-0">
            {!isAuthorizedStaff ? (
              renderNeonAuthGate('Madrasha Accounts & Office Portal')
            ) : (
              <StaffWorkspace
                staffEmail={staffEmail}
                staffRole={staffRole}
                applications={applications}
                ledger={ledger}
                enrolledStudents={enrolledStudents}
                teacherRoster={teacherRoster}
                printOrders={printOrders}
                officeTasks={officeTasks}
                onRefresh={refreshStaffWorkspace}
                onOpenReceipt={(entry: LedgerEntry) => setActiveReceipt(entry)}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-6 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 mt-10 text-center sm:text-left no-print">
        <div>
          <strong className="text-[#0B2545]">{MADRASHA_INFO.nameEn}</strong> •{' '}
          {MADRASHA_INFO.addressEn}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setShowFeedbackModal(true)}
            className="font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Suggestions & Feedback
          </button>
          {!isSignedIn && (
            <button
              onClick={() => setShowLoginModal(true)}
              className="font-bold text-[#0B2545] hover:underline cursor-pointer"
            >
              Staff Portal Login
            </button>
          )}
          <span className="font-mono font-semibold text-[#0F172A]">01816-802292</span>
        </div>
      </footer>

      {/* Staff Login Modal (Opens from Top Bar on Any Tab) */}
      {showLoginModal && (
        <div
          onClick={() => setShowLoginModal(false)}
          className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 pb-safe shadow-2xl relative"
          >
            <button
              onClick={() => setShowLoginModal(false)}
              aria-label="Close Login"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderAuthFormContent('Madrasha Staff Sign In')}
          </div>
        </div>
      )}

      {/* Official Admission Notice Fullscreen Viewer */}
      {showPosterModal && (
        <div
          onClick={() => setShowPosterModal(false)}
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-3 sm:p-4 no-print"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-3xl w-full space-y-3">
            <div className="flex items-center justify-between gap-2 text-white px-1">
              <div className="min-w-0">
                <span className="text-xs font-bold text-blue-300 block">
                  Official Admission Notice
                </span>
                <h4 className="font-bold text-sm sm:text-lg font-bengali truncate">
                  দারুল আরকাম মাদ্রাসা • ভর্তি চলছে
                </h4>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="/images/admission-advertise.jpg"
                  download="Darul-Arkam-Admission-Notice.jpg"
                  className="px-3 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </a>
                <button
                  onClick={() => setShowPosterModal(false)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden bg-black border border-white/15 max-h-[75dvh] flex items-center justify-center">
              <img
                src="/images/admission-advertise.jpg"
                alt="Darul Arkam Madrasha Official Admission Notice"
                className="max-h-[75dvh] max-w-full w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-3 sm:p-4 no-print"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-4xl w-full space-y-3">
            <div className="flex items-center justify-between gap-2 text-white px-1">
              <div className="min-w-0">
                <span className="text-xs font-bold text-blue-300 block">
                  {CAMPUS_GALLERY[lightboxIndex].category} ({lightboxIndex + 1} of{' '}
                  {CAMPUS_GALLERY.length})
                </span>
                <h4 className="font-bold text-sm sm:text-lg truncate">
                  {CAMPUS_GALLERY[lightboxIndex].title}
                </h4>
              </div>
              <button
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative rounded-2xl overflow-hidden bg-black border border-white/15 max-h-[72dvh] flex items-center justify-center">
              <img
                src={CAMPUS_GALLERY[lightboxIndex].src}
                alt={CAMPUS_GALLERY[lightboxIndex].title}
                className="max-h-[72dvh] max-w-full w-auto object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + CAMPUS_GALLERY.length) % CAMPUS_GALLERY.length
                  )
                }
                className="absolute left-2.5 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % CAMPUS_GALLERY.length)
                }
                className="absolute right-2.5 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Program Details Drawer */}
      {selectedProgram && (
        <div
          onClick={() => setSelectedProgram(null)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[88dvh] overflow-y-auto p-5 sm:p-7 pb-safe shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8]">
                  {selectedProgram.boardBadge}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0B2545] mt-2">
                  {selectedProgram.titleEn}
                </h3>
                <p className="text-sm font-bengali text-slate-700 font-medium">
                  {selectedProgram.titleBn}
                </p>
              </div>
              <button
                onClick={() => setSelectedProgram(null)}
                className="p-2 rounded-full bg-slate-100 text-slate-700 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{selectedProgram.boardEn}</p>
            <div className="space-y-2">
              {selectedProgram.masteryPillars.map((p, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                  <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <span>{p}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs text-slate-600 block">Sample Admission</span>
                <strong className="text-lg font-extrabold text-[#0F172A]">
                  ৳{selectedProgram.sampleAdmissionFee.toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="text-xs text-slate-600 block">Sample Monthly</span>
                <strong className="text-lg font-extrabold text-[#1D4ED8]">
                  ৳{selectedProgram.sampleMonthlyFee.toLocaleString()}
                </strong>
              </div>
            </div>
            <button
              onClick={() => {
                setDepartment(selectedProgram.titleEn);
                setSelectedProgram(null);
                switchTab('admissions');
              }}
              className="w-full py-3.5 rounded-xl bg-[#0B2545] text-white font-bold text-sm cursor-pointer"
            >
              Register for {selectedProgram.titleEn}
            </button>
          </div>
        </div>
      )}

      {/* Printable Voucher Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 sm:p-6 pb-safe shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-[#0B2545]">{MADRASHA_INFO.nameEn}</h4>
                <p className="text-xs text-slate-500">
                  Voucher {activeReceipt.id} • {activeReceipt.date}
                </p>
              </div>
              <button
                onClick={() => setActiveReceipt(null)}
                className="p-1.5 rounded-full bg-slate-100 no-print cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Fund</span>
                <strong className="text-right">{activeReceipt.fund}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Category</span>
                <strong className="text-right">{activeReceipt.category}</strong>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-600 shrink-0">Particulars</span>
                <strong className="text-right">{activeReceipt.description}</strong>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700">Total (BDT)</span>
              <span className="text-2xl font-extrabold font-mono text-[#0B2545]">
                ৳{activeReceipt.amount.toLocaleString()}
              </span>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full py-3 rounded-xl bg-[#0B2545] text-white font-bold text-sm inline-flex items-center justify-center gap-2 no-print cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Voucher
            </button>
          </div>
        </div>
      )}

      {/* Call Sheet */}
      {showCallSheet && (
        <div
          onClick={() => setShowCallSheet(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-1">
              <h4 className="font-extrabold text-[#0B2545]">Call Madrasha Desk</h4>
              <button
                onClick={() => setShowCallSheet(false)}
                className="p-1.5 rounded-full bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {MADRASHA_INFO.contacts.map((c) => (
              <a
                key={c.phone}
                href={`tel:${c.phone.replace(/-/g, '')}`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 transition"
              >
                <div>
                  <p className="font-bold text-[#0F172A] text-sm">
                    {c.roleEn} (<span className="font-bengali">{c.roleBn}</span>)
                  </p>
                  <p className="font-mono text-xs text-slate-600">{c.phone}</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#0B2545] text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div
          onClick={() => setShowFeedbackModal(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-[#0B2545]">Suggestions & Feedback</h4>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="p-1.5 rounded-full bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {fbSent ? (
              <p className="text-sm font-bold text-[#1D4ED8] py-4 text-center">
                Thank you. Saved & emailed to the office.
              </p>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                <input
                  value={fbName}
                  onChange={(e) => setFbName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
                />
                <textarea
                  rows={3}
                  required
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Write your suggestion..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#0B2545] text-white font-bold text-sm cursor-pointer"
                >
                  Send Feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* High-Contrast Mobile Bottom Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 w-full z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-1.5 pt-1.5 pb-safe no-print shadow-[0_-4px_20px_rgba(11,37,69,0.08)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { id: 'overview' as const, icon: BookOpen, label: 'Campus' },
            { id: 'progress' as const, icon: GraduationCap, label: 'Progress' },
            { id: 'admissions' as const, icon: UserPlus, label: 'Apply' },
            { id: 'directory' as const, icon: Users, label: 'Contacts' },
            { id: 'accounting' as const, icon: Wallet, label: 'Accounts' },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => switchTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[#0B2545] text-white font-bold'
                    : 'text-slate-600 font-medium'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] mt-0.5 truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

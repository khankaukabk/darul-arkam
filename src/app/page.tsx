'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  FileCheck2,
  FileText,
  HeartHandshake,
  Lock,
  MapPin,
  MessageSquarePlus,
  Phone,
  PhoneCall,
  PlusCircle,
  Printer,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  DEPARTMENTS,
  INITIAL_APPLICATIONS,
  INITIAL_CONTACTS,
  INITIAL_FEEDBACK,
  INITIAL_LEDGER,
  MADRASHA_INFO,
} from '@/data/madrashaData';
import {
  AdmissionStatus,
  ContactRole,
  DirectoryContact,
  FeedbackItem,
  FundType,
  LedgerEntry,
  StudentApplication,
  TransactionCategory,
  TransactionType,
} from '@/types/madrasha';

type ActiveTab = 'overview' | 'admissions' | 'directory' | 'accounting';
const STAFF_PIN = '2001';

function formatWhatsAppUrl(phone: string) {
  const digits = phone.replace(/\D/g, '');
  const bdDigits = digits.startsWith('01') ? `88${digits}` : digits;
  return `https://wa.me/${bdDigits}`;
}

export default function DarulArkamUnifiedPortal() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [showCallSheet, setShowCallSheet] = useState(false);

  // Persistent Data
  const [applications, setApplications] = useState<StudentApplication[]>(INITIAL_APPLICATIONS);
  const [contacts, setContacts] = useState<DirectoryContact[]>(INITIAL_CONTACTS);
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [hydrated, setHydrated] = useState(false);

  // Shared Staff PIN Auth (Protects Contact Directory & Halal Accounting)
  const [pinInput, setPinInput] = useState('');
  const [isStaffUnlocked, setIsStaffUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  // Parent Admission Form
  const [studentName, setStudentName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0].titleEn);
  const [classLevel, setClassLevel] = useState('Nursery');
  const [residentialType, setResidentialType] =
    useState<StudentApplication['residentialType']>('Morning Shift');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submittedApp, setSubmittedApp] = useState<StudentApplication | null>(null);
  const [lookupQuery, setLookupQuery] = useState('');

  // Contact Directory Search & Add Form
  const [contactSearch, setContactSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | ContactRole>('ALL');
  const [newContactName, setNewContactName] = useState('');
  const [newContactRole, setNewContactRole] = useState<ContactRole>('Student & Parent');
  const [newContactDept, setNewContactDept] = useState('');
  const [newContactGuardian, setNewContactGuardian] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactAddress, setNewContactAddress] = useState('');

  // Halal Accounting & Smart AI-Ready Parser State
  const [smartNote, setSmartNote] = useState('');
  const [txnType, setTxnType] = useState<TransactionType>('INCOME');
  const [txnFund, setTxnFund] = useState<FundType>('General Fund');
  const [txnCategory, setTxnCategory] = useState<TransactionCategory>('Monthly Tuition');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnMethod, setTxnMethod] = useState<LedgerEntry['paymentMethod']>('Cash');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | FundType>('ALL');
  const [activeReceipt, setActiveReceipt] = useState<LedgerEntry | null>(null);

  // Community Feedback Box
  const [fbName, setFbName] = useState('');
  const [fbRelation, setFbRelation] = useState<FeedbackItem['relation']>('Parent');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSent, setFbSent] = useState(false);

  useEffect(() => {
    const savedApps = localStorage.getItem('dam_apps_v2');
    const savedContacts = localStorage.getItem('dam_contacts_v2');
    const savedLedger = localStorage.getItem('dam_ledger_v2');
    const savedFb = localStorage.getItem('dam_feedback_v2');
    if (savedApps) setApplications(JSON.parse(savedApps));
    if (savedContacts) setContacts(JSON.parse(savedContacts));
    if (savedLedger) setLedger(JSON.parse(savedLedger));
    if (savedFb) setFeedbackList(JSON.parse(savedFb));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_apps_v2', JSON.stringify(applications));
  }, [applications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_contacts_v2', JSON.stringify(contacts));
  }, [contacts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_ledger_v2', JSON.stringify(ledger));
  }, [ledger, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_feedback_v2', JSON.stringify(feedbackList));
  }, [feedbackList, hydrated]);

  function switchTab(tab: ActiveTab) {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // Halal Fund-Segregated Balances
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

    return {
      general,
      zakat,
      lillah,
      totalBalance: general.balance + zakat.balance + lillah.balance,
    };
  }, [ledger]);

  // Sharia / Halal Guardrail Check: Warn if Restricted Zakat is selected for General Overhead
  const zakatComplianceWarning = useMemo(() => {
    if (
      txnType === 'EXPENSE' &&
      txnFund === 'Zakat Fund (Restricted)' &&
      (txnCategory === 'Building & CCTV Security' ||
        txnCategory === 'Utilities & Water Filter' ||
        txnCategory === 'Teacher Payroll')
    ) {
      return 'Halal Accounting Guardrail: Restricted Zakat funds are designated for eligible recipients (Orphan & Poor Student Aid). Switch Fund to "General Fund" or "Lillah / Sadaqah Fund" for overhead/payroll.';
    }
    return '';
  }, [txnType, txnFund, txnCategory]);

  // Smart Quick-Fill Parser (Pre-AI Assistant for Boro Abbu & Staff)
  function handleSmartParse() {
    if (!smartNote.trim()) return;
    const text = smartNote.trim();
    const lower = text.toLowerCase();

    const amtMatch = text.match(/\b(\d{2,7})\b/);
    if (amtMatch) setTxnAmount(amtMatch[1]);

    if (lower.includes('bkash')) setTxnMethod('bKash');
    else if (lower.includes('nagad')) setTxnMethod('Nagad');
    else if (lower.includes('bank')) setTxnMethod('Bank Transfer');
    else setTxnMethod('Cash');

    const idMatch = text.match(/(dam-\d{4}-\d{4})/i);
    if (idMatch) setTxnRef(idMatch[1].toUpperCase());

    if (lower.includes('zakat')) {
      setTxnFund('Zakat Fund (Restricted)');
      if (lower.includes('aid') || lower.includes('orphan') || lower.includes('stipend')) {
        setTxnType('EXPENSE');
        setTxnCategory('Orphan & Poor Student Aid');
      } else {
        setTxnType('INCOME');
        setTxnCategory('Zakat Contribution');
      }
    } else if (lower.includes('lillah') || lower.includes('sadaqah') || lower.includes('donation')) {
      setTxnFund('Lillah / Sadaqah Fund');
      setTxnType('INCOME');
      setTxnCategory('Lillah / Sadaqah');
    } else if (lower.includes('salary') || lower.includes('payroll') || lower.includes('teacher')) {
      setTxnFund('General Fund');
      setTxnType('EXPENSE');
      setTxnCategory('Teacher Payroll');
    } else if (lower.includes('water') || lower.includes('electric') || lower.includes('bill')) {
      setTxnFund('General Fund');
      setTxnType('EXPENSE');
      setTxnCategory('Utilities & Water Filter');
    } else if (lower.includes('admission')) {
      setTxnFund('General Fund');
      setTxnType('INCOME');
      setTxnCategory('Admission Fee');
    } else if (lower.includes('hifz') || lower.includes('boarding')) {
      setTxnFund('General Fund');
      setTxnType('INCOME');
      setTxnCategory('Hifzkhana Boarding');
    } else {
      setTxnFund('General Fund');
      setTxnType('INCOME');
      setTxnCategory('Monthly Tuition');
    }

    setTxnDesc(text);
    setSmartNote('');
  }

  const filteredApplications = useMemo(() => {
    if (!lookupQuery.trim()) return [];
    const q = lookupQuery.trim().toLowerCase();
    return applications.filter(
      (app) =>
        app.id.toLowerCase().includes(q) ||
        app.phone.toLowerCase().includes(q) ||
        app.studentName.toLowerCase().includes(q)
    );
  }, [applications, lookupQuery]);

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const roleMatch = roleFilter === 'ALL' || c.role === roleFilter;
      if (!roleMatch) return false;
      if (!contactSearch.trim()) return true;
      const q = contactSearch.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.departmentOrClass.toLowerCase().includes(q) ||
        c.guardianOrTitle.toLowerCase().includes(q)
      );
    });
  }, [contacts, roleFilter, contactSearch]);

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'ALL') return ledger;
    return ledger.filter((entry) => entry.fund === ledgerFilter);
  }, [ledger, ledgerFilter]);

  function handleAdmissionSubmit(e: React.FormEvent) {
    e.preventDefault();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newApp: StudentApplication = {
      id: `DAM-2026-${randomNum}`,
      studentName,
      dateOfBirth,
      department,
      classLevel,
      residentialType,
      guardianName,
      phone,
      address,
      status: 'Pending',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setApplications((prev) => [newApp, ...prev]);
    setSubmittedApp(newApp);
    setStudentName('');
    setDateOfBirth('');
    setGuardianName('');
    setPhone('');
    setAddress('');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleUnlockStaff(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput === STAFF_PIN) {
      setIsStaffUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Use 2001 for staff access.');
    }
  }

  function updateApplicationStatus(id: string, status: AdmissionStatus) {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== id) return app;
        // Auto-sync newly Enrolled students into the Contact Directory!
        if (status === 'Enrolled') {
          const exists = contacts.some(
            (c) => c.phone === app.phone && c.name === app.studentName
          );
          if (!exists) {
            const newContact: DirectoryContact = {
              id: `DIR-${Math.floor(100 + Math.random() * 900)}`,
              name: app.studentName,
              role: 'Student & Parent',
              departmentOrClass: `${app.classLevel} (${app.residentialType})`,
              guardianOrTitle: `Guardian: ${app.guardianName}`,
              phone: app.phone,
              address: app.address,
            };
            setContacts((prevContacts) => [newContact, ...prevContacts]);
          }
        }
        return { ...app, status };
      })
    );
  }

  function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    const created: DirectoryContact = {
      id: `DIR-${Math.floor(100 + Math.random() * 900)}`,
      name: newContactName,
      role: newContactRole,
      departmentOrClass: newContactDept,
      guardianOrTitle: newContactGuardian,
      phone: newContactPhone,
      address: newContactAddress || 'Chattogram',
    };
    setContacts((prev) => [created, ...prev]);
    setNewContactName('');
    setNewContactDept('');
    setNewContactGuardian('');
    setNewContactPhone('');
    setNewContactAddress('');
  }

  function handleAddLedgerEntry(e: React.FormEvent) {
    e.preventDefault();
    if (zakatComplianceWarning) return;
    const numericAmount = Number(txnAmount);
    if (!numericAmount || numericAmount <= 0) return;

    const newEntry: LedgerEntry = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      type: txnType,
      fund: txnFund,
      category: txnCategory,
      description: txnDesc,
      studentOrPayeeId: txnRef || undefined,
      amount: numericAmount,
      paymentMethod: txnMethod,
    };

    setLedger((prev) => [newEntry, ...prev]);
    setTxnDesc('');
    setTxnRef('');
    setTxnAmount('');
    if (txnType === 'INCOME') {
      setActiveReceipt(newEntry);
    }
  }

  function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    const item: FeedbackItem = {
      id: `FDB-${Math.floor(100 + Math.random() * 900)}`,
      authorName: fbName.trim() || 'Anonymous Well-Wisher',
      relation: fbRelation,
      message: fbMessage.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setFeedbackList((prev) => [item, ...prev]);
    setFbName('');
    setFbMessage('');
    setFbSent(true);
    setTimeout(() => setFbSent(false), 4000);
  }

  function exportLedgerCSV() {
    const headers = ['Voucher_ID', 'Date', 'Fund', 'Type', 'Category', 'Description', 'Ref', 'Method', 'Amount_BDT'];
    const rows = ledger.map((row) => [
      row.id,
      row.date,
      `"${row.fund}"`,
      row.type,
      `"${row.category}"`,
      `"${row.description.replace(/"/g, '""')}"`,
      row.studentOrPayeeId || '',
      row.paymentMethod,
      row.amount,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `darul_arkam_halal_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Reusable Staff PIN Gate for Directory & Accounting Tabs
  const renderStaffPinGate = (featureTitle: string, featureDesc: string) => (
    <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl border-2 border-amber-400 p-6 sm:p-8 shadow-xl text-center space-y-5 my-4">
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl islamic-hero-pattern text-amber-300 mx-auto flex items-center justify-center shadow-md">
        <Lock className="w-7 h-7" />
      </div>
      <div>
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
          Authorized Staff Only
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#043927] mt-1">
          {featureTitle}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {featureDesc} (Starter PIN: <strong>2001</strong>)
        </p>
      </div>
      <form onSubmit={handleUnlockStaff} className="space-y-3">
        <input
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={8}
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
          placeholder="••••"
          className="w-full text-center tracking-[0.5em] text-2xl font-mono rounded-xl border border-slate-300 px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-700"
        />
        {pinError && <p className="text-xs text-red-600 font-semibold">{pinError}</p>}
        <button
          type="submit"
          className="w-full islamic-hero-pattern text-amber-300 font-extrabold py-3.5 rounded-xl shadow-md active:scale-[0.99] transition cursor-pointer text-base"
        >
          Unlock Staff Portal
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      {/* Top Bismillah Ribbon */}
      <div className="bg-[#02261A] text-amber-300 border-b border-amber-500/30 py-2 px-3.5 sm:px-4 no-print sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-bengali font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{MADRASHA_INFO.bismillah}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-emerald-200/90 text-xs">
              Est. 2001 • 26+ Years of Academic Excellence
            </span>
            <button
              onClick={() => setShowCallSheet(true)}
              className="inline-flex items-center gap-1.5 bg-amber-400 active:bg-amber-500 hover:bg-amber-300 text-[#02261A] px-3 py-1 rounded-full text-xs font-extrabold shadow-xs transition cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Call Office
            </button>
          </div>
        </div>
      </div>

      {/* Unified Masthead: Bangla Title + English Subtitle */}
      <header className="islamic-hero-pattern text-white border-b-4 border-amber-400 shadow-lg no-print">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-0.5 sm:p-1 shadow-lg shrink-0">
                <div className="w-full h-full rounded-full bg-[#043927] flex flex-col items-center justify-center text-center border border-amber-300/60">
                  <BookOpen className="w-5 h-5 sm:w-7 sm:h-7 text-amber-300" />
                  <span className="text-[8px] sm:text-[10px] font-extrabold text-amber-200 mt-0.5">
                    EST. 2001
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="bg-gradient-to-r from-red-700 to-rose-600 text-white text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border border-amber-300/60 shadow-xs font-bengali">
                    ভর্তি চলছে • Admissions Open
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-300 font-bengali leading-tight">
                    {MADRASHA_INFO.nameBn}
                  </h1>
                  <span className="text-base sm:text-2xl font-bold text-white">
                    {MADRASHA_INFO.nameEn}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-100 mt-0.5 flex items-start sm:items-center gap-1 leading-snug">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                  <span>
                    {MADRASHA_INFO.addressEn}{' '}
                    <span className="font-bengali text-amber-200/90 hidden sm:inline">
                      ({MADRASHA_INFO.addressBn})
                    </span>
                  </span>
                </p>
              </div>
            </div>

            {/* Desktop Navigation (4 Pillars) */}
            <nav className="hidden lg:flex flex-wrap gap-2">
              {[
                { id: 'overview' as const, icon: BookOpen, label: 'Campus & Programs' },
                { id: 'admissions' as const, icon: UserPlus, label: 'Parent Sign-Up' },
                { id: 'directory' as const, icon: Users, label: 'Contact Directory' },
                { id: 'accounting' as const, icon: Wallet, label: 'Halal Accounting' },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => switchTab(tab.id)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-[#02261A] shadow-lg'
                        : 'bg-[#02261A]/70 text-emerald-100 border border-emerald-700/70 hover:bg-[#02261A]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9">
        {/* ================= TAB 1: CAMPUS & PROGRAMS ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 sm:space-y-12">
            {/* Hero Spotlight */}
            <section className="islamic-hero-pattern rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-white gold-ring grid lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 bg-red-700/95 border border-amber-300/70 px-3.5 py-1.5 rounded-full shadow-md">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0" />
                  <span className="text-xs sm:text-sm font-bold tracking-wide">
                    Nursery to Class 5 & Hifzkhana (<span className="font-bengali">আবাসিক / অনাবাসিক</span>)
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight text-white">
                  26+ Years of Trusted Islamic & General Education in Our Own Academic Building
                </h2>

                <p className="text-emerald-100/95 text-sm sm:text-base leading-relaxed">
                  Nursery to Class 3 follows the <strong>Noorani Board</strong> curriculum, while Class 4 and Class 5 follow the <strong>Bangladesh Madrasah Education Board</strong> curriculum—complete with dedicated coaching for Madrasah Board and An-Nabil Scholarship examinations.
                </p>

                {/* Mobile-First Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    onClick={() => switchTab('admissions')}
                    className="w-full sm:w-auto justify-center bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 active:scale-[0.99] text-[#02261A] font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition cursor-pointer text-base flex items-center gap-2"
                  >
                    <UserPlus className="w-5 h-5" />
                    Online Admission Sign-Up
                  </button>
                  <a
                    href="tel:01816802292"
                    className="w-full sm:w-auto justify-center bg-white/12 active:bg-white/25 border border-white/25 text-white font-bold px-6 py-3.5 rounded-xl transition inline-flex items-center gap-2 text-base"
                  >
                    <Phone className="w-4 h-4 text-amber-300" />
                    Office: 01816-802292
                  </a>
                </div>

                {/* Facility Badges */}
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Camera className="w-5 h-5 text-amber-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200">24/7 CCTV</p>
                    <p className="text-[10px] text-emerald-100 font-bengali">সি.সি. ক্যামেরা</p>
                  </div>
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Droplets className="w-5 h-5 text-sky-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200">Pure Water</p>
                    <p className="text-[10px] text-emerald-100 font-bengali">বিশুদ্ধ পানি</p>
                  </div>
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Zap className="w-5 h-5 text-amber-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200">24/7 Power</p>
                    <p className="text-[10px] text-emerald-100 font-bengali">সার্বক্ষণিক বিদ্যুৎ</p>
                  </div>
                </div>
              </div>

              {/* Right Card: Academic Wings + One-Tap Call Desk */}
              <div className="lg:col-span-5 bg-[#FAF8F2] text-slate-900 rounded-2xl p-4 sm:p-6 shadow-2xl border-2 border-amber-400 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-700">
                      Academic Departments
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#043927]">
                      What Darul Arkam Offers
                    </h3>
                  </div>
                  <Award className="w-6 h-6 text-amber-600" />
                </div>

                <div className="space-y-2">
                  {DEPARTMENTS.map((dept) => (
                    <div
                      key={dept.id}
                      className="rounded-xl border-2 border-red-800/80 bg-white px-3.5 py-2.5"
                    >
                      <p className="font-bold text-[#043927] text-sm">{dept.titleEn}</p>
                      <p className="text-xs text-slate-600 font-bengali">{dept.titleBn}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#043927] text-white rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5" />
                    Direct Phone Directory (Tap to Call)
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {MADRASHA_INFO.contacts.map((c) => (
                      <a
                        key={c.phone}
                        href={`tel:${c.phone.replace(/-/g, '')}`}
                        className="bg-white/10 active:bg-amber-400 active:text-[#02261A] hover:bg-white/15 rounded-lg p-2.5 transition block"
                      >
                        <span className="block text-amber-200 text-[11px]">
                          {c.roleEn} (<span className="font-bengali">{c.roleBn}</span>)
                        </span>
                        <span className="font-mono font-bold text-white text-xs sm:text-sm">
                          {c.phone}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Detailed Program Cards */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Programs & Illustrative Tuition
                  </span>
                  <h3 className="text-xl sm:text-3xl font-extrabold text-[#043927]">
                    Departments & Curriculum Structure
                  </h3>
                </div>
                <span className="text-[11px] sm:text-xs text-slate-500 italic">
                  *Sample BDT (৳) figures—confirm current session fees with the office
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                {DEPARTMENTS.map((dept) => (
                  <div
                    key={dept.id}
                    className="bg-white rounded-2xl border border-emerald-900/15 shadow-sm overflow-hidden flex flex-col justify-between"
                  >
                    <div className="bg-gradient-to-r from-[#043927] to-emerald-800 px-4 sm:px-6 py-3.5 text-white">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base sm:text-lg font-bold text-amber-300">
                          {dept.titleEn}
                        </h4>
                        <span className="text-[11px] font-semibold bg-white/15 px-2.5 py-0.5 rounded-full">
                          {dept.shiftEn}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-100 font-bengali mt-0.5">
                        {dept.titleBn}
                      </p>
                    </div>

                    <div className="p-4 sm:p-6 space-y-4">
                      <p className="text-sm text-slate-700 leading-relaxed">{dept.boardEn}</p>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-[#FAF8F2] border border-amber-500/30 rounded-xl p-3">
                          <span className="text-[11px] text-slate-500 block">
                            Sample Admission
                          </span>
                          <strong className="text-base sm:text-lg font-extrabold text-slate-900">
                            ৳{dept.sampleAdmissionFee.toLocaleString()}
                          </strong>
                        </div>
                        <div className="bg-emerald-50/70 border border-emerald-600/20 rounded-xl p-3">
                          <span className="text-[11px] text-emerald-800 block">
                            Sample Monthly
                          </span>
                          <strong className="text-base sm:text-lg font-extrabold text-[#043927]">
                            ৳{dept.sampleMonthlyFee.toLocaleString()}
                          </strong>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setDepartment(dept.titleEn);
                          switchTab('admissions');
                        }}
                        className="w-full py-3 rounded-xl bg-emerald-900 active:bg-emerald-950 hover:bg-[#043927] text-amber-300 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer"
                      >
                        Register Student for {dept.titleEn} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Campus Highlights + Parent/Staff Feedback Box */}
            <section className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Building2,
                    title: 'Own Academic Building',
                    bn: 'নিজস্ব একাডেমিক ভবনে পাঠদান',
                    desc: 'Permanent campus at Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari.',
                    accent: 'bg-red-50 text-red-700 border-red-200',
                  },
                  {
                    icon: ShieldCheck,
                    title: '24/7 CCTV Surveillance',
                    bn: 'সার্বক্ষণিক সি.সি. ক্যামেরা পর্যবেক্ষণ',
                    desc: 'Continuous security monitoring across entrances, corridors, and classrooms.',
                    accent: 'bg-amber-50 text-amber-800 border-amber-200',
                  },
                  {
                    icon: Droplets,
                    title: 'Purified Water & Power Backup',
                    bn: 'বিশুদ্ধ পানি ও সার্বক্ষণিক বিদ্যুৎ',
                    desc: 'Clean drinking water in every classroom with uninterrupted electricity.',
                    accent: 'bg-sky-50 text-sky-800 border-sky-200',
                  },
                  {
                    icon: Award,
                    title: 'Board & An-Nabil Scholarships',
                    bn: 'মাদ্রাসা বোর্ড ও আন-নাবিল বৃত্তি',
                    desc: 'Targeted preparation for Bangladesh Madrasah Education Board & An-Nabil exams.',
                    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={i}
                      className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs space-y-2"
                    >
                      <div
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-slate-900 text-base">{card.title}</h4>
                      <p className="text-xs font-bengali text-emerald-800 font-semibold">
                        {card.bn}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Community Feedback & Feature Request Box */}
              <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-emerald-900/15 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                    <MessageSquarePlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#043927] text-base sm:text-lg">
                      Parent & Staff Feedback Box
                    </h3>
                    <p className="text-xs text-slate-500">
                      Help us improve Darul Arkam's digital portal—share ideas or requests.
                    </p>
                  </div>
                </div>

                {fbSent && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    JazakAllahu Khairan! Your feedback has been saved for the admin team.
                  </div>
                )}

                <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                    />
                    <select
                      value={fbRelation}
                      onChange={(e) =>
                        setFbRelation(e.target.value as FeedbackItem['relation'])
                      }
                      className="w-full rounded-xl border border-slate-300 px-2.5 py-2.5 text-base bg-white"
                    >
                      <option value="Parent">Parent</option>
                      <option value="Teacher / Staff">Teacher / Staff</option>
                      <option value="Student / Alumni">Student / Alumni</option>
                      <option value="Well-Wisher">Well-Wisher</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                    placeholder="What feature or improvement would make things easier for parents or staff?"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#043927] hover:bg-emerald-900 text-amber-300 font-bold py-3 rounded-xl text-sm transition cursor-pointer"
                  >
                    Submit Feedback
                  </button>
                </form>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: PARENT SIGN-UP & TRACKING ================= */}
        {activeTab === 'admissions' && (
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-emerald-900/15 shadow-md overflow-hidden">
              <div className="islamic-hero-pattern px-5 sm:px-6 py-5 text-white border-b-4 border-amber-400">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Online Student Registration • ভর্তি ফরম
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                  Parent Admission Sign-Up Form
                </h2>
              </div>

              <div className="p-4 sm:p-8">
                {submittedApp && (
                  <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-600 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-950 bg-amber-300 px-3 py-1 rounded-full">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Application Submitted
                      </span>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#043927] text-white px-3.5 py-2 rounded-xl no-print cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print / Save Slip
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2 text-sm text-emerald-950 pt-1">
                      <p>
                        Tracking ID:{' '}
                        <strong className="font-mono text-base bg-white px-2 py-0.5 rounded border">
                          {submittedApp.id}
                        </strong>
                      </p>
                      <p>
                        Student: <strong>{submittedApp.studentName}</strong>
                      </p>
                      <p>
                        Class:{' '}
                        <strong>
                          {submittedApp.classLevel} ({submittedApp.residentialType})
                        </strong>
                      </p>
                      <p>
                        Guardian Phone: <strong>{submittedApp.phone}</strong>
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleAdmissionSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Student Full Name *
                      </label>
                      <input
                        required
                        autoComplete="name"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g., Abdullah Al Mamun"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Department *
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d.id} value={d.titleEn}>
                            {d.titleEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Class / Group *
                      </label>
                      <select
                        value={classLevel}
                        onChange={(e) => setClassLevel(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      >
                        {[
                          'Nursery',
                          'KG',
                          'Class 1',
                          'Class 2',
                          'Class 3',
                          'Class 4',
                          'Class 5',
                          'Najera',
                          'Hifz Group',
                        ].map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Shift / Residence *
                      </label>
                      <select
                        value={residentialType}
                        onChange={(e) =>
                          setResidentialType(
                            e.target.value as StudentApplication['residentialType']
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      >
                        <option value="Morning Shift">Morning Shift</option>
                        <option value="Day Shift">Day Shift</option>
                        <option value="Non-Residential">Non-Residential</option>
                        <option value="Residential (Hifz)">Residential (Hifzkhana)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Parent / Guardian Name *
                      </label>
                      <input
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Father or Mother Name"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Parent Mobile / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="018XXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Present Address *
                    </label>
                    <input
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Lane, Purba Madarbari, Chattogram"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#043927] to-emerald-800 active:scale-[0.99] text-amber-300 font-extrabold py-4 rounded-xl shadow-md transition cursor-pointer text-base"
                  >
                    Submit Application & Generate Tracking ID
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Application Status Tracker */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-emerald-900/15 p-5 sm:p-7 shadow-md space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Application Lookup
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#043927] mt-0.5">
                    Check Admission Status
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Search by Application ID (e.g., <strong>DAM-2026-1041</strong>) or Parent Mobile Number.
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                  <input
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Enter ID or Mobile (018...)"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                {lookupQuery.trim() !== '' && (
                  <div className="space-y-3">
                    {filteredApplications.length === 0 ? (
                      <p className="text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        No application matched “{lookupQuery}”.
                      </p>
                    ) : (
                      filteredApplications.map((app) => (
                        <div
                          key={app.id}
                          className="p-4 rounded-2xl border-2 border-emerald-800/20 bg-[#FAF8F2] space-y-2 text-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-extrabold text-[#043927]">
                              {app.id}
                            </span>
                            <span
                              className={`text-xs font-bold px-3 py-0.5 rounded-full ${
                                app.status === 'Approved' || app.status === 'Enrolled'
                                  ? 'bg-emerald-200 text-emerald-950'
                                  : 'bg-amber-200 text-amber-950'
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900 text-base">{app.studentName}</p>
                          <p className="text-xs text-slate-700">
                            {app.department} • <strong>{app.classLevel}</strong> ({app.residentialType})
                          </p>
                          <p className="text-xs text-slate-500">
                            Guardian: {app.guardianName} ({app.phone})
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="islamic-hero-pattern text-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 gold-ring space-y-3">
                <h4 className="font-bold text-amber-300 text-base">
                  In-Person Verification at Campus
                </h4>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  Visit Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram with 2 passport photos and a birth registration certificate copy.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                  <a
                    href="tel:01816802292"
                    className="bg-white/15 active:bg-amber-400 active:text-[#02261A] px-3 py-2.5 rounded-xl text-center font-bold"
                  >
                    Office: 01816-802292
                  </a>
                  <a
                    href="tel:01828769821"
                    className="bg-white/15 active:bg-amber-400 active:text-[#02261A] px-3 py-2.5 rounded-xl text-center font-bold"
                  >
                    Hifz: 01828-769821
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: STAFF, STUDENT & PARENT DIRECTORY ================= */}
        {activeTab === 'directory' && (
          <div>
            {!isStaffUnlocked ? (
              renderStaffPinGate(
                'Staff, Student & Parent Contact Database',
                'Enter Staff PIN to search verified family & teacher phone numbers or reach out via Call/WhatsApp.'
              )
            ) : (
              <div className="grid lg:grid-cols-12 gap-6 sm:gap-8">
                {/* Searchable Reach-Out Directory */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        Verified Contact Database
                      </span>
                      <h2 className="text-xl font-extrabold text-[#043927]">
                        Students, Parents & Staff ({filteredContacts.length})
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['ALL', 'Student & Parent', 'Teacher / Faculty', 'Administration'] as const).map(
                        (role) => (
                          <button
                            key={role}
                            onClick={() => setRoleFilter(role)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              roleFilter === role
                                ? 'bg-[#043927] text-amber-300'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {role === 'ALL' ? 'All' : role}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      placeholder="Search student, parent, teacher, class, or phone..."
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {filteredContacts.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                                c.role === 'Student & Parent'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : c.role === 'Teacher / Faculty'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-sky-100 text-sky-900'
                              }`}
                            >
                              {c.role}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">{c.id}</span>
                          </div>
                          <h4 className="font-extrabold text-slate-900 text-base pt-0.5">
                            {c.name}
                          </h4>
                          <p className="text-xs font-semibold text-[#043927]">
                            {c.departmentOrClass}
                          </p>
                          <p className="text-xs text-slate-600">{c.guardianOrTitle}</p>
                          <p className="text-[11px] text-slate-500">{c.address}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80">
                          <a
                            href={`tel:${c.phone.replace(/-/g, '')}`}
                            className="bg-[#043927] text-amber-300 font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            Call
                          </a>
                          <a
                            href={formatWhatsAppUrl(c.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                          >
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Staff / Student / Parent Record */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-base flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-700" />
                      Add Contact to Database
                    </h3>
                    <form onSubmit={handleAddContact} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Role Category
                        </label>
                        <select
                          value={newContactRole}
                          onChange={(e) => setNewContactRole(e.target.value as ContactRole)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base bg-white"
                        >
                          <option value="Student & Parent">Student & Parent</option>
                          <option value="Teacher / Faculty">Teacher / Faculty</option>
                          <option value="Administration">Administration</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Full Name (Student or Staff) *
                        </label>
                        <input
                          required
                          value={newContactName}
                          onChange={(e) => setNewContactName(e.target.value)}
                          placeholder="e.g., Hafez Maulana Karim"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Class / Department *
                        </label>
                        <input
                          required
                          value={newContactDept}
                          onChange={(e) => setNewContactDept(e.target.value)}
                          placeholder="e.g., Class 3 or Noorani Faculty"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Parent Name or Designation *
                        </label>
                        <input
                          required
                          value={newContactGuardian}
                          onChange={(e) => setNewContactGuardian(e.target.value)}
                          placeholder="e.g., Guardian: Abdul Hakim"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Mobile / WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          inputMode="tel"
                          required
                          value={newContactPhone}
                          onChange={(e) => setNewContactPhone(e.target.value)}
                          placeholder="018XXXXXXXX"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Area / Address
                        </label>
                        <input
                          value={newContactAddress}
                          onChange={(e) => setNewContactAddress(e.target.value)}
                          placeholder="Purba Madarbari, Chattogram"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-[#043927] text-amber-300 font-extrabold py-3 rounded-xl cursor-pointer text-sm"
                      >
                        Save Contact Record
                      </button>
                    </form>
                  </div>

                  {/* Submitted Parent & Staff Feedback Inbox */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <h3 className="font-extrabold text-[#043927] text-sm uppercase tracking-wider">
                      Community Feedback Inbox ({feedbackList.length})
                    </h3>
                    <div className="space-y-2.5 max-h-64 overflow-y-auto">
                      {feedbackList.map((fb) => (
                        <div
                          key={fb.id}
                          className="p-3 rounded-xl bg-[#FAF8F2] border border-slate-200 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-bold text-emerald-900">
                            <span>
                              {fb.authorName} ({fb.relation})
                            </span>
                            <span className="text-slate-400">{fb.createdAt}</span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{fb.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: HALAL FUND-SEGREGATED ACCOUNTING ================= */}
        {activeTab === 'accounting' && (
          <div>
            {!isStaffUnlocked ? (
              renderStaffPinGate(
                'Halal Fund-Segregated Accounting Suite',
                'Enter Staff PIN to manage General Tuition, Restricted Zakat, Lillah Funds, Receipts, and Admission Approvals.'
              )
            ) : (
              <div className="space-y-6 sm:space-y-8">
                {/* Halal Fund-Segregated KPI Cards (Amanah Separation) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  <div className="bg-white rounded-2xl border-2 border-emerald-700/20 p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-extrabold text-emerald-900">
                      <span>GENERAL TUITION FUND</span>
                      <TrendingUp className="w-4 h-4 text-emerald-700" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1.5 font-mono">
                      ৳{financials.general.balance.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      In: ৳{financials.general.income.toLocaleString()} • Out: ৳
                      {financials.general.expense.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-amber-50/70 rounded-2xl border-2 border-amber-400 p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-extrabold text-amber-950">
                      <span>ZAKAT FUND (RESTRICTED)</span>
                      <HeartHandshake className="w-4 h-4 text-amber-700" />
                    </div>
                    <p className="text-2xl font-extrabold text-amber-950 mt-1.5 font-mono">
                      ৳{financials.zakat.balance.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-amber-900/80 mt-1">
                      Strictly for Eligible Poor & Orphan Aid
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-sky-700/20 p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-extrabold text-sky-900">
                      <span>LILLAH / SADAQAH FUND</span>
                      <TrendingDown className="w-4 h-4 text-sky-700" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1.5 font-mono">
                      ৳{financials.lillah.balance.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Hifzkhana Boarding & Student Welfare
                    </p>
                  </div>

                  <div className="islamic-hero-pattern text-white rounded-2xl p-5 gold-ring">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                      <span>TOTAL TREASURY (ZERO-RIBA)</span>
                      <Wallet className="w-4 h-4 text-amber-300" />
                    </div>
                    <p className="text-2xl font-extrabold text-amber-300 mt-1.5 font-mono">
                      ৳{financials.totalBalance.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-emerald-100 mt-1">
                      Combined Cash, bKash, Nagad & Bank
                    </p>
                  </div>
                </div>

                {/* Voucher Entry + Admission Approvals */}
                <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 no-print">
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-base sm:text-lg flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-700" />
                      Post Halal Accounting Voucher
                    </h3>

                    {/* Smart Quick-Fill Assistant (AI-Ready Workflow) */}
                    <div className="bg-[#FAF8F2] border border-amber-400/70 rounded-xl p-3 space-y-2">
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#043927]">
                        Smart Quick-Fill (Paste bKash SMS or Note)
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={smartNote}
                          onChange={(e) => setSmartNote(e.target.value)}
                          placeholder="e.g., bKash 1500 tuition class 4"
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                        <button
                          type="button"
                          onClick={handleSmartParse}
                          className="bg-amber-400 hover:bg-amber-300 text-[#02261A] font-extrabold text-xs px-3 py-2 rounded-lg shrink-0 cursor-pointer"
                        >
                          Auto-Fill
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleAddLedgerEntry} className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('INCOME');
                            setTxnCategory('Monthly Tuition');
                          }}
                          className={`py-2.5 rounded-xl text-sm font-bold border cursor-pointer ${
                            txnType === 'INCOME'
                              ? 'bg-emerald-900 border-emerald-900 text-amber-300'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          + Income / Donation
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('EXPENSE');
                            setTxnCategory('Teacher Payroll');
                          }}
                          className={`py-2.5 rounded-xl text-sm font-bold border cursor-pointer ${
                            txnType === 'EXPENSE'
                              ? 'bg-rose-700 border-rose-700 text-white'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          − Expense / Aid
                        </button>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Fund Source (Amanah) *
                          </label>
                          <select
                            value={txnFund}
                            onChange={(e) => setTxnFund(e.target.value as FundType)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white"
                          >
                            <option value="General Fund">General Fund</option>
                            <option value="Zakat Fund (Restricted)">
                              Zakat Fund (Restricted)
                            </option>
                            <option value="Lillah / Sadaqah Fund">
                              Lillah / Sadaqah Fund
                            </option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Account Head *
                          </label>
                          <select
                            value={txnCategory}
                            onChange={(e) =>
                              setTxnCategory(e.target.value as TransactionCategory)
                            }
                            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white"
                          >
                            {txnType === 'INCOME' ? (
                              <>
                                <option value="Admission Fee">Admission Fee</option>
                                <option value="Monthly Tuition">Monthly Tuition</option>
                                <option value="Hifzkhana Boarding">Hifzkhana Boarding</option>
                                <option value="Zakat Contribution">Zakat Contribution</option>
                                <option value="Lillah / Sadaqah">Lillah / Sadaqah</option>
                              </>
                            ) : (
                              <>
                                <option value="Orphan & Poor Student Aid">
                                  Orphan & Poor Student Aid
                                </option>
                                <option value="Hifz Food & Welfare">
                                  Hifz Food & Welfare
                                </option>
                                <option value="Teacher Payroll">Teacher Payroll</option>
                                <option value="Utilities & Water Filter">
                                  Utilities & Water Filter
                                </option>
                                <option value="Building & CCTV Security">
                                  Building & CCTV Security
                                </option>
                              </>
                            )}
                          </select>
                        </div>
                      </div>

                      {zakatComplianceWarning && (
                        <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-500 text-xs text-amber-950 font-semibold flex items-start gap-2">
                          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                          <span>{zakatComplianceWarning}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Particulars / Description *
                        </label>
                        <input
                          required
                          value={txnDesc}
                          onChange={(e) => setTxnDesc(e.target.value)}
                          placeholder="e.g., Monthly Fee - Abdullah Class 4"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Student / Donor Ref
                          </label>
                          <input
                            value={txnRef}
                            onChange={(e) => setTxnRef(e.target.value)}
                            placeholder="DAM-2026-XXXX"
                            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Payment Channel
                          </label>
                          <select
                            value={txnMethod}
                            onChange={(e) =>
                              setTxnMethod(
                                e.target.value as LedgerEntry['paymentMethod']
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base bg-white"
                          >
                            <option value="Cash">Cash</option>
                            <option value="bKash">bKash</option>
                            <option value="Nagad">Nagad</option>
                            <option value="Bank Transfer">Bank</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Amount in BDT (৳) *
                        </label>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          required
                          value={txnAmount}
                          onChange={(e) => setTxnAmount(e.target.value)}
                          placeholder="1500"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 font-mono text-base"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={Boolean(zakatComplianceWarning)}
                        className="w-full bg-[#043927] disabled:bg-slate-300 disabled:text-slate-500 active:scale-[0.99] text-amber-300 font-extrabold py-3.5 rounded-xl shadow-sm transition cursor-pointer text-base"
                      >
                        {txnType === 'INCOME'
                          ? 'Post & Open Official Receipt'
                          : 'Post Halal Expense Voucher'}
                      </button>
                    </form>
                  </div>

                  {/* Admission Queue (Auto-syncs Enrolled students to Directory) */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                    <div>
                      <h3 className="font-extrabold text-[#043927] text-base sm:text-lg flex items-center gap-2">
                        <Clock className="w-5 h-5 text-amber-600" />
                        Online Admission Queue ({applications.length})
                      </h3>
                      <p className="text-xs text-slate-500">
                        Clicking <strong>Mark Enrolled</strong> automatically adds the student & parent to the Contact Directory.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {applications.map((app) => (
                        <div
                          key={app.id}
                          className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-extrabold text-[#043927]">
                                {app.id}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                  app.status === 'Approved' || app.status === 'Enrolled'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p className="font-bold text-slate-900 text-sm">{app.studentName}</p>
                            <p className="text-xs text-slate-600">
                              {app.classLevel} ({app.residentialType}) • Guardian: {app.guardianName}
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-none border-slate-200">
                            <a
                              href={`tel:${app.phone.replace(/-/g, '')}`}
                              className="font-mono text-xs font-bold text-emerald-800 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                            >
                              {app.phone}
                            </a>
                            {app.status === 'Pending' && (
                              <button
                                onClick={() => updateApplicationStatus(app.id, 'Approved')}
                                className="text-xs bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg font-bold cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {app.status === 'Approved' && (
                              <button
                                onClick={() => updateApplicationStatus(app.id, 'Enrolled')}
                                className="text-xs bg-[#043927] text-amber-300 px-3.5 py-1.5 rounded-lg font-bold cursor-pointer"
                              >
                                Mark Enrolled
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Halal General Ledger (Filterable by Fund) */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#043927]" />
                      <h3 className="font-extrabold text-[#043927] text-base sm:text-lg">
                        Fund-Segregated Halal Ledger
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 no-print">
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
                          onClick={() => setLedgerFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            ledgerFilter === f
                              ? 'bg-[#043927] text-amber-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {f === 'ALL' ? 'All Funds' : f.replace(' (Restricted)', '')}
                        </button>
                      ))}
                      <button
                        onClick={exportLedgerCSV}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-300 text-[#02261A] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        CSV
                      </button>
                    </div>
                  </div>

                  {/* Mobile Cards (< md) */}
                  <div className="md:hidden space-y-3">
                    {filteredLedger.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-200 p-3.5 bg-[#FAF8F2] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-[#043927] bg-amber-200/70 px-2.5 py-0.5 rounded-full">
                            {entry.fund}
                          </span>
                          <span
                            className={`font-mono font-extrabold text-base ${
                              entry.type === 'INCOME' ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {entry.type === 'INCOME' ? '+' : '−'}৳
                            {entry.amount.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-600">{entry.category}</p>
                        <p className="text-sm font-semibold text-slate-900">
                          {entry.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/70">
                          <span>
                            {entry.id} • {entry.date} • {entry.paymentMethod}
                          </span>
                          <button
                            onClick={() => setActiveReceipt(entry)}
                            className="inline-flex items-center gap-1 font-bold text-[#043927] bg-white border border-slate-300 px-2.5 py-1 rounded-md"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            Voucher
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table (md+) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                          <th className="py-3 pr-3">Voucher</th>
                          <th className="py-3 pr-3">Date</th>
                          <th className="py-3 pr-3">Fund</th>
                          <th className="py-3 pr-3">Head</th>
                          <th className="py-3 pr-3">Particulars</th>
                          <th className="py-3 pr-3">Method</th>
                          <th className="py-3 pr-3 text-right">Amount</th>
                          <th className="py-3 text-right no-print">Slip</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredLedger.map((entry) => (
                          <tr key={entry.id}>
                            <td className="py-3 pr-3 font-mono text-xs font-bold">
                              {entry.id}
                            </td>
                            <td className="py-3 pr-3 text-xs text-slate-600">{entry.date}</td>
                            <td className="py-3 pr-3">
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950">
                                {entry.fund.replace(' (Restricted)', '')}
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-xs font-semibold text-slate-700">
                              {entry.category}
                            </td>
                            <td className="py-3 pr-3 font-medium text-slate-900">
                              {entry.description}
                            </td>
                            <td className="py-3 pr-3 text-xs text-slate-600">
                              {entry.paymentMethod}
                            </td>
                            <td
                              className={`py-3 pr-3 text-right font-mono font-extrabold ${
                                entry.type === 'INCOME'
                                  ? 'text-emerald-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {entry.type === 'INCOME' ? '+' : '−'}৳
                              {entry.amount.toLocaleString()}
                            </td>
                            <td className="py-3 text-right no-print">
                              <button
                                onClick={() => setActiveReceipt(entry)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#043927] hover:underline cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                Print
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Printable Official Voucher Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full border-t-4 sm:border-2 border-amber-400 shadow-2xl overflow-hidden">
            <div className="islamic-hero-pattern text-white px-5 py-4 flex items-center justify-between border-b-2 border-amber-400">
              <div>
                <p className="text-[11px] text-amber-300 font-bengali">
                  {MADRASHA_INFO.bismillah}
                </p>
                <h4 className="font-extrabold text-base sm:text-lg text-white">
                  {MADRASHA_INFO.nameEn} • Official Voucher
                </h4>
              </div>
              <button
                onClick={() => setActiveReceipt(null)}
                className="p-1.5 rounded-lg bg-white/10 text-white no-print cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-4 text-sm pb-safe">
              <div className="flex justify-between border-b pb-3">
                <div>
                  <span className="text-xs text-slate-500 block">Voucher No.</span>
                  <strong className="font-mono text-base">{activeReceipt.id}</strong>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Date</span>
                  <strong>{activeReceipt.date}</strong>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Fund (Amanah):</span>
                  <strong className="text-[#043927]">{activeReceipt.fund}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Account Head:</span>
                  <strong className="text-slate-900">{activeReceipt.category}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 shrink-0">Particulars:</span>
                  <strong className="text-slate-900 text-right">
                    {activeReceipt.description}
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Payment Channel:</span>
                  <strong>{activeReceipt.paymentMethod}</strong>
                </div>
              </div>
              <div className="bg-[#FAF8F2] border border-amber-400 rounded-xl p-4 flex items-center justify-between">
                <span className="font-bold text-[#043927]">Total Amount (BDT)</span>
                <span className="text-2xl font-extrabold font-mono text-[#043927]">
                  ৳{activeReceipt.amount.toLocaleString()}/-
                </span>
              </div>
              <div className="flex gap-3 pt-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="flex-1 bg-[#043927] text-amber-300 font-bold py-3 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="px-5 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick-Call Sheet */}
      {showCallSheet && (
        <div
          onClick={() => setShowCallSheet(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 pb-safe space-y-3 border-t-4 sm:border-2 border-amber-400 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <p className="text-xs font-bold text-emerald-800 uppercase">Direct Hotlines</p>
                <h4 className="text-lg font-extrabold text-[#043927]">
                  Call Darul Arkam Madrasha
                </h4>
              </div>
              <button
                onClick={() => setShowCallSheet(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {MADRASHA_INFO.contacts.map((c) => (
                <a
                  key={c.phone}
                  href={`tel:${c.phone.replace(/-/g, '')}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF8F2] active:bg-emerald-50 border border-slate-200"
                >
                  <div>
                    <p className="font-bold text-[#043927] text-sm">
                      {c.roleEn} (<span className="font-bengali">{c.roleBn}</span>)
                    </p>
                    <p className="font-mono text-sm font-bold text-slate-700">{c.phone}</p>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-[#043927] text-amber-300 flex items-center justify-center">
                    <PhoneCall className="w-4 h-4" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="islamic-hero-pattern text-emerald-100 border-t-4 border-amber-400 py-8 sm:py-10 px-4 mt-8 no-print">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6 sm:gap-8 text-sm">
          <div className="space-y-1.5">
            <h4 className="text-lg font-extrabold text-amber-300 font-bengali">
              {MADRASHA_INFO.nameBn} • {MADRASHA_INFO.nameEn}
            </h4>
            <p className="text-xs text-emerald-100/90">{MADRASHA_INFO.addressEn}</p>
            <p className="text-xs text-amber-200/90 font-bengali">
              {MADRASHA_INFO.addressBn}
            </p>
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-1.5">
              Curriculum & Governance
            </p>
            <p>• Nursery – Class 3: Noorani Board Curriculum</p>
            <p>• Class 4 – Class 5: Bangladesh Madrasah Education Board</p>
            <p>• Amanah-Segregated Zero-Riba Halal Accounting</p>
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-1.5">
              Official Contact Numbers
            </p>
            {MADRASHA_INFO.contacts.map((c) => (
              <p key={c.phone}>
                {c.roleEn} (<span className="font-bengali">{c.roleBn}</span>):{' '}
                <strong className="font-mono text-white">{c.phone}</strong>
              </p>
            ))}
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom App Bar (4 Core Pillars) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#02261A]/95 backdrop-blur-md border-t-2 border-amber-400/80 text-emerald-100 pb-safe no-print shadow-[0_-8px_25px_rgba(0,0,0,0.25)]">
        <div className="grid grid-cols-4 px-1 pt-1.5">
          {[
            { id: 'overview' as const, icon: BookOpen, label: 'Campus' },
            { id: 'admissions' as const, icon: UserPlus, label: 'Admission' },
            { id: 'directory' as const, icon: Users, label: 'Directory' },
            { id: 'accounting' as const, icon: Wallet, label: 'Accounts' },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => switchTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition cursor-pointer ${
                  active ? 'text-amber-300 font-extrabold' : 'text-emerald-200/80'
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full transition ${
                    active ? 'bg-amber-400/20' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

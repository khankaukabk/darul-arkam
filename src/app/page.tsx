'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Camera,
  Clock,
  Download,
  Droplets,
  FileCheck2,
  FileText,
  Globe,
  Lock,
  MapPin,
  Phone,
  PhoneCall,
  PlusCircle,
  Printer,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  DEPARTMENTS,
  INITIAL_APPLICATIONS,
  INITIAL_LEDGER,
  MADRASHA_INFO,
} from '@/data/madrashaData';
import {
  AdmissionStatus,
  Language,
  LedgerEntry,
  StudentApplication,
  TransactionCategory,
  TransactionType,
} from '@/types/madrasha';

type ActiveTab = 'overview' | 'admissions' | 'accounting';
const STAFF_PIN = '2001';

export default function DarulArkamPortal() {
  const [lang, setLang] = useState<Language>('bn');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [showCallSheet, setShowCallSheet] = useState(false);

  const [applications, setApplications] = useState<StudentApplication[]>(INITIAL_APPLICATIONS);
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [hydrated, setHydrated] = useState(false);

  // Admission Form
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

  // Parent Lookup
  const [lookupQuery, setLookupQuery] = useState('');

  // Staff Accounting & Receipt Modal
  const [pinInput, setPinInput] = useState('');
  const [isStaffUnlocked, setIsStaffUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  const [txnType, setTxnType] = useState<TransactionType>('INCOME');
  const [txnCategory, setTxnCategory] = useState<TransactionCategory>('Monthly Tuition');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnMethod, setTxnMethod] = useState<LedgerEntry['paymentMethod']>('Cash');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [activeReceipt, setActiveReceipt] = useState<LedgerEntry | null>(null);

  useEffect(() => {
    const savedApps = localStorage.getItem('dam_applications_v1');
    const savedLedger = localStorage.getItem('dam_ledger_v1');
    if (savedApps) setApplications(JSON.parse(savedApps));
    if (savedLedger) setLedger(JSON.parse(savedLedger));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_applications_v1', JSON.stringify(applications));
  }, [applications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('dam_ledger_v1', JSON.stringify(ledger));
  }, [ledger, hydrated]);

  function switchTab(tab: ActiveTab) {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const financials = useMemo(() => {
    const totalIncome = ledger
      .filter((i) => i.type === 'INCOME')
      .reduce((acc, cur) => acc + cur.amount, 0);
    const totalExpense = ledger
      .filter((i) => i.type === 'EXPENSE')
      .reduce((acc, cur) => acc + cur.amount, 0);

    const byCategory = ledger.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      byCategory,
    };
  }, [ledger]);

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

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'ALL') return ledger;
    return ledger.filter((entry) => entry.type === ledgerFilter);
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

  function handleAddLedgerEntry(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(txnAmount);
    if (!numericAmount || numericAmount <= 0) return;

    const newEntry: LedgerEntry = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      type: txnType,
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

  function updateApplicationStatus(id: string, status: AdmissionStatus) {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
  }

  function exportLedgerCSV() {
    const headers = ['Voucher_ID', 'Date', 'Type', 'Category', 'Description', 'Ref', 'Method', 'Amount_BDT'];
    const rows = ledger.map((row) => [
      row.id,
      row.date,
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
    link.setAttribute('download', `darul_arkam_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      {/* Ornate Bismillah Top Ribbon */}
      <div className="bg-[#02261A] text-amber-300 border-b border-amber-500/30 py-2 px-3.5 sm:px-4 no-print sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-bengali font-semibold tracking-wide truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{MADRASHA_INFO.bismillah}</span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline text-emerald-200/90 text-xs font-bengali">
              স্থাপিত: ২০০১ ইং • সাফল্যের ২৬ বছর পেরিয়ে
            </span>
            <button
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="inline-flex items-center gap-1.5 bg-amber-400 active:bg-amber-500 hover:bg-amber-300 text-[#02261A] px-3 py-1.5 rounded-full text-xs font-extrabold shadow-xs transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>
        </div>
      </div>

      {/* Rich Islamic Geometric Masthead */}
      <header className="islamic-hero-pattern text-white border-b-4 border-amber-400 shadow-lg no-print">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            {/* Crest + Title (Compact & crisp on phones) */}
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
                  <span className="hidden xs:inline-block bg-emerald-900/90 text-amber-300 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-700">
                    26+ Yrs
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-amber-300 drop-shadow-xs font-bengali leading-tight">
                  {lang === 'bn' ? MADRASHA_INFO.nameBn : MADRASHA_INFO.nameEn}
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-0.5 flex items-start sm:items-center gap-1 font-bengali leading-snug">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                  <span>
                    {lang === 'bn' ? MADRASHA_INFO.addressBn : MADRASHA_INFO.addressEn}
                  </span>
                </p>
              </div>
            </div>

            {/* Desktop Navigation Tabs (Hidden on mobile because mobile uses Bottom App Bar) */}
            <nav className="hidden lg:flex flex-wrap gap-2.5">
              {[
                {
                  id: 'overview' as const,
                  icon: BookOpen,
                  labelBn: 'মাদ্রাসা পরিচিতি ও বিভাগ',
                  labelEn: 'Campus & Programs',
                },
                {
                  id: 'admissions' as const,
                  icon: UserPlus,
                  labelBn: 'অনলাইন ভর্তি ও ট্র্যাকিং',
                  labelEn: 'Parent Sign-Up',
                },
                {
                  id: 'accounting' as const,
                  icon: Wallet,
                  labelBn: 'স্টাফ একাউন্টিং প্যানেল',
                  labelEn: 'Staff Accounting',
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => switchTab(tab.id)}
                    className={`px-4 py-3 rounded-xl text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-[#02261A] shadow-lg scale-[1.02]'
                        : 'bg-[#02261A]/70 text-emerald-100 border border-emerald-700/70 hover:bg-[#02261A]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-bengali">
                      {lang === 'bn' ? tab.labelBn : tab.labelEn}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9">
        {/* ================= TAB 1: SHOWCASE ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 sm:space-y-12">
            {/* Banner Spotlight Hero Card */}
            <section className="islamic-hero-pattern rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-white gold-ring grid lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 bg-red-700/95 border border-amber-300/70 px-3.5 py-1.5 rounded-full shadow-md">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0" />
                  <span className="text-xs sm:text-sm font-bold tracking-wide font-bengali">
                    নার্সারি থেকে ৫ম শ্রেণি ও হেফজখানা (আবাসিক / অনাবাসিক)
                  </span>
                </div>

                <h2 className="text-xl sm:text-4xl font-extrabold leading-snug text-white font-bengali">
                  {lang === 'bn'
                    ? 'নিজস্ব একাডেমিক ভবনে নূরানী ও বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড কারিকুলামে পাঠদান'
                    : 'Dual-Board Islamic & General Education in Our Own Secured Academic Building'}
                </h2>

                <p className="text-emerald-100/95 text-sm sm:text-base leading-relaxed font-bengali">
                  {lang === 'bn'
                    ? 'নার্সারি থেকে তৃতীয় শ্রেণি পর্যন্ত নূরানী বোর্ড কারিকুলাম এবং চতুর্থ ও পঞ্চম শ্রেণি বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড কারিকুলামের অন্তর্ভুক্ত। মাদ্রাসা শিক্ষা বোর্ড বৃত্তি ও আন-নাবিল বৃত্তি পরীক্ষার ব্যবস্থা আছে।'
                    : 'Nursery to Class 3 follows the Noorani Board curriculum, and Class 4 to Class 5 follows the Bangladesh Madrasah Education Board curriculum—with dedicated coaching for Board & An-Nabil Scholarship exams.'}
                </p>

                {/* Primary Mobile CTA Buttons (Full-width stack on phone) */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    onClick={() => switchTab('admissions')}
                    className="w-full sm:w-auto justify-center bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 active:scale-[0.99] text-[#02261A] font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition cursor-pointer font-bengali text-base flex items-center gap-2"
                  >
                    <UserPlus className="w-5 h-5" />
                    {lang === 'bn' ? 'অনলাইনে ভর্তির আবেদন করুন' : 'Apply for Admission Online'}
                  </button>
                  <a
                    href="tel:01816802292"
                    className="w-full sm:w-auto justify-center bg-white/12 active:bg-white/25 border border-white/25 text-white font-bold px-6 py-3.5 rounded-xl transition inline-flex items-center gap-2 text-base"
                  >
                    <Phone className="w-4 h-4 text-amber-300" />
                    01816-802292
                  </a>
                </div>

                {/* Highlight Badges from Poster */}
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Camera className="w-5 h-5 text-amber-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200 font-bengali leading-tight">
                      সি.সি. ক্যামেরা
                    </p>
                    <p className="text-[10px] text-emerald-100 hidden sm:block">24/7 CCTV</p>
                  </div>
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Droplets className="w-5 h-5 text-sky-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200 font-bengali leading-tight">
                      বিশুদ্ধ পানি
                    </p>
                    <p className="text-[10px] text-emerald-100 hidden sm:block">RO Purified</p>
                  </div>
                  <div className="bg-white/10 border border-amber-300/30 rounded-xl p-2.5 sm:p-3 text-center sm:text-left">
                    <Zap className="w-5 h-5 text-amber-300 mx-auto sm:mx-0 mb-1" />
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200 font-bengali leading-tight">
                      সার্বক্ষণিক বিদ্যুৎ
                    </p>
                    <p className="text-[10px] text-emerald-100 hidden sm:block">24/7 Power</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Poster-Style Department Stack + Tap-to-Call Directory */}
              <div className="lg:col-span-5 bg-[#FAF8F2] text-slate-900 rounded-2xl p-4 sm:p-6 shadow-2xl border-2 border-amber-400 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-700">
                      Academic Wings
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#043927] font-bengali">
                      আমাদের বিভাগসমূহ
                    </h3>
                  </div>
                  <Award className="w-6 h-6 sm:w-7 sm:h-7 text-amber-600" />
                </div>

                <div className="space-y-2">
                  {[
                    {
                      bn: 'প্রাক প্রাথমিক স্তর: নার্সারি এবং কে জি',
                      sub: 'প্রাতঃ ও দিবা বিভাগ (Morning & Day Shift)',
                    },
                    {
                      bn: 'প্রাথমিক স্তর: ১ম শ্রেণি – ৫ম শ্রেণি',
                      sub: 'নূরানী ও মাদ্রাসা শিক্ষা বোর্ড কারিকুলাম',
                    },
                    {
                      bn: 'হিফযুল কুরআন বিভাগ (হেফজখানা)',
                      sub: 'আবাসিক ও অনাবাসিক (Residential & Day)',
                    },
                    {
                      bn: 'নাজেরা বিভাগ',
                      sub: 'বিশুদ্ধ মাখরাজ ও তাজবীদ ভিত্তিক কুরআন শিক্ষা',
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border-2 border-red-800/80 bg-white px-3.5 py-2.5 shadow-2xs"
                    >
                      <p className="font-bold text-[#043927] text-sm font-bengali">{item.bn}</p>
                      <p className="text-xs text-slate-600 font-bengali">{item.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#043927] text-white rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5" />
                    Tap to Call • সরাসরি কল করুন
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {MADRASHA_INFO.contacts.map((c) => (
                      <a
                        key={c.phone}
                        href={`tel:${c.phone.replace(/-/g, '')}`}
                        className="bg-white/10 active:bg-amber-400 active:text-[#02261A] hover:bg-white/15 rounded-lg p-2.5 transition block"
                      >
                        <span className="block text-amber-200 font-bengali text-[11px]">
                          {lang === 'bn' ? c.roleBn : c.roleEn}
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

            {/* Detailed Departments & Illustrative Fee Structure Cards */}
            <section className="space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Curriculum & Fee Guide
                  </span>
                  <h3 className="text-xl sm:text-3xl font-extrabold text-[#043927] font-bengali">
                    {lang === 'bn'
                      ? 'বিভাগভিত্তিক কারিকুলাম ও সম্ভাব্য ফি কাঠামো'
                      : 'Departments, Curriculum & Sample Fee Table'}
                  </h3>
                </div>
                <span className="text-[11px] sm:text-xs text-slate-500 italic">
                  *Sample BDT (৳) figures—verify current session fees with office
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                {DEPARTMENTS.map((dept) => (
                  <div
                    key={dept.id}
                    className="bg-white rounded-2xl border border-emerald-900/15 shadow-sm overflow-hidden flex flex-col justify-between"
                  >
                    <div className="bg-gradient-to-r from-[#043927] to-emerald-800 px-4 sm:px-6 py-3.5 sm:py-4 text-white flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base sm:text-lg font-bold text-amber-300 font-bengali">
                        {lang === 'bn' ? dept.titleBn : dept.titleEn}
                      </h4>
                      <span className="text-[11px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full font-bengali">
                        {lang === 'bn' ? dept.shiftBn : dept.shiftEn}
                      </span>
                    </div>

                    <div className="p-4 sm:p-6 space-y-4">
                      <p className="text-sm text-slate-700 font-bengali leading-relaxed">
                        {lang === 'bn' ? dept.boardBn : dept.boardEn}
                      </p>

                      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="bg-[#FAF8F2] border border-amber-500/30 rounded-xl p-3">
                          <span className="text-[11px] text-slate-500 block">
                            Est. Admission
                          </span>
                          <strong className="text-base sm:text-lg font-extrabold text-slate-900">
                            ৳{dept.sampleAdmissionFee.toLocaleString()}
                          </strong>
                        </div>
                        <div className="bg-emerald-50/70 border border-emerald-600/20 rounded-xl p-3">
                          <span className="text-[11px] text-emerald-800 block">
                            Est. Monthly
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
                        className="w-full py-3 rounded-xl bg-emerald-900 active:bg-emerald-950 hover:bg-[#043927] text-amber-300 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer font-bengali"
                      >
                        {lang === 'bn'
                          ? 'এই বিভাগে ভর্তির আবেদন করুন →'
                          : 'Apply for This Department →'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Campus Security & Scholarship Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {[
                {
                  icon: Building2,
                  titleBn: 'নিজস্ব একাডেমিক ভবনে পাঠদান',
                  titleEn: 'Own Academic Building',
                  desc: 'Dedicated multi-classroom campus at Saikat Bhaban, Purba Madarbari.',
                  accent: 'bg-red-50 text-red-700 border-red-200',
                },
                {
                  icon: ShieldCheck,
                  titleBn: 'সার্বক্ষণিক সি.সি. ক্যামেরা নিরাপত্তা',
                  titleEn: '24/7 CCTV Surveillance',
                  desc: 'Continuous camera monitoring across classrooms, corridors, and gates.',
                  accent: 'bg-amber-50 text-amber-800 border-amber-200',
                },
                {
                  icon: Droplets,
                  titleBn: 'বিশুদ্ধ পানি ও সার্বক্ষণিক বিদ্যুৎ',
                  titleEn: 'Pure Water & Power Backup',
                  desc: 'Purified drinking water in every classroom plus uninterrupted electricity.',
                  accent: 'bg-sky-50 text-sky-800 border-sky-200',
                },
                {
                  icon: Award,
                  titleBn: 'বোর্ড ও আন-নাবিল বৃত্তি পরীক্ষা',
                  titleEn: 'Scholarship Exam Coaching',
                  desc: 'Preparation for Bangladesh Madrasah Education Board & An-Nabil scholarships.',
                  accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-2xs flex sm:block items-start gap-3.5 sm:space-y-3"
                  >
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center shrink-0 ${card.accent}`}
                    >
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base font-bengali">
                        {lang === 'bn' ? card.titleBn : card.titleEn}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">{card.desc}</p>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* ================= TAB 2: PARENT SIGN-UP & TRACKING ================= */}
        {activeTab === 'admissions' && (
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Mobile-friendly Admission Form (16px text-base inputs prevent iOS Safari zoom) */}
            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-emerald-900/15 shadow-md overflow-hidden">
              <div className="islamic-hero-pattern px-5 sm:px-6 py-5 text-white border-b-4 border-amber-400">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Online Student Registration • ভর্তি ফরম
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5 font-bengali">
                  {lang === 'bn'
                    ? 'অভিভাবক অনলাইন ভর্তি আবেদন ফরম'
                    : 'Parent Online Admission Sign-Up'}
                </h2>
              </div>

              <div className="p-4 sm:p-8">
                {submittedApp && (
                  <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-600 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-950 bg-amber-300 px-3 py-1 rounded-full">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Admission Slip Ready
                      </span>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#043927] text-white px-3.5 py-2 rounded-xl active:scale-95 no-print cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print / Save PDF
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
                        Phone: <strong>{submittedApp.phone}</strong>
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleAdmissionSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        শিক্ষার্থীর পূর্ণ নাম (Student Full Name) *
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
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        জন্ম তারিখ (Date of Birth) *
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
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        বিভাগ (Department) *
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
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        শ্রেণি (Class / Group) *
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
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        শিফট / আবাসন (Shift) *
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
                        <option value="Morning Shift">Morning Shift (প্রাতঃ)</option>
                        <option value="Day Shift">Day Shift (দিবা)</option>
                        <option value="Non-Residential">Non-Residential (অনাবাসিক)</option>
                        <option value="Residential (Hifz)">Residential Hifz (আবাসিক)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        পিতা / অভিভাবকের নাম (Guardian Name) *
                      </label>
                      <input
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Father / Mother Name"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                        মোবাইল নম্বর (Mobile Number) *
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
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 font-bengali">
                      বর্তমান ঠিকানা (Present Address) *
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
                    className="w-full bg-gradient-to-r from-[#043927] to-emerald-800 active:scale-[0.99] text-amber-300 font-extrabold py-4 rounded-xl shadow-md transition cursor-pointer text-base font-bengali"
                  >
                    {lang === 'bn'
                      ? 'ভর্তি আবেদন জমা দিন ও ট্র্যাকিং আইডি নিন'
                      : 'Submit Admission & Get Tracking ID'}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Live Parent Status Lookup */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-emerald-900/15 p-5 sm:p-7 shadow-md space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Parent Tracking Portal
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#043927] mt-0.5 font-bengali">
                    ভর্তি আবেদনের অবস্থা যাচাই করুন
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter Application ID (try <strong>DAM-2026-1041</strong>) or Guardian Mobile Number.
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                  <input
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="ID or Phone (018...)"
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
                <h4 className="font-bold text-amber-300 text-base font-bengali">
                  ভর্তি সংক্রান্ত তথ্যের জন্য সরাসরি কল করুন
                </h4>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram. Bring 2 passport photos & birth certificate copy during campus verification.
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

        {/* ================= TAB 3: STAFF ACCOUNTING SUITE ================= */}
        {activeTab === 'accounting' && (
          <div>
            {!isStaffUnlocked ? (
              <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl border-2 border-amber-400 p-6 sm:p-8 shadow-xl text-center space-y-5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl islamic-hero-pattern text-amber-300 mx-auto flex items-center justify-center shadow-md">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                    Restricted Staff Access
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#043927] mt-1">
                    Staff Accounting & Bursar Suite
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter 4-digit Staff PIN to manage Fee Collection, Receipts, Teacher Payroll, and Admissions. (Demo PIN: <strong>2001</strong>)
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
                    Unlock Accounting Suite
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6 sm:space-y-8">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-6">
                  <div className="islamic-hero-pattern text-white rounded-2xl p-5 sm:p-6 gold-ring sm:order-3">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                      <span>NET FUND BALANCE</span>
                      <Wallet className="w-5 h-5 text-amber-300" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-amber-300 mt-1.5 font-mono">
                      ৳{financials.netBalance.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-emerald-100 mt-1">
                      Live Cash, Mobile Money & Bank Balance
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-2xs sm:order-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>TOTAL INCOME & ZAKAT</span>
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-1.5 font-mono">
                      ৳{financials.totalIncome.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-rose-200 p-5 sm:p-6 shadow-2xs sm:order-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>EXPENSES & PAYROLL</span>
                      <TrendingDown className="w-5 h-5 text-rose-600" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1.5 font-mono">
                      ৳{financials.totalExpense.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Account Head Distribution */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs no-print">
                  <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#043927] mb-3.5">
                    Account Head Distribution (BDT)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.entries(financials.byCategory).map(([cat, amt]) => {
                      const maxVal = Math.max(...Object.values(financials.byCategory), 1);
                      const pct = Math.min(100, Math.round((amt / maxVal) * 100));
                      const isExpense =
                        cat === 'Teacher Payroll' ||
                        cat === 'Utilities & Water Filter' ||
                        cat === 'Building & Security';
                      return (
                        <div key={cat} className="bg-[#FAF8F2] p-3 rounded-xl border border-slate-200/80">
                          <div className="flex justify-between text-xs font-bold mb-1.5">
                            <span className="text-slate-800">{cat}</span>
                            <span className="font-mono text-slate-900">
                              ৳{amt.toLocaleString()}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full ${
                                isExpense ? 'bg-rose-600' : 'bg-emerald-700'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Post Voucher + Admission Approvals */}
                <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 no-print">
                  {/* Mobile-Optimized Voucher Entry */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-base sm:text-lg flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-700" />
                      Post Fee Receipt / Expense
                    </h3>

                    <form onSubmit={handleAddLedgerEntry} className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('INCOME');
                            setTxnCategory('Monthly Tuition');
                          }}
                          className={`py-3 rounded-xl text-sm font-bold border cursor-pointer ${
                            txnType === 'INCOME'
                              ? 'bg-emerald-900 border-emerald-900 text-amber-300'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          + Fee / Zakat
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('EXPENSE');
                            setTxnCategory('Teacher Payroll');
                          }}
                          className={`py-3 rounded-xl text-sm font-bold border cursor-pointer ${
                            txnType === 'EXPENSE'
                              ? 'bg-rose-700 border-rose-700 text-white'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          − Expense / Pay
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Account Head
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
                              <option value="Donation / Zakat">Donation / Zakat</option>
                            </>
                          ) : (
                            <>
                              <option value="Teacher Payroll">Teacher Payroll</option>
                              <option value="Utilities & Water Filter">
                                Utilities & Water Filter
                              </option>
                              <option value="Building & Security">
                                Building & CCTV Security
                              </option>
                            </>
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Particulars / Student Name *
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
                            Student ID / Ref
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
                            Payment Mode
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
                        className="w-full bg-[#043927] active:scale-[0.99] text-amber-300 font-extrabold py-3.5 rounded-xl shadow-sm transition cursor-pointer text-base"
                      >
                        {txnType === 'INCOME'
                          ? 'Save & Open Money Receipt'
                          : 'Save Expense Voucher'}
                      </button>
                    </form>
                  </div>

                  {/* Admission Approvals: Stacked Cards on Phone, Table on Desktop */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-base sm:text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-600" />
                      Admission Sign-Up Queue ({applications.length})
                    </h3>

                    {/* Mobile Cards (< md) */}
                    <div className="md:hidden space-y-3">
                      {applications.map((app) => (
                        <div
                          key={app.id}
                          className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-extrabold text-[#043927]">
                              {app.id}
                            </span>
                            <span
                              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                app.status === 'Approved' || app.status === 'Enrolled'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{app.studentName}</p>
                            <p className="text-xs text-slate-600">
                              {app.classLevel} • {app.residentialType}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                            <a
                              href={`tel:${app.phone.replace(/-/g, '')}`}
                              className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-800"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              {app.phone}
                            </a>
                            <div>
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
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table (md+) */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                            <th className="py-2.5 pr-3">ID</th>
                            <th className="py-2.5 pr-3">Student</th>
                            <th className="py-2.5 pr-3">Class / Shift</th>
                            <th className="py-2.5 pr-3">Phone</th>
                            <th className="py-2.5 pr-3">Status</th>
                            <th className="py-2.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {applications.map((app) => (
                            <tr key={app.id}>
                              <td className="py-3 pr-3 font-mono text-xs font-bold text-[#043927]">
                                {app.id}
                              </td>
                              <td className="py-3 pr-3 font-semibold">{app.studentName}</td>
                              <td className="py-3 pr-3 text-xs text-slate-600">
                                {app.classLevel} • {app.residentialType}
                              </td>
                              <td className="py-3 pr-3 font-mono text-xs">{app.phone}</td>
                              <td className="py-3 pr-3">
                                <span
                                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                    app.status === 'Approved' || app.status === 'Enrolled'
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {app.status}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                {app.status === 'Pending' && (
                                  <button
                                    onClick={() => updateApplicationStatus(app.id, 'Approved')}
                                    className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1 rounded-lg font-bold cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                                {app.status === 'Approved' && (
                                  <button
                                    onClick={() => updateApplicationStatus(app.id, 'Enrolled')}
                                    className="text-xs bg-[#043927] text-amber-300 px-3 py-1 rounded-lg font-bold cursor-pointer"
                                  >
                                    Enroll
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* General Ledger: Mobile Cards on Phone, Table on Desktop */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#043927]" />
                      <h3 className="font-extrabold text-[#043927] text-base sm:text-lg">
                        Official General Ledger
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 no-print">
                      {(['ALL', 'INCOME', 'EXPENSE'] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setLedgerFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            ledgerFilter === f
                              ? 'bg-[#043927] text-amber-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                      <button
                        onClick={exportLedgerCSV}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-300 text-[#02261A] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        CSV
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print
                      </button>
                    </div>
                  </div>

                  {/* Mobile Ledger Cards (< md) */}
                  <div className="md:hidden space-y-3">
                    {filteredLedger.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-200 p-3.5 bg-[#FAF8F2] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              entry.type === 'INCOME'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-rose-100 text-rose-900'
                            }`}
                          >
                            {entry.category}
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
                        <p className="text-sm font-semibold text-slate-900">
                          {entry.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/70">
                          <span>
                            {entry.id} • {entry.date} • {entry.paymentMethod}
                          </span>
                          <button
                            onClick={() => setActiveReceipt(entry)}
                            className="inline-flex items-center gap-1 font-bold text-[#043927] bg-amber-300/60 px-2.5 py-1 rounded-md"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            Receipt
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Ledger Table (md+) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                          <th className="py-3 pr-4">Voucher</th>
                          <th className="py-3 pr-4">Date</th>
                          <th className="py-3 pr-4">Category</th>
                          <th className="py-3 pr-4">Particulars</th>
                          <th className="py-3 pr-4">Method</th>
                          <th className="py-3 pr-4 text-right">Amount (BDT)</th>
                          <th className="py-3 text-right no-print">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredLedger.map((entry) => (
                          <tr key={entry.id}>
                            <td className="py-3 pr-4 font-mono text-xs font-bold">
                              {entry.id}
                            </td>
                            <td className="py-3 pr-4 text-xs text-slate-600">{entry.date}</td>
                            <td className="py-3 pr-4">
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                  entry.type === 'INCOME'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-rose-100 text-rose-900'
                                }`}
                              >
                                {entry.category}
                              </span>
                            </td>
                            <td className="py-3 pr-4 font-medium text-slate-800">
                              {entry.description}
                            </td>
                            <td className="py-3 pr-4 text-xs text-slate-600">
                              {entry.paymentMethod}
                            </td>
                            <td
                              className={`py-3 pr-4 text-right font-mono font-extrabold ${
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
                                Voucher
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

      {/* Printable Official Money Receipt / Voucher Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full border-t-4 sm:border-2 border-amber-400 shadow-2xl overflow-hidden">
            <div className="islamic-hero-pattern text-white px-5 py-4 flex items-center justify-between border-b-2 border-amber-400">
              <div>
                <p className="text-[11px] text-amber-300 font-bengali">
                  {MADRASHA_INFO.bismillah}
                </p>
                <h4 className="font-extrabold text-base sm:text-lg text-white font-bengali">
                  {MADRASHA_INFO.nameBn} • Official Voucher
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
                  <span className="text-slate-500">Reference:</span>
                  <strong className="font-mono">
                    {activeReceipt.studentOrPayeeId || 'N/A'}
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Payment Mode:</span>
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

      {/* Mobile Quick-Call Action Sheet */}
      {showCallSheet && (
        <div
          onClick={() => setShowCallSheet(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end justify-center lg:hidden no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full rounded-t-3xl p-5 pb-safe space-y-3 border-t-4 border-amber-400 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <p className="text-xs font-bold text-emerald-800 uppercase">Direct Call</p>
                <h4 className="text-lg font-extrabold text-[#043927] font-bengali">
                  মাদ্রাসায় সরাসরি কল করুন
                </h4>
              </div>
              <button
                onClick={() => setShowCallSheet(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600"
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
                    <p className="font-bold text-[#043927] font-bengali text-sm">
                      {c.roleBn} ({c.roleEn})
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

      {/* Rich Banner-Matched Footer */}
      <footer className="islamic-hero-pattern text-emerald-100 border-t-4 border-amber-400 py-8 sm:py-10 px-4 mt-8 no-print">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6 sm:gap-8 text-sm">
          <div className="space-y-1.5">
            <h4 className="text-lg sm:text-xl font-extrabold text-amber-300 font-bengali">
              {MADRASHA_INFO.nameBn}
            </h4>
            <p className="text-xs text-emerald-100/90 font-bengali">
              {MADRASHA_INFO.addressBn}
            </p>
            <p className="text-xs text-amber-200/90 pt-1 font-bengali">
              স্থাপিত: ২০০১ ইং • সাফল্যের ২৬ বছর পেরিয়ে
            </p>
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-1.5">
              Academic Boards
            </p>
            <p>• Nursery – Class 3: Noorani Board Curriculum</p>
            <p>• Class 4 – Class 5: Bangladesh Madrasah Education Board</p>
            <p>• Residential & Non-Residential Hifzkhana & Najera</p>
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-1.5">
              Official Contact Numbers
            </p>
            {MADRASHA_INFO.contacts.map((c) => (
              <p key={c.phone} className="font-bengali">
                {c.roleBn} ({c.roleEn}): <strong className="font-mono text-white">{c.phone}</strong>
              </p>
            ))}
          </div>
        </div>
      </footer>

      {/* Sticky Native-Style Bottom App Navigation Bar (Phones & Tablets < lg) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#02261A]/95 backdrop-blur-md border-t-2 border-amber-400/80 text-emerald-100 pb-safe no-print shadow-[0_-8px_25px_rgba(0,0,0,0.25)]">
        <div className="grid grid-cols-4 px-1 pt-1.5">
          {[
            {
              id: 'overview' as const,
              icon: BookOpen,
              bn: 'বিভাগসমূহ',
              en: 'Campus',
            },
            {
              id: 'admissions' as const,
              icon: UserPlus,
              bn: 'ভর্তি ফরম',
              en: 'Admission',
            },
            {
              id: 'accounting' as const,
              icon: Wallet,
              bn: 'একাউন্টিং',
              en: 'Staff',
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => switchTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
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
                <span className="text-[11px] mt-0.5 font-bengali">
                  {lang === 'bn' ? item.bn : item.en}
                </span>
              </button>
            );
          })}

          {/* 4th Thumb Button: Instant Direct Call Sheet */}
          <button
            onClick={() => setShowCallSheet(true)}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl text-amber-300"
          >
            <div className="px-3 py-1 rounded-full bg-red-700/90 text-white shadow-xs">
              <PhoneCall className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 font-bold font-bengali">
              {lang === 'bn' ? 'কল করুন' : 'Call Now'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}

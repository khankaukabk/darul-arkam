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
  Globe,
  Lock,
  MapPin,
  Phone,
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
  const [lang, setLang] = useState<Language>('bn'); // Default to bilingual/Bengali-first warmth like banner
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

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
    <div className="min-h-screen flex flex-col">
      {/* Ornate Bismillah Top Ribbon */}
      <div className="bg-[#02261A] text-amber-300 border-b border-amber-500/30 py-2 px-4 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-bengali font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{MADRASHA_INFO.bismillah}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-emerald-200/90 text-xs">
              স্থাপিত: ২০০১ ইং • সাফল্যের ২৬ বছর পেরিয়ে
            </span>
            <button
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#02261A] px-3.5 py-1 rounded-full text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>
        </div>
      </div>

      {/* Rich Islamic Geometric Masthead */}
      <header className="islamic-hero-pattern text-white border-b-4 border-amber-400 shadow-xl no-print">
        <div className="max-w-7xl mx-auto px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Crest + Title */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-1 shadow-lg shrink-0">
                <div className="w-full h-full rounded-full bg-[#043927] flex flex-col items-center justify-center text-center border border-amber-300/60">
                  <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300" />
                  <span className="text-[9px] sm:text-[10px] font-bold text-amber-200 mt-0.5">
                    EST. 2001
                  </span>
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="bg-gradient-to-r from-red-700 to-rose-600 text-white text-xs font-bold px-3 py-0.5 rounded-full border border-amber-300/60 shadow-sm font-bengali">
                    ভর্তি চলছে • Admissions Open
                  </span>
                  <span className="bg-emerald-900/90 text-amber-300 text-xs font-semibold px-3 py-0.5 rounded-full border border-emerald-700">
                    26+ Years of Success
                  </span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-amber-300 drop-shadow-sm font-bengali">
                  {lang === 'bn' ? MADRASHA_INFO.nameBn : MADRASHA_INFO.nameEn}
                </h1>
                <p className="text-xs sm:text-base text-emerald-100 mt-1 flex items-center gap-1.5 font-bengali">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  {lang === 'bn' ? MADRASHA_INFO.addressBn : MADRASHA_INFO.addressEn}
                </p>
              </div>
            </div>

            {/* Ornate Navigation Tabs */}
            <nav className="flex flex-wrap gap-2.5">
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
                    onClick={() => setActiveTab(tab.id)}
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* ================= TAB 1: SHOWCASE ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-12">
            {/* Banner Spotlight Hero Card */}
            <section className="islamic-hero-pattern rounded-3xl p-6 sm:p-10 text-white gold-ring grid lg:grid-cols-12 gap-8 items-center relative overflow-hidden">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 bg-red-700/95 border border-amber-300/70 px-4 py-1.5 rounded-full shadow-md">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse" />
                  <span className="text-xs sm:text-sm font-bold tracking-wide font-bengali">
                    নার্সারি থেকে ৫ম শ্রেণি ও হেফজখানা (আবাসিক / অনাবাসিক)
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-extrabold leading-snug text-white font-bengali">
                  {lang === 'bn'
                    ? 'নিজস্ব একাডেমিক ভবনে নূরানী ও বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড কারিকুলামে পাঠদান'
                    : 'Dual-Board Islamic & General Education in Our Own Secured Academic Building'}
                </h2>

                <p className="text-emerald-100/95 text-sm sm:text-base leading-relaxed font-bengali">
                  {lang === 'bn'
                    ? 'নার্সারি থেকে তৃতীয় শ্রেণি পর্যন্ত নূরানী বোর্ড কারিকুলামের অন্তর্ভুক্ত এবং চতুর্থ ও পঞ্চম শ্রেণি বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড কারিকুলামের অন্তর্ভুক্ত। মাদ্রাসা শিক্ষা বোর্ড বৃত্তি ও আন-নাবিল বৃত্তি পরীক্ষার বিশেষ ব্যবস্থা রয়েছে।'
                    : 'Nursery to Class 3 follows the Noorani Board curriculum, and Class 4 to Class 5 follows the Bangladesh Madrasah Education Board curriculum—with dedicated preparation for Madrasah Board & An-Nabil Scholarship exams.'}
                </p>

                {/* Highlight Badges from Poster */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  <div className="bg-white/10 backdrop-blur-sm border border-amber-300/30 rounded-xl p-3">
                    <Camera className="w-5 h-5 text-amber-300 mb-1" />
                    <p className="text-xs font-bold text-amber-200 font-bengali">
                      সি.সি. ক্যামেরা নিরাপত্তা
                    </p>
                    <p className="text-[11px] text-emerald-100">24/7 CCTV Monitored</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-amber-300/30 rounded-xl p-3">
                    <Droplets className="w-5 h-5 text-sky-300 mb-1" />
                    <p className="text-xs font-bold text-amber-200 font-bengali">
                      প্রতি ক্লাসে বিশুদ্ধ পানি
                    </p>
                    <p className="text-[11px] text-emerald-100">RO Purified Water</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-amber-300/30 rounded-xl p-3 col-span-2 sm:col-span-1">
                    <Zap className="w-5 h-5 text-amber-300 mb-1" />
                    <p className="text-xs font-bold text-amber-200 font-bengali">
                      সার্বক্ষণিক বিদ্যুৎ ব্যবস্থা
                    </p>
                    <p className="text-[11px] text-emerald-100">24/7 Power Backup</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('admissions')}
                    className="bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-[#02261A] font-extrabold px-7 py-3.5 rounded-xl shadow-lg transition cursor-pointer font-bengali"
                  >
                    {lang === 'bn' ? 'অনলাইনে ভর্তির আবেদন করুন →' : 'Start Parent Sign-Up →'}
                  </button>
                  <a
                    href="tel:01816802292"
                    className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold px-6 py-3.5 rounded-xl transition inline-flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-amber-300" />
                    01816-802292
                  </a>
                </div>
              </div>

              {/* Right Column: Poster-Style Department Stack + Official Directory */}
              <div className="lg:col-span-5 bg-[#FAF8F2] text-slate-900 rounded-2xl p-5 sm:p-6 shadow-2xl border-2 border-amber-400 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-red-700">
                      Academic Wings
                    </span>
                    <h3 className="text-lg font-extrabold text-[#043927] font-bengali">
                      আমাদের বিভাগসমূহ
                    </h3>
                  </div>
                  <Award className="w-7 h-7 text-amber-600" />
                </div>

                <div className="space-y-2.5">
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
                      className="rounded-xl border-2 border-red-800/80 bg-white px-4 py-2.5 shadow-xs"
                    >
                      <p className="font-bold text-[#043927] text-sm font-bengali">{item.bn}</p>
                      <p className="text-xs text-slate-600 font-bengali">{item.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#043927] text-white rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Direct Hotlines • যোগাযোগ
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {MADRASHA_INFO.contacts.map((c) => (
                      <a
                        key={c.phone}
                        href={`tel:${c.phone.replace(/-/g, '')}`}
                        className="bg-white/10 hover:bg-white/15 rounded-lg p-2 transition block"
                      >
                        <span className="block text-amber-200 font-bengali text-[11px]">
                          {lang === 'bn' ? c.roleBn : c.roleEn}
                        </span>
                        <span className="font-mono font-bold text-white">{c.phone}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Detailed Departments & Illustrative Fee Structure Cards */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Curriculum & Fee Schedule
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#043927] font-bengali">
                    {lang === 'bn'
                      ? 'বিভাগভিত্তিক কারিকুলাম ও সম্ভাব্য ফি কাঠামো'
                      : 'Departments, Curriculum & Illustrative Fee Table'}
                  </h3>
                </div>
                <span className="text-xs text-slate-500 italic">
                  *Fees shown in BDT (৳) are sample placeholders—verify current session rates with office
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {DEPARTMENTS.map((dept) => (
                  <div
                    key={dept.id}
                    className="bg-white rounded-2xl border border-emerald-900/15 shadow-md hover:shadow-xl transition overflow-hidden flex flex-col justify-between"
                  >
                    <div className="bg-gradient-to-r from-[#043927] to-emerald-800 px-6 py-4 text-white flex items-center justify-between">
                      <h4 className="text-lg font-bold text-amber-300 font-bengali">
                        {lang === 'bn' ? dept.titleBn : dept.titleEn}
                      </h4>
                      <span className="text-[11px] font-bold bg-white/15 px-2.5 py-1 rounded-full font-bengali">
                        {lang === 'bn' ? dept.shiftBn : dept.shiftEn}
                      </span>
                    </div>

                    <div className="p-6 space-y-4">
                      <p className="text-sm text-slate-700 font-bengali">
                        {lang === 'bn' ? dept.boardBn : dept.boardEn}
                      </p>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="bg-[#FAF8F2] border border-amber-500/30 rounded-xl p-3">
                          <span className="text-[11px] text-slate-500 block">
                            Sample Admission Fee
                          </span>
                          <strong className="text-lg font-extrabold text-slate-900">
                            ৳{dept.sampleAdmissionFee.toLocaleString()}
                          </strong>
                        </div>
                        <div className="bg-emerald-50/70 border border-emerald-600/20 rounded-xl p-3">
                          <span className="text-[11px] text-emerald-800 block">
                            Sample Monthly Tuition
                          </span>
                          <strong className="text-lg font-extrabold text-[#043927]">
                            ৳{dept.sampleMonthlyFee.toLocaleString()}
                          </strong>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setDepartment(dept.titleEn);
                          setActiveTab('admissions');
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-900 hover:bg-[#043927] text-amber-300 font-bold text-xs tracking-wide transition cursor-pointer"
                      >
                        Select Department for Online Admission →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Campus Security & Scholarship Strip */}
            <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                  titleBn: 'সার্বক্ষণিক সি.সি. ক্যামেরা পর্যবেক্ষণ',
                  titleEn: '24/7 CCTV Surveillance',
                  desc: ' High-definition security cameras monitoring classrooms and entry gates.',
                  accent: 'bg-amber-50 text-amber-800 border-amber-200',
                },
                {
                  icon: Droplets,
                  titleBn: 'বিশুদ্ধ পানি ও সার্বক্ষণিক বিদ্যুৎ',
                  titleEn: 'Pure Water & Power Backup',
                  desc: 'Multi-stage water filtration in every classroom plus uninterrupted electricity.',
                  accent: 'bg-sky-50 text-sky-800 border-sky-200',
                },
                {
                  icon: Award,
                  titleBn: 'বোর্ড ও আন-নাবিল বৃত্তি পরীক্ষা',
                  titleEn: 'Scholarship Exam Preparation',
                  desc: 'Structured coaching for Bangladesh Madrasah Education Board & An-Nabil scholarships.',
                  accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-3"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${card.accent}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-slate-900 text-base font-bengali">
                      {lang === 'bn' ? card.titleBn : card.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* ================= TAB 2: PARENT SIGN-UP & TRACKING ================= */}
        {activeTab === 'admissions' && (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-900/15 shadow-lg overflow-hidden">
              <div className="islamic-hero-pattern px-6 py-6 text-white border-b-4 border-amber-400">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Online Student Registration • ভর্তি ফরম
                </span>
                <h2 className="text-2xl font-extrabold mt-1 font-bengali">
                  {lang === 'bn'
                    ? 'অভিভাবক অনলাইন ভর্তি আবেদন ফরম'
                    : 'Parent Online Admission Sign-Up'}
                </h2>
              </div>

              <div className="p-6 sm:p-8">
                {submittedApp && (
                  <div className="mb-6 p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-600 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-900 bg-amber-300 px-3 py-1 rounded-full">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Admission Slip Generated
                      </span>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#043927] text-white px-3 py-1.5 rounded-lg hover:bg-emerald-800 no-print cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Admission Slip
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
                        Class/Shift:{' '}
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Student Full Name (শিক্ষার্থীর নাম) *
                      </label>
                      <input
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g., Abdullah Al Mamun"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Date of Birth (জন্ম তারিখ) *
                      </label>
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Department (বিভাগ) *
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d.id} value={d.titleEn}>
                            {d.titleEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Class / Group (শ্রেণি) *
                      </label>
                      <select
                        value={classLevel}
                        onChange={(e) => setClassLevel(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Father / Guardian Name (অভিভাবকের নাম) *
                      </label>
                      <input
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Guardian Full Name"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Mobile Number (মোবাইল নম্বর) *
                      </label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="018XXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Present Address (বর্তমান ঠিকানা) *
                    </label>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Road/Lane, Area, Chattogram"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#043927] to-emerald-800 hover:from-emerald-900 hover:to-emerald-700 text-amber-300 font-extrabold py-3.5 rounded-xl shadow-md transition cursor-pointer"
                  >
                    Submit Admission Application & Generate ID
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Live Parent Status Lookup */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl border border-emerald-900/15 p-6 sm:p-7 shadow-lg space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Parent Portal
                  </span>
                  <h3 className="text-xl font-extrabold text-[#043927] mt-0.5 font-bengali">
                    ভর্তি আবেদনের অবস্থা যাচাই করুন
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Try demo ID <strong>DAM-2026-1041</strong> or enter your phone number.
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Search ID (DAM-2026-XXXX) or Phone..."
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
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

              <div className="islamic-hero-pattern text-white rounded-3xl p-6 gold-ring space-y-3">
                <h4 className="font-bold text-amber-300 text-base font-bengali">
                  ভর্তি সংক্রান্ত প্রয়োজনে সরাসরি কথা বলুন
                </h4>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  Visit our office at Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram with 2 passport-size photos and birth registration copy.
                </p>
                <div className="pt-1 flex flex-wrap gap-2 text-xs font-mono">
                  <span className="bg-white/15 px-3 py-1.5 rounded-lg">Office: 01816-802292</span>
                  <span className="bg-white/15 px-3 py-1.5 rounded-lg">Hifz: 01828-769821</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: STAFF ACCOUNTING SUITE ================= */}
        {activeTab === 'accounting' && (
          <div>
            {!isStaffUnlocked ? (
              <div className="max-w-md mx-auto bg-white rounded-3xl border-2 border-amber-400 p-8 shadow-xl text-center space-y-5">
                <div className="w-16 h-16 rounded-2xl islamic-hero-pattern text-amber-300 mx-auto flex items-center justify-center shadow-md">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                    Restricted Portal
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#043927] mt-1">
                    Staff Accounting & Bursar Suite
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter Staff PIN to manage Fee Collection, Official Receipts, Teacher Payroll, Zakat Funds, and Admission Approvals. (Demo PIN: <strong>2001</strong>)
                  </p>
                </div>
                <form onSubmit={handleUnlockStaff} className="space-y-3">
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="••••"
                    className="w-full text-center tracking-[0.5em] text-xl font-mono rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  {pinError && <p className="text-xs text-red-600 font-semibold">{pinError}</p>}
                  <button
                    type="submit"
                    className="w-full islamic-hero-pattern text-amber-300 font-extrabold py-3 rounded-xl shadow-md hover:opacity-95 transition cursor-pointer"
                  >
                    Unlock Staff Suite
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-8">
                {/* KPI Cards + Visual Breakdown */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>TOTAL COLLECTIONS & ZAKAT</span>
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-emerald-800 mt-2 font-mono">
                      ৳{financials.totalIncome.toLocaleString()}
                    </p>
                    <p className="text-xs text-emerald-700 mt-1">
                      Tuition, Admission, Boarding & Lillah Fund
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>TOTAL PAYROLL & EXPENSES</span>
                      <TrendingDown className="w-5 h-5 text-rose-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-rose-700 mt-2 font-mono">
                      ৳{financials.totalExpense.toLocaleString()}
                    </p>
                    <p className="text-xs text-rose-700 mt-1">
                      Faculty Honorarium, RO Water, Power & Maintenance
                    </p>
                  </div>

                  <div className="islamic-hero-pattern text-white rounded-2xl p-6 gold-ring">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                      <span>NET CASH & BANK BALANCE</span>
                      <Wallet className="w-5 h-5 text-amber-300" />
                    </div>
                    <p className="text-3xl font-extrabold text-amber-300 mt-2 font-mono">
                      ৳{financials.netBalance.toLocaleString()}
                    </p>
                    <p className="text-xs text-emerald-100 mt-1">
                      Audited Live General Ledger Balance
                    </p>
                  </div>
                </div>

                {/* Visual Account Head Distribution Chart */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm no-print">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#043927] mb-4">
                    Account Head Distribution (BDT)
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(financials.byCategory).map(([cat, amt]) => {
                      const maxVal = Math.max(...Object.values(financials.byCategory), 1);
                      const pct = Math.min(100, Math.round((amt / maxVal) * 100));
                      const isExpense =
                        cat === 'Teacher Payroll' ||
                        cat === 'Utilities & Water Filter' ||
                        cat === 'Building & Security';
                      return (
                        <div key={cat} className="bg-[#FAF8F2] p-3.5 rounded-xl border border-slate-200/80">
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
                <div className="grid lg:grid-cols-12 gap-8 no-print">
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-lg flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-700" />
                      Record Fee Receipt / Expense Voucher
                    </h3>

                    <form onSubmit={handleAddLedgerEntry} className="space-y-3 text-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('INCOME');
                            setTxnCategory('Monthly Tuition');
                          }}
                          className={`py-2.5 rounded-xl font-bold border cursor-pointer ${
                            txnType === 'INCOME'
                              ? 'bg-emerald-900 border-emerald-900 text-amber-300'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          + Collect Fee / Zakat
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTxnType('EXPENSE');
                            setTxnCategory('Teacher Payroll');
                          }}
                          className={`py-2.5 rounded-xl font-bold border cursor-pointer ${
                            txnType === 'EXPENSE'
                              ? 'bg-rose-700 border-rose-700 text-white'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          − Expense / Payroll
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Ledger Account Head
                        </label>
                        <select
                          value={txnCategory}
                          onChange={(e) =>
                            setTxnCategory(e.target.value as TransactionCategory)
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white"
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
                          placeholder="e.g., January Tuition - Abdullah Class 4"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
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
                            placeholder="DAM-2026-1041"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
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
                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white"
                          >
                            <option value="Cash">Cash</option>
                            <option value="bKash">bKash</option>
                            <option value="Nagad">Nagad</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Amount in BDT (৳) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={txnAmount}
                          onChange={(e) => setTxnAmount(e.target.value)}
                          placeholder="1500"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-base"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#043927] hover:bg-emerald-900 text-amber-300 font-extrabold py-3 rounded-xl shadow-sm transition cursor-pointer"
                      >
                        {txnType === 'INCOME'
                          ? 'Post & Generate Printable Receipt'
                          : 'Post Expense Voucher'}
                      </button>
                    </form>
                  </div>

                  {/* Admission Approvals Table */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-[#043927] text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-600" />
                      Parent Sign-Up Queue ({applications.length})
                    </h3>
                    <div className="overflow-x-auto">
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
                                    onClick={() =>
                                      updateApplicationStatus(app.id, 'Approved')
                                    }
                                    className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1 rounded-lg font-bold cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                                {app.status === 'Approved' && (
                                  <button
                                    onClick={() =>
                                      updateApplicationStatus(app.id, 'Enrolled')
                                    }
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

                {/* General Ledger with Receipt Button */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#043927]" />
                      <h3 className="font-extrabold text-[#043927] text-lg">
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
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                      <button
                        onClick={exportLedgerCSV}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-300 text-[#02261A] hover:bg-amber-400 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export CSV
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Ledger
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border-2 border-amber-400 shadow-2xl overflow-hidden">
            <div className="islamic-hero-pattern text-white px-6 py-4 flex items-center justify-between border-b-2 border-amber-400">
              <div>
                <p className="text-[11px] text-amber-300 font-bengali">
                  {MADRASHA_INFO.bismillah}
                </p>
                <h4 className="font-extrabold text-lg text-white font-bengali">
                  {MADRASHA_INFO.nameBn} • Official Voucher
                </h4>
              </div>
              <button
                onClick={() => setActiveReceipt(null)}
                className="text-white/80 hover:text-white no-print cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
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
                <div className="flex justify-between">
                  <span className="text-slate-500">Account Head:</span>
                  <strong className="text-slate-900">{activeReceipt.category}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Particulars:</span>
                  <strong className="text-slate-900 text-right max-w-xs">
                    {activeReceipt.description}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reference / ID:</span>
                  <strong className="font-mono">
                    {activeReceipt.studentOrPayeeId || 'N/A'}
                  </strong>
                </div>
                <div className="flex justify-between">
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
              <div className="pt-6 flex justify-between text-xs text-slate-500">
                <span className="border-t border-slate-300 pt-1">Guardian / Payee</span>
                <span className="border-t border-slate-300 pt-1">Authorized Bursar Seal</span>
              </div>
              <div className="flex gap-3 pt-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="flex-1 bg-[#043927] text-amber-300 font-bold py-2.5 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </button>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rich Banner-Matched Footer */}
      <footer className="islamic-hero-pattern text-emerald-100 border-t-4 border-amber-400 py-10 px-4 mt-12 no-print">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-2">
            <h4 className="text-xl font-extrabold text-amber-300 font-bengali">
              {MADRASHA_INFO.nameBn}
            </h4>
            <p className="text-xs text-emerald-100/90 font-bengali">
              {MADRASHA_INFO.addressBn}
            </p>
            <p className="text-xs text-amber-200/90 pt-1">
              স্থাপিত: ২০০১ ইং • সাফল্যের ২৬ বছর পেরিয়ে
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-2">
              Academic Boards
            </p>
            <p>• Nursery – Class 3: Noorani Board Curriculum</p>
            <p>• Class 4 – Class 5: Bangladesh Madrasah Education Board</p>
            <p>• Residential & Non-Residential Hifzkhana & Najera</p>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-2">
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
    </div>
  );
}

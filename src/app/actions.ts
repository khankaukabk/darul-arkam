'use server';

import { auth } from '@/lib/auth/server';
import { ensureDbReady } from '@/lib/db';
import { sendAdmissionEmails, sendFeedbackEmail } from '@/lib/email';
import {
  AdmissionStatus,
  ContactRole,
  DirectoryContact,
  EnrolledStudentFee,
  FeedbackItem,
  FundType,
  LedgerEntry,
  OfficeTaskItem,
  PrintOrderItem,
  StaffRole,
  StudentApplication,
  StudentProgressRecord,
  SubjectMastery,
  TeacherSalaryRoster,
  TransactionCategory,
  TransactionType,
  VoucherStatus,
} from '@/types/madrasha';

function normalizeRole(raw?: string | null): StaffRole {
  if (raw === 'Admin / Director') return 'Admin / Director';
  if (raw === 'Government Head Teacher') return 'Government Head Teacher';
  if (raw === 'Head Teacher') return 'Head Teacher';
  if (raw === 'Teacher / Faculty') return 'Teacher / Faculty';
  return 'Computer Operator / Office';
}

export async function checkStaffAuthorization(): Promise<{
  isSignedIn: boolean;
  isAuthorizedStaff: boolean;
  email: string | null;
  name: string | null;
  staffRole: StaffRole | null;
}> {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user) {
      return {
        isSignedIn: false,
        isAuthorizedStaff: false,
        email: null,
        name: null,
        staffRole: null,
      };
    }

    const rawEmail = String(session.user.email || '').trim().toLowerCase();

    const envEmails = (process.env.STAFF_ALLOWED_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e && !e.includes('example.com'));

    let dbRoleMap = new Map<string, StaffRole>();
    try {
      const sql = await ensureDbReady();
      const rows = await sql`SELECT identifier, role_label FROM authorized_staff`;
      dbRoleMap = new Map(
        rows.map((r) => [
          String(r.identifier).trim().toLowerCase(),
          normalizeRole(String(r.role_label)),
        ])
      );
    } catch {
      // Ignore DB lookup failure during initial check
    }

    const inEnvAdmin = Boolean(rawEmail) && envEmails.includes(rawEmail);
    const inDbStaff = Boolean(rawEmail) && dbRoleMap.has(rawEmail);
    const noRestrictionsConfigured = envEmails.length === 0 && dbRoleMap.size === 0;

    const isAuthorized = noRestrictionsConfigured || inEnvAdmin || inDbStaff;
    const assignedRole: StaffRole | null = !isAuthorized
      ? null
      : inEnvAdmin || noRestrictionsConfigured
      ? 'Admin / Director'
      : dbRoleMap.get(rawEmail) || 'Computer Operator / Office';

    return {
      isSignedIn: true,
      isAuthorizedStaff: isAuthorized,
      email: session.user.email || null,
      name: session.user.name || null,
      staffRole: assignedRole,
    };
  } catch {
    return {
      isSignedIn: false,
      isAuthorizedStaff: false,
      email: null,
      name: null,
      staffRole: null,
    };
  }
}

async function requireStaff() {
  const status = await checkStaffAuthorization();
  if (!status.isAuthorizedStaff || !status.staffRole) {
    throw new Error('Unauthorized: Sign in with an authorized Madrasha staff email.');
  }
  return {
    email: status.email || 'staff',
    role: status.staffRole,
  };
}

async function requireHeadOrAdmin() {
  const staff = await requireStaff();
  if (
    staff.role !== 'Admin / Director' &&
    staff.role !== 'Government Head Teacher' &&
    staff.role !== 'Head Teacher'
  ) {
    throw new Error(
      'Permission required: Only Admin, Government Head Teacher, or Head Teacher can perform this action.'
    );
  }
  return staff;
}

export async function listAuthorizedStaffAction(): Promise<
  { identifier: string; roleLabel: StaffRole; createdAt: string }[]
> {
  await requireStaff();
  const sql = await ensureDbReady();
  const rows = await sql`SELECT * FROM authorized_staff ORDER BY created_at DESC, identifier ASC`;
  return rows.map((r) => ({
    identifier: String(r.identifier),
    roleLabel: normalizeRole(String(r.role_label)),
    createdAt: String(r.created_at),
  }));
}

export async function addAuthorizedStaffAction(input: {
  identifier: string;
  roleLabel: StaffRole;
}): Promise<void> {
  await requireHeadOrAdmin();
  const clean = input.identifier.trim().toLowerCase();
  if (!clean) return;
  const sql = await ensureDbReady();
  const today = new Date().toISOString().split('T')[0];
  await sql`
    INSERT INTO authorized_staff (identifier, role_label, created_at)
    VALUES (${clean}, ${input.roleLabel}, ${today})
    ON CONFLICT (identifier) DO UPDATE SET role_label = EXCLUDED.role_label
  `;
}

export async function removeAuthorizedStaffAction(identifier: string): Promise<void> {
  await requireHeadOrAdmin();
  const sql = await ensureDbReady();
  await sql`DELETE FROM authorized_staff WHERE identifier = ${identifier}`;
}

function mapAppRow(r: Record<string, unknown>): StudentApplication {
  return {
    id: String(r.id),
    studentName: String(r.student_name),
    dateOfBirth: String(r.date_of_birth),
    department: String(r.department),
    classLevel: String(r.class_level),
    residentialType: String(r.residential_type) as StudentApplication['residentialType'],
    guardianName: String(r.guardian_name),
    phone: String(r.phone),
    guardianEmail: r.guardian_email ? String(r.guardian_email) : undefined,
    address: String(r.address),
    status: String(r.status) as AdmissionStatus,
    createdAt: String(r.created_at),
  };
}

function mapProgressRow(r: Record<string, unknown>): StudentProgressRecord {
  return {
    studentId: String(r.student_id),
    studentName: String(r.student_name),
    classLevel: String(r.class_level),
    department: String(r.department),
    guardianPhone: String(r.guardian_phone),
    attendancePct: Number(r.attendance_pct),
    completedParas: Number(r.completed_paras),
    currentPara: Number(r.current_para),
    sabaqToday: String(r.sabaq_today),
    sabqiStatus: String(r.sabqi_status),
    amukhataStatus: String(r.amukhata_status),
    honors: Array.isArray(r.honors) ? (r.honors as string[]) : [],
    subjects: Array.isArray(r.subjects) ? (r.subjects as SubjectMastery[]) : [],
    teacherNote: String(r.teacher_note),
    updatedAt: String(r.updated_at),
  };
}

function mapLedgerRow(r: Record<string, unknown>): LedgerEntry {
  return {
    id: String(r.id),
    date: String(r.entry_date),
    type: String(r.type) as TransactionType,
    fund: String(r.fund) as FundType,
    category: String(r.category) as TransactionCategory,
    description: String(r.description),
    studentOrPayeeId: r.student_or_payee_id ? String(r.student_or_payee_id) : undefined,
    amount: Number(r.amount),
    paymentMethod: String(r.payment_method) as LedgerEntry['paymentMethod'],
    recordedBy: r.recorded_by ? String(r.recorded_by) : undefined,
    status: (r.status ? String(r.status) : 'ACTIVE') as VoucherStatus,
    flagNote: r.flag_note ? String(r.flag_note) : undefined,
    verifiedBy: r.verified_by ? String(r.verified_by) : undefined,
    billingMonth: r.billing_month ? String(r.billing_month) : String(r.entry_date).slice(0, 7),
    projectTag: r.project_tag ? String(r.project_tag) : undefined,
    bankSlipNo: r.bank_slip_no ? String(r.bank_slip_no) : undefined,
    collectedVia: r.collected_via ? String(r.collected_via) : undefined,
  };
}

export async function lookupStudentProgressAction(
  query: string
): Promise<StudentProgressRecord | null> {
  const q = query.trim();
  if (!q) return null;
  const sql = await ensureDbReady();
  const digits = q.replace(/\D/g, '');
  const rows = await sql`
    SELECT * FROM student_progress
    WHERE LOWER(student_id) = LOWER(${q})
       OR (LENGTH(${digits}) >= 8 AND REGEXP_REPLACE(guardian_phone, '\D', '', 'g') = ${digits})
       OR LOWER(student_name) LIKE LOWER(${'%' + q + '%'})
    LIMIT 1
  `;
  return rows[0] ? mapProgressRow(rows[0]) : null;
}

export async function lookupApplicationsAction(
  query: string
): Promise<StudentApplication[]> {
  const q = query.trim();
  if (!q) return [];
  const sql = await ensureDbReady();
  const digits = q.replace(/\D/g, '');
  const rows = await sql`
    SELECT * FROM applications
    WHERE LOWER(id) = LOWER(${q})
       OR (LENGTH(${digits}) >= 8 AND REGEXP_REPLACE(phone, '\D', '', 'g') = ${digits})
    ORDER BY created_at DESC
    LIMIT 5
  `;
  return rows.map(mapAppRow);
}

export async function submitAdmissionAction(input: {
  studentName: string;
  dateOfBirth: string;
  department: string;
  classLevel: string;
  residentialType: StudentApplication['residentialType'];
  guardianName: string;
  phone: string;
  guardianEmail?: string;
  address: string;
}): Promise<StudentApplication> {
  const sql = await ensureDbReady();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const newApp: StudentApplication = {
    id: `DAM-2026-${randomNum}`,
    studentName: input.studentName.trim(),
    dateOfBirth: input.dateOfBirth,
    department: input.department,
    classLevel: input.classLevel,
    residentialType: input.residentialType,
    guardianName: input.guardianName.trim(),
    phone: input.phone.trim(),
    guardianEmail: input.guardianEmail?.trim() || undefined,
    address: input.address.trim(),
    status: 'Pending',
    createdAt: new Date().toISOString().split('T')[0],
  };

  await sql`
    INSERT INTO applications (
      id, student_name, date_of_birth, department, class_level,
      residential_type, guardian_name, phone, guardian_email, address, status, created_at
    ) VALUES (
      ${newApp.id}, ${newApp.studentName}, ${newApp.dateOfBirth}, ${newApp.department},
      ${newApp.classLevel}, ${newApp.residentialType}, ${newApp.guardianName},
      ${newApp.phone}, ${newApp.guardianEmail ?? null}, ${newApp.address},
      ${newApp.status}, ${newApp.createdAt}
    )
  `;

  await sendAdmissionEmails(newApp);
  return newApp;
}

export async function submitFeedbackAction(input: {
  authorName: string;
  relation: FeedbackItem['relation'];
  message: string;
}): Promise<void> {
  const sql = await ensureDbReady();
  const fb: FeedbackItem = {
    id: `FDB-${Math.floor(100 + Math.random() * 900)}`,
    authorName: input.authorName.trim() || 'Parent / Well-Wisher',
    relation: input.relation,
    message: input.message.trim(),
    createdAt: new Date().toISOString().split('T')[0],
  };

  await sql`
    INSERT INTO feedback (id, author_name, relation, message, created_at)
    VALUES (${fb.id}, ${fb.authorName}, ${fb.relation}, ${fb.message}, ${fb.createdAt})
  `;

  await sendFeedbackEmail(fb);
}

export async function loadStaffWorkspaceAction(): Promise<{
  applications: StudentApplication[];
  contacts: DirectoryContact[];
  ledger: LedgerEntry[];
  progressRecords: StudentProgressRecord[];
  feedbackList: FeedbackItem[];
  enrolledStudents: EnrolledStudentFee[];
  teacherRoster: TeacherSalaryRoster[];
  printOrders: PrintOrderItem[];
  officeTasks: OfficeTaskItem[];
}> {
  await requireStaff();
  const sql = await ensureDbReady();

  const [
    appRows,
    contactRows,
    ledgerRows,
    progRows,
    fbRows,
    studentRows,
    teacherRows,
    printRows,
    taskRows,
  ] = await Promise.all([
    sql`SELECT * FROM applications ORDER BY created_at DESC`,
    sql`SELECT * FROM directory_contacts ORDER BY id DESC`,
    sql`SELECT * FROM ledger_entries ORDER BY entry_date DESC, id DESC`,
    sql`SELECT * FROM student_progress ORDER BY student_id ASC`,
    sql`SELECT * FROM feedback ORDER BY created_at DESC`,
    sql`SELECT * FROM enrolled_students ORDER BY class_level ASC, student_name ASC`,
    sql`SELECT * FROM teacher_payroll_roster ORDER BY teacher_name ASC`,
    sql`SELECT * FROM print_orders ORDER BY created_at DESC, id DESC`,
    sql`SELECT * FROM office_tasks ORDER BY completed ASC, created_at DESC`,
  ]);

  return {
    applications: appRows.map(mapAppRow),
    contacts: contactRows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      role: String(r.role) as ContactRole,
      departmentOrClass: String(r.department_or_class),
      guardianOrTitle: String(r.guardian_or_title),
      phone: String(r.phone),
      address: String(r.address),
    })),
    ledger: ledgerRows.map(mapLedgerRow),
    progressRecords: progRows.map(mapProgressRow),
    feedbackList: fbRows.map((r) => ({
      id: String(r.id),
      authorName: String(r.author_name),
      relation: String(r.relation) as FeedbackItem['relation'],
      message: String(r.message),
      createdAt: String(r.created_at),
    })),
    enrolledStudents: studentRows.map((r) => ({
      studentId: String(r.student_id),
      studentName: String(r.student_name),
      classLevel: String(r.class_level),
      monthlyFee: Number(r.monthly_fee),
      guardianName: String(r.guardian_name || ''),
      guardianPhone: String(r.guardian_phone || ''),
    })),
    teacherRoster: teacherRows.map((r) => ({
      teacherId: String(r.teacher_id),
      teacherName: String(r.teacher_name),
      roleTitle: String(r.role_title),
      phone: String(r.phone || ''),
      monthlySalary: Number(r.monthly_salary),
    })),
    printOrders: printRows.map((r) => ({
      id: String(r.id),
      itemTitle: String(r.item_title),
      orderType: String(r.order_type) as PrintOrderItem['orderType'],
      vendorName: String(r.vendor_name),
      quantity: String(r.quantity),
      totalCost: Number(r.total_cost),
      paymentStatus: String(r.payment_status) as PrintOrderItem['paymentStatus'],
      dueDate: String(r.due_date || ''),
      voucherId: r.voucher_id ? String(r.voucher_id) : undefined,
      createdAt: String(r.created_at),
    })),
    officeTasks: taskRows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      assignedTo: String(r.assigned_to),
      category: String(r.category) as OfficeTaskItem['category'],
      dueDate: String(r.due_date || ''),
      completed: Boolean(r.completed),
      completedBy: r.completed_by ? String(r.completed_by) : undefined,
      createdAt: String(r.created_at),
    })),
  };
}

export async function updateApplicationStatusAction(
  id: string,
  status: AdmissionStatus
): Promise<void> {
  await requireHeadOrAdmin();
  const sql = await ensureDbReady();
  await sql`UPDATE applications SET status = ${status} WHERE id = ${id}`;

  if (status === 'Enrolled') {
    const rows = await sql`SELECT * FROM applications WHERE id = ${id} LIMIT 1`;
    if (rows[0]) {
      const app = mapAppRow(rows[0]);
      const contactId = `DIR-${app.id.slice(-4)}`;
      await sql`
        INSERT INTO directory_contacts (
          id, name, role, department_or_class, guardian_or_title, phone, address
        ) VALUES (
          ${contactId}, ${app.studentName}, 'Student & Parent',
          ${`${app.classLevel} (${app.residentialType})`},
          ${`Guardian: ${app.guardianName}`}, ${app.phone}, ${app.address}
        ) ON CONFLICT (id) DO NOTHING
      `;

      const defaultFee =
        app.residentialType === 'Residential (Hifz)'
          ? 4500
          : app.classLevel === 'Hifz Group'
          ? 2500
          : 1500;

      await sql`
        INSERT INTO enrolled_students (
          student_id, student_name, class_level, monthly_fee, guardian_name, guardian_phone
        ) VALUES (
          ${app.id}, ${app.studentName}, ${app.classLevel}, ${defaultFee},
          ${app.guardianName}, ${app.phone}
        ) ON CONFLICT (student_id) DO NOTHING
      `;

      const subjects = [
        { subject: 'Quran & Tajweed Foundation', level: 'Proficient', scorePct: 88 },
        { subject: 'Core Class Syllabus', level: 'Proficient', scorePct: 85 },
      ];
      await sql`
        INSERT INTO student_progress (
          student_id, student_name, class_level, department, guardian_phone,
          attendance_pct, completed_paras, current_para, sabaq_today,
          sabqi_status, amukhata_status, honors, subjects, teacher_note, updated_at
        ) VALUES (
          ${app.id}, ${app.studentName}, ${app.classLevel}, ${app.department}, ${app.phone},
          100, 0, 1, 'Initial placement completed', 'Orientation week',
          'Daily Masnoon Duas assigned', '["98%+ Attendance Star"]'::jsonb,
          ${JSON.stringify(subjects)}::jsonb,
          ${`Enrolled in ${app.classLevel}.`},
          ${new Date().toISOString().split('T')[0]}
        ) ON CONFLICT (student_id) DO NOTHING
      `;
    }
  }
}

export async function addContactAction(input: {
  name: string;
  role: ContactRole;
  departmentOrClass: string;
  guardianOrTitle: string;
  phone: string;
  address: string;
}): Promise<DirectoryContact> {
  await requireStaff();
  const sql = await ensureDbReady();
  const created: DirectoryContact = {
    id: `DIR-${Math.floor(1000 + Math.random() * 9000)}`,
    name: input.name.trim(),
    role: input.role,
    departmentOrClass: input.departmentOrClass.trim(),
    guardianOrTitle: input.guardianOrTitle.trim(),
    phone: input.phone.trim(),
    address: input.address.trim() || 'Chattogram',
  };

  await sql`
    INSERT INTO directory_contacts (
      id, name, role, department_or_class, guardian_or_title, phone, address
    ) VALUES (
      ${created.id}, ${created.name}, ${created.role}, ${created.departmentOrClass},
      ${created.guardianOrTitle}, ${created.phone}, ${created.address}
    )
  `;

  if (
    created.role === 'Government Head Teacher' ||
    created.role === 'Head Teacher' ||
    created.role === 'Teacher / Faculty' ||
    created.role === 'Office / Computer Operator'
  ) {
    const defaultSalary = created.role.includes('Head') ? 18000 : 12000;
    await sql`
      INSERT INTO teacher_payroll_roster (
        teacher_id, teacher_name, role_title, phone, monthly_salary
      ) VALUES (
        ${created.id}, ${created.name}, ${created.role}, ${created.phone}, ${defaultSalary}
      ) ON CONFLICT (teacher_id) DO NOTHING
    `;
  }

  return created;
}

export async function upsertEnrolledStudentAction(input: {
  studentId?: string;
  studentName: string;
  classLevel: string;
  monthlyFee: number;
  guardianName?: string;
  guardianPhone?: string;
}): Promise<void> {
  await requireStaff();
  const sql = await ensureDbReady();
  const id =
    input.studentId?.trim() || `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  await sql`
    INSERT INTO enrolled_students (
      student_id, student_name, class_level, monthly_fee, guardian_name, guardian_phone
    ) VALUES (
      ${id},
      ${input.studentName.trim()},
      ${input.classLevel},
      ${Math.max(0, Math.round(Number(input.monthlyFee) || 0))},
      ${input.guardianName?.trim() || ''},
      ${input.guardianPhone?.trim() || ''}
    )
    ON CONFLICT (student_id) DO UPDATE SET
      student_name = EXCLUDED.student_name,
      class_level = EXCLUDED.class_level,
      monthly_fee = EXCLUDED.monthly_fee,
      guardian_name = EXCLUDED.guardian_name,
      guardian_phone = EXCLUDED.guardian_phone
  `;
}

export async function upsertTeacherRosterAction(input: {
  teacherId?: string;
  teacherName: string;
  roleTitle: string;
  phone?: string;
  monthlySalary: number;
}): Promise<void> {
  await requireHeadOrAdmin();
  const sql = await ensureDbReady();
  const id = input.teacherId?.trim() || `TCH-${Math.floor(1000 + Math.random() * 9000)}`;
  await sql`
    INSERT INTO teacher_payroll_roster (
      teacher_id, teacher_name, role_title, phone, monthly_salary
    ) VALUES (
      ${id},
      ${input.teacherName.trim()},
      ${input.roleTitle.trim()},
      ${input.phone?.trim() || ''},
      ${Math.max(0, Math.round(Number(input.monthlySalary) || 0))}
    )
    ON CONFLICT (teacher_id) DO UPDATE SET
      teacher_name = EXCLUDED.teacher_name,
      role_title = EXCLUDED.role_title,
      phone = EXCLUDED.phone,
      monthly_salary = EXCLUDED.monthly_salary
  `;
}

export async function addLedgerEntryAction(input: {
  type: TransactionType;
  fund: FundType;
  category: TransactionCategory;
  description: string;
  studentOrPayeeId?: string;
  amount: number;
  paymentMethod: LedgerEntry['paymentMethod'];
  billingMonth?: string;
  projectTag?: string;
  bankSlipNo?: string;
  collectedVia?: string;
}): Promise<LedgerEntry> {
  const staff = await requireStaff();

  if (
    input.type === 'EXPENSE' &&
    input.fund === 'Zakat Fund (Restricted)' &&
    input.category !== 'Orphan & Poor Student Aid' &&
    input.category !== 'Hifz Food & Welfare'
  ) {
    throw new Error(
      'Restricted Zakat funds cannot be used for salaries, construction wages, or printing overhead.'
    );
  }

  const sql = await ensureDbReady();
  const today = new Date().toISOString().split('T')[0];
  const month = input.billingMonth?.trim() || today.slice(0, 7);

  const entry: LedgerEntry = {
    id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
    date: today,
    type: input.type,
    fund: input.fund,
    category: input.category,
    description: input.description.trim(),
    studentOrPayeeId: input.studentOrPayeeId?.trim() || undefined,
    amount: Math.round(Number(input.amount)),
    paymentMethod: input.paymentMethod,
    recordedBy: staff.email,
    status: 'ACTIVE',
    billingMonth: month,
    projectTag: input.projectTag?.trim() || undefined,
    bankSlipNo: input.bankSlipNo?.trim() || undefined,
    collectedVia: input.collectedVia?.trim() || undefined,
  };

  await sql`
    INSERT INTO ledger_entries (
      id, entry_date, type, fund, category, description,
      student_or_payee_id, amount, payment_method, recorded_by,
      status, billing_month, project_tag, bank_slip_no, collected_via
    ) VALUES (
      ${entry.id}, ${entry.date}, ${entry.type}, ${entry.fund}, ${entry.category},
      ${entry.description}, ${entry.studentOrPayeeId ?? null}, ${entry.amount},
      ${entry.paymentMethod}, ${staff.email}, 'ACTIVE', ${entry.billingMonth},
      ${entry.projectTag ?? null}, ${entry.bankSlipNo ?? null}, ${entry.collectedVia ?? null}
    )
  `;
  return entry;
}

/** Operator Maker-Checker: Anyone can flag a mistake for Head Teacher review */
export async function flagLedgerEntryAction(id: string, reason: string): Promise<void> {
  const staff = await requireStaff();
  const sql = await ensureDbReady();
  const note = `${reason.trim() || 'Flagged for correction'} (by ${staff.email})`;
  await sql`
    UPDATE ledger_entries
    SET status = 'FLAGGED', flag_note = ${note}
    WHERE id = ${id} AND status != 'VOID'
  `;
}

/** Head Teacher / Admin Only: Verify a voucher or clear a flag */
export async function verifyLedgerEntryAction(id: string): Promise<void> {
  const staff = await requireHeadOrAdmin();
  const sql = await ensureDbReady();
  await sql`
    UPDATE ledger_entries
    SET status = 'ACTIVE', verified_by = ${staff.email}, flag_note = NULL
    WHERE id = ${id} AND status != 'VOID'
  `;
}

/** Head Teacher / Admin Only: Void a mistaken voucher without erasing audit history */
export async function voidLedgerEntryAction(id: string, reason?: string): Promise<void> {
  const staff = await requireHeadOrAdmin();
  const sql = await ensureDbReady();
  const note = `Voided by ${staff.email}${reason ? `: ${reason}` : ''}`;
  await sql`
    UPDATE ledger_entries
    SET status = 'VOID', flag_note = ${note}
    WHERE id = ${id}
  `;
}

export async function addPrintOrderAction(input: {
  itemTitle: string;
  orderType: PrintOrderItem['orderType'];
  vendorName: string;
  quantity: string;
  totalCost: number;
  paymentStatus: PrintOrderItem['paymentStatus'];
  dueDate: string;
  recordVoucherNow: boolean;
}): Promise<void> {
  const staff = await requireStaff();
  const sql = await ensureDbReady();
  const today = new Date().toISOString().split('T')[0];
  const orderId = `PRT-${Math.floor(1000 + Math.random() * 9000)}`;
  const cost = Math.max(0, Math.round(Number(input.totalCost) || 0));
  let voucherId: string | null = null;

  if (input.recordVoucherNow && cost > 0) {
    voucherId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
    await sql`
      INSERT INTO ledger_entries (
        id, entry_date, type, fund, category, description,
        student_or_payee_id, amount, payment_method, recorded_by,
        status, billing_month
      ) VALUES (
        ${voucherId}, ${today}, 'EXPENSE', 'General Fund', 'Banners, Posters & Calendar',
        ${`${input.orderType}: ${input.itemTitle.trim()} (${input.quantity.trim()}) — ${input.vendorName.trim()}`},
        ${orderId}, ${cost}, 'Cash', ${staff.email}, 'ACTIVE', ${today.slice(0, 7)}
      )
    `;
  }

  await sql`
    INSERT INTO print_orders (
      id, item_title, order_type, vendor_name, quantity, total_cost,
      payment_status, due_date, voucher_id, created_at
    ) VALUES (
      ${orderId}, ${input.itemTitle.trim()}, ${input.orderType},
      ${input.vendorName.trim()}, ${input.quantity.trim()}, ${cost},
      ${input.recordVoucherNow ? 'Paid' : input.paymentStatus},
      ${input.dueDate || ''}, ${voucherId}, ${today}
    )
  `;
}

export async function updatePrintOrderStatusAction(
  id: string,
  paymentStatus: PrintOrderItem['paymentStatus']
): Promise<void> {
  const staff = await requireStaff();
  const sql = await ensureDbReady();

  const existing = await sql`SELECT * FROM print_orders WHERE id = ${id} LIMIT 1`;
  if (!existing[0]) return;
  const row = existing[0];

  let voucherId = row.voucher_id ? String(row.voucher_id) : null;
  if (paymentStatus === 'Paid' && !voucherId && Number(row.total_cost) > 0) {
    const today = new Date().toISOString().split('T')[0];
    voucherId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
    await sql`
      INSERT INTO ledger_entries (
        id, entry_date, type, fund, category, description,
        student_or_payee_id, amount, payment_method, recorded_by,
        status, billing_month
      ) VALUES (
        ${voucherId}, ${today}, 'EXPENSE', 'General Fund', 'Banners, Posters & Calendar',
        ${`${row.order_type}: ${row.item_title} (${row.quantity}) — ${row.vendor_name}`},
        ${id}, ${Number(row.total_cost)}, 'Cash', ${staff.email}, 'ACTIVE', ${today.slice(0, 7)}
      )
    `;
  }

  await sql`
    UPDATE print_orders
    SET payment_status = ${paymentStatus}, voucher_id = ${voucherId}
    WHERE id = ${id}
  `;
}

export async function addOfficeTaskAction(input: {
  title: string;
  assignedTo: string;
  category: OfficeTaskItem['category'];
  dueDate: string;
}): Promise<void> {
  await requireStaff();
  const sql = await ensureDbReady();
  const today = new Date().toISOString().split('T')[0];
  const id = `TSK-${Math.floor(1000 + Math.random() * 9000)}`;
  await sql`
    INSERT INTO office_tasks (id, title, assigned_to, category, due_date, completed, created_at)
    VALUES (${id}, ${input.title.trim()}, ${input.assignedTo}, ${input.category}, ${input.dueDate || ''}, FALSE, ${today})
  `;
}

export async function toggleOfficeTaskAction(id: string, completed: boolean): Promise<void> {
  const staff = await requireStaff();
  const sql = await ensureDbReady();
  await sql`
    UPDATE office_tasks
    SET completed = ${completed}, completed_by = ${completed ? staff.email : null}
    WHERE id = ${id}
  `;
}

export async function updateStudentProgressAction(input: {
  studentId: string;
  completedParas: number;
  sabaqToday?: string;
  teacherNote?: string;
}): Promise<void> {
  await requireStaff();
  const sql = await ensureDbReady();
  const paras = Math.max(0, Math.min(30, Number(input.completedParas) || 0));
  const currentPara = Math.min(30, paras + 1);
  const today = new Date().toISOString().split('T')[0];

  await sql`
    UPDATE student_progress
    SET
      completed_paras = ${paras},
      current_para = ${currentPara},
      sabaq_today = COALESCE(NULLIF(${input.sabaqToday?.trim() || ''}, ''), sabaq_today),
      teacher_note = COALESCE(NULLIF(${input.teacherNote?.trim() || ''}, ''), teacher_note),
      updated_at = ${today}
    WHERE student_id = ${input.studentId}
  `;
}

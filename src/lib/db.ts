import { neon } from '@neondatabase/serverless';
import {
  INITIAL_APPLICATIONS,
  INITIAL_CONTACTS,
  INITIAL_FEEDBACK,
  INITIAL_LEDGER,
  INITIAL_PROGRESS,
} from '@/data/madrashaData';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured in .env.local');
  }
  return neon(url);
}

let initialized = false;

export async function ensureDbReady() {
  const sql = getSql();
  if (initialized) return sql;

  await sql`
    CREATE TABLE IF NOT EXISTS authorized_staff (
      identifier TEXT PRIMARY KEY,
      role_label TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      department TEXT NOT NULL,
      class_level TEXT NOT NULL,
      residential_type TEXT NOT NULL,
      guardian_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      guardian_email TEXT,
      address TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS student_progress (
      student_id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      class_level TEXT NOT NULL,
      department TEXT NOT NULL,
      guardian_phone TEXT NOT NULL,
      attendance_pct INTEGER NOT NULL DEFAULT 100,
      completed_paras INTEGER NOT NULL DEFAULT 0,
      current_para INTEGER NOT NULL DEFAULT 1,
      sabaq_today TEXT NOT NULL,
      sabqi_status TEXT NOT NULL,
      amukhata_status TEXT NOT NULL,
      honors JSONB NOT NULL DEFAULT '[]'::jsonb,
      subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
      teacher_note TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS directory_contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      department_or_class TEXT NOT NULL,
      guardian_or_title TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ledger_entries (
      id TEXT PRIMARY KEY,
      entry_date TEXT NOT NULL,
      type TEXT NOT NULL,
      fund TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      student_or_payee_id TEXT,
      amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      recorded_by TEXT
    )
  `;

  // Safe non-destructive upgrades for Maker-Checker, Month Reconciliation, Repair Jobs & Bank Slips
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'ACTIVE'`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS flag_note TEXT`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS verified_by TEXT`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS billing_month TEXT`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS project_tag TEXT`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS bank_slip_no TEXT`;
  await sql`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS collected_via TEXT`;

  await sql`
    CREATE TABLE IF NOT EXISTS enrolled_students (
      student_id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      class_level TEXT NOT NULL,
      monthly_fee INTEGER NOT NULL DEFAULT 1500,
      guardian_name TEXT NOT NULL DEFAULT '',
      guardian_phone TEXT NOT NULL DEFAULT ''
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS teacher_payroll_roster (
      teacher_id TEXT PRIMARY KEY,
      teacher_name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      monthly_salary INTEGER NOT NULL DEFAULT 12000
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS print_orders (
      id TEXT PRIMARY KEY,
      item_title TEXT NOT NULL,
      order_type TEXT NOT NULL,
      vendor_name TEXT NOT NULL,
      quantity TEXT NOT NULL,
      total_cost INTEGER NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Ordered',
      due_date TEXT NOT NULL DEFAULT '',
      voucher_id TEXT,
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS office_tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      assigned_to TEXT NOT NULL,
      category TEXT NOT NULL,
      due_date TEXT NOT NULL DEFAULT '',
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      completed_by TEXT,
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      author_name TEXT NOT NULL,
      relation TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `;

  const existingApps = await sql`SELECT COUNT(*)::int AS count FROM applications`;
  if (Number(existingApps[0]?.count ?? 0) === 0) {
    for (const app of INITIAL_APPLICATIONS) {
      await sql`
        INSERT INTO applications (
          id, student_name, date_of_birth, department, class_level,
          residential_type, guardian_name, phone, address, status, created_at
        ) VALUES (
          ${app.id}, ${app.studentName}, ${app.dateOfBirth}, ${app.department},
          ${app.classLevel}, ${app.residentialType}, ${app.guardianName},
          ${app.phone}, ${app.address}, ${app.status}, ${app.createdAt}
        ) ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const existingProg = await sql`SELECT COUNT(*)::int AS count FROM student_progress`;
  if (Number(existingProg[0]?.count ?? 0) === 0) {
    for (const p of INITIAL_PROGRESS) {
      await sql`
        INSERT INTO student_progress (
          student_id, student_name, class_level, department, guardian_phone,
          attendance_pct, completed_paras, current_para, sabaq_today,
          sabqi_status, amukhata_status, honors, subjects, teacher_note, updated_at
        ) VALUES (
          ${p.studentId}, ${p.studentName}, ${p.classLevel}, ${p.department},
          ${p.guardianPhone}, ${p.attendancePct}, ${p.completedParas}, ${p.currentPara},
          ${p.sabaqToday}, ${p.sabqiStatus}, ${p.amukhataStatus},
          ${JSON.stringify(p.honors)}::jsonb, ${JSON.stringify(p.subjects)}::jsonb,
          ${p.teacherNote}, ${p.updatedAt}
        ) ON CONFLICT (student_id) DO NOTHING
      `;
    }
  }

  const existingStudents = await sql`SELECT COUNT(*)::int AS count FROM enrolled_students`;
  if (Number(existingStudents[0]?.count ?? 0) === 0) {
    for (const p of INITIAL_PROGRESS) {
      const defaultFee = p.classLevel.toLowerCase().includes('hifz') ? 4500 : 1500;
      await sql`
        INSERT INTO enrolled_students (
          student_id, student_name, class_level, monthly_fee, guardian_name, guardian_phone
        ) VALUES (
          ${p.studentId}, ${p.studentName}, ${p.classLevel}, ${defaultFee}, 'Guardian', ${p.guardianPhone}
        ) ON CONFLICT (student_id) DO NOTHING
      `;
    }
  }

  const existingContacts = await sql`SELECT COUNT(*)::int AS count FROM directory_contacts`;
  if (Number(existingContacts[0]?.count ?? 0) === 0) {
    for (const c of INITIAL_CONTACTS) {
      await sql`
        INSERT INTO directory_contacts (
          id, name, role, department_or_class, guardian_or_title, phone, address
        ) VALUES (
          ${c.id}, ${c.name}, ${c.role}, ${c.departmentOrClass},
          ${c.guardianOrTitle}, ${c.phone}, ${c.address}
        ) ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const existingTeachers = await sql`SELECT COUNT(*)::int AS count FROM teacher_payroll_roster`;
  if (Number(existingTeachers[0]?.count ?? 0) === 0) {
    for (const c of INITIAL_CONTACTS) {
      if (c.role !== 'Student & Parent') {
        const defaultSalary = c.role.includes('Head') ? 18000 : 12000;
        await sql`
          INSERT INTO teacher_payroll_roster (
            teacher_id, teacher_name, role_title, phone, monthly_salary
          ) VALUES (
            ${c.id}, ${c.name}, ${c.role}, ${c.phone}, ${defaultSalary}
          ) ON CONFLICT (teacher_id) DO NOTHING
        `;
      }
    }
  }

  const existingLedger = await sql`SELECT COUNT(*)::int AS count FROM ledger_entries`;
  if (Number(existingLedger[0]?.count ?? 0) === 0) {
    for (const l of INITIAL_LEDGER) {
      await sql`
        INSERT INTO ledger_entries (
          id, entry_date, type, fund, category, description,
          student_or_payee_id, amount, payment_method, billing_month
        ) VALUES (
          ${l.id}, ${l.date}, ${l.type}, ${l.fund}, ${l.category},
          ${l.description}, ${l.studentOrPayeeId ?? null}, ${l.amount},
          ${l.paymentMethod}, ${l.date.slice(0, 7)}
        ) ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const existingTasks = await sql`SELECT COUNT(*)::int AS count FROM office_tasks`;
  if (Number(existingTasks[0]?.count ?? 0) === 0) {
    const today = new Date().toISOString().split('T')[0];
    await sql`
      INSERT INTO office_tasks (id, title, assigned_to, category, due_date, completed, created_at)
      VALUES
        ('TSK-101', 'Collect monthly tuition roster from Class 1–3 teachers', 'Computer Operator / Office', 'Accounts & Bank', ${today}, FALSE, ${today}),
        ('TSK-102', 'Prepare 2027 Annual Calendar draft for Head Teacher review', 'Computer Operator / Office', 'Printing & Calendar', ${today}, FALSE, ${today})
      ON CONFLICT (id) DO NOTHING
    `;
  }

  const existingFb = await sql`SELECT COUNT(*)::int AS count FROM feedback`;
  if (Number(existingFb[0]?.count ?? 0) === 0) {
    for (const f of INITIAL_FEEDBACK) {
      await sql`
        INSERT INTO feedback (id, author_name, relation, message, created_at)
        VALUES (${f.id}, ${f.authorName}, ${f.relation}, ${f.message}, ${f.createdAt})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  initialized = true;
  return sql;
}

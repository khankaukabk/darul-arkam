import { Resend } from 'resend';
import { FeedbackItem, StudentApplication } from '@/types/madrasha';

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.includes('REPLACE_ME')) return null;
  return new Resend(key);
}

export async function sendAdmissionEmails(app: StudentApplication) {
  const resend = getResend();
  if (!resend) return;

  const from =
    process.env.RESEND_FROM_EMAIL || 'Darul Arkam Madrasha <noreply@growsharecapital.org>';
  const officeEmail = process.env.OFFICE_NOTIFY_EMAIL;

  try {
    if (officeEmail) {
      await resend.emails.send({
        from,
        to: [officeEmail],
        subject: `New Admission Application: ${app.studentName} (${app.id})`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;color:#0F172A">
            <h2 style="color:#0B2545;margin-bottom:4px">New Student Admission Sign-Up</h2>
            <p style="font-size:13px;color:#475569;margin-top:0">Darul Arkam Madrasha Online Portal</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Tracking ID</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.id}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Student Name</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.studentName}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Department & Class</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.department} — ${app.classLevel} (${app.residentialType})</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Guardian</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.guardianName}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Mobile</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.phone}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>Address</strong></td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${app.address}</td></tr>
            </table>
          </div>
        `,
      });
    }

    if (app.guardianEmail) {
      await resend.emails.send({
        from,
        to: [app.guardianEmail],
        subject: `Darul Arkam Madrasha Admission Slip — ${app.id}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;color:#0F172A">
            <h2 style="color:#0B2545;margin-bottom:4px">Assalamu Alaikum, ${app.guardianName}</h2>
            <p style="font-size:14px;line-height:1.6">We have received the online admission application for <strong>${app.studentName}</strong> (${app.classLevel}, ${app.residentialType}).</p>
            <div style="background:#F1F5F9;padding:16px;border-radius:12px;margin:16px 0">
              <div style="font-size:12px;color:#475569">Application Tracking ID</div>
              <div style="font-size:20px;font-weight:800;color:#0B2545;font-family:monospace">${app.id}</div>
            </div>
            <p style="font-size:13px;color:#475569">Please bring 2 passport-size photos and a birth certificate copy when visiting our office at Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram. Office Desk: 01816-802292.</p>
          </div>
        `,
      });
    }
  } catch (err) {
    console.error('Resend admission email error:', err);
  }
}

export async function sendFeedbackEmail(fb: FeedbackItem) {
  const resend = getResend();
  const officeEmail = process.env.OFFICE_NOTIFY_EMAIL;
  if (!resend || !officeEmail) return;

  const from =
    process.env.RESEND_FROM_EMAIL || 'Darul Arkam Madrasha <noreply@growsharecapital.org>';
  try {
    await resend.emails.send({
      from,
      to: [officeEmail],
      subject: `Portal Feedback from ${fb.authorName} (${fb.relation})`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;color:#0F172A">
          <h3 style="color:#0B2545">New Darul Arkam Portal Suggestion</h3>
          <p><strong>From:</strong> ${fb.authorName} (${fb.relation})</p>
          <p style="background:#F8FAFC;padding:14px;border-radius:10px;border:1px solid #E2E8F0">${fb.message}</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Resend feedback email error:', err);
  }
}

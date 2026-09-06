import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// ── SMTP Transporter ────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM_NAME = process.env.SMTP_FROM_NAME || 'SkillBridge';
const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'noreply@skillbridge.com';

// ── Shared HTML Layout ──────────────────────────────────────────────────────
function wrapInLayout(title: string, bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; }

    body {
      margin: 0;
      padding: 0;
      width: 100%;
      background-color: #f0f2f5;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1a1a2e;
    }

    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
    }

    .email-header {
      background: linear-gradient(135deg, #0f172a 0%, #064e3b 50%, #0f172a 100%);
      padding: 36px 40px;
      text-align: center;
    }

    .email-header h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.5px;
    }

    .email-header .subtitle {
      margin: 6px 0 0 0;
      font-size: 13px;
      color: #94a3b8;
      letter-spacing: 0.5px;
    }

    .email-body {
      padding: 40px;
    }

    .email-body h2 {
      margin: 0 0 16px 0;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
    }

    .email-body p {
      margin: 0 0 14px 0;
      font-size: 15px;
      line-height: 1.7;
      color: #374151;
    }

    .status-badge {
      display: inline-block;
      padding: 8px 20px;
      border-radius: 50px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.3px;
      margin: 8px 0 20px 0;
    }

    .status-applied { background-color: #dbeafe; color: #1e40af; }
    .status-under-review { background-color: #fef3c7; color: #92400e; }
    .status-shortlisted { background-color: #d1fae5; color: #065f46; }
    .status-interviewing { background-color: #ede9fe; color: #5b21b6; }
    .status-offered { background-color: #d1fae5; color: #065f46; border: 2px solid #10b981; }
    .status-rejected { background-color: #fef2f2; color: #991b1b; }

    .info-card {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 20px 24px;
      margin: 20px 0;
    }

    .info-card table {
      width: 100%;
      border-collapse: collapse;
    }

    .info-card td {
      padding: 6px 0;
      font-size: 14px;
      vertical-align: top;
    }

    .info-card .label {
      color: #64748b;
      font-weight: 600;
      width: 140px;
    }

    .info-card .value {
      color: #1e293b;
      font-weight: 500;
    }

    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #059669, #10b981);
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 700;
      margin: 20px 0;
      letter-spacing: 0.3px;
    }

    .email-footer {
      background-color: #f8fafc;
      border-top: 1px solid #e2e8f0;
      padding: 28px 40px;
      text-align: center;
    }

    .email-footer p {
      margin: 0 0 6px 0;
      font-size: 12px;
      color: #94a3b8;
      line-height: 1.5;
    }

    .email-footer .brand {
      font-weight: 700;
      color: #10b981;
    }

    .divider {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 24px 0;
    }
  </style>
</head>
<body>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding: 32px 16px; background-color: #f0f2f5;">
    <tr>
      <td align="center">
        <div class="email-container">
          <!-- Header -->
          <div class="email-header">
            <h1>⚡ SkillBridge</h1>
            <p class="subtitle">AI-Powered Job &amp; Skill Matching Platform</p>
          </div>

          <!-- Body -->
          <div class="email-body">
            ${bodyContent}
          </div>

          <!-- Footer -->
          <div class="email-footer">
            <p>This is an automated message from <span class="brand">SkillBridge</span>.</p>
            <p>Please do not reply directly to this email.</p>
            <p style="margin-top: 12px; font-size: 11px;">© ${new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ── Status-specific message content ─────────────────────────────────────────
function getStatusMessage(status: string): { heading: string; message: string; cssClass: string } {
  switch (status) {
    case 'Applied':
      return {
        heading: 'Application Received',
        message: 'Your application has been successfully submitted. Our team will review your profile and get back to you shortly.',
        cssClass: 'status-applied',
      };
    case 'Under Review':
      return {
        heading: 'Application Under Review',
        message: 'Great news! The hiring team is currently reviewing your application and qualifications. We appreciate your patience during this process.',
        cssClass: 'status-under-review',
      };
    case 'Shortlisted':
      return {
        heading: 'You\'ve Been Shortlisted! 🎯',
        message: 'Congratulations! Your profile stood out among the applicants and you have been shortlisted for the next stage. The recruiter will reach out to you with further details soon.',
        cssClass: 'status-shortlisted',
      };
    case 'Interviewing':
      return {
        heading: 'Interview Stage 🗓️',
        message: 'Exciting news! You have been selected to proceed to the interview stage. Please keep an eye on your inbox for scheduling details and interview preparation tips.',
        cssClass: 'status-interviewing',
      };
    case 'Offered':
      return {
        heading: 'Congratulations — You\'ve Received an Offer! 🎉',
        message: 'We are thrilled to inform you that you have been extended an offer for this position! Please review the details and respond at your earliest convenience.',
        cssClass: 'status-offered',
      };
    case 'Rejected':
      return {
        heading: 'Application Update',
        message: 'Thank you for your interest in this position and the time you invested in the application process. After careful consideration, the team has decided to move forward with other candidates. We encourage you to continue exploring opportunities on SkillBridge — your skills are valuable, and the right match is out there.',
        cssClass: 'status-rejected',
      };
    default:
      return {
        heading: 'Application Status Update',
        message: `Your application status has been updated to: ${status}.`,
        cssClass: 'status-applied',
      };
  }
}

// ── Public: Send Application Status Email ───────────────────────────────────
export async function sendApplicationStatusEmail(
  recipientEmail: string,
  recipientName: string,
  jobTitle: string,
  companyName: string,
  newStatus: string
): Promise<void> {
  const { heading, message, cssClass } = getStatusMessage(newStatus);

  const bodyContent = `
    <h2>${heading}</h2>
    <p>Dear <strong>${recipientName}</strong>,</p>
    <p>${message}</p>

    <div class="info-card">
      <table>
        <tr>
          <td class="label">Position</td>
          <td class="value">${jobTitle}</td>
        </tr>
        <tr>
          <td class="label">Company</td>
          <td class="value">${companyName}</td>
        </tr>
        <tr>
          <td class="label">Current Status</td>
          <td class="value"><span class="status-badge ${cssClass}">${newStatus}</span></td>
        </tr>
      </table>
    </div>

    ${newStatus === 'Offered'
      ? '<p>Please log in to your SkillBridge account to review the full offer details and next steps.</p>'
      : newStatus === 'Rejected'
        ? '<p>We recommend keeping your profile updated and exploring other opportunities that match your skills. Don\'t hesitate to take skill assessments to earn verified badges and strengthen your candidacy.</p>'
        : '<p>You can track the latest updates on your application by logging into your SkillBridge dashboard.</p>'
    }

    <hr class="divider" />
    <p style="font-size: 13px; color: #94a3b8;">If you have any questions, please reach out to the hiring team through the SkillBridge messaging system.</p>
  `;

  try {
    await transporter.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to: recipientEmail,
      subject: `${heading} — ${jobTitle} at ${companyName}`,
      html: wrapInLayout(heading, bodyContent),
    });
    console.log(`✉️ Application status email sent to ${recipientEmail} [${newStatus}]`);
  } catch (error) {
    console.error('❌ Failed to send application status email:', error);
  }
}

// ── Public: Send Admin Action Email ─────────────────────────────────────────
export async function sendAdminActionEmail(
  recipientEmail: string,
  recipientName: string,
  action: 'user_suspended' | 'user_activated' | 'user_deleted' | 'user_role_changed' | 'company_verified' | 'company_rejected' | 'company_pending' | 'job_approved' | 'job_rejected',
  details?: Record<string, string>
): Promise<void> {
  let heading = '';
  let message = '';
  let extraContent = '';

  switch (action) {
    case 'user_suspended':
      heading = 'Account Suspended';
      message = 'Your SkillBridge account has been temporarily suspended by a platform administrator. During this period, you will be unable to access certain platform features.';
      extraContent = '<p>If you believe this was done in error, please contact our support team for assistance.</p>';
      break;
    case 'user_activated':
      heading = 'Account Activated ✅';
      message = 'Your SkillBridge account has been reactivated by a platform administrator. You now have full access to all platform features.';
      extraContent = '<p>Welcome back! You can log in and continue where you left off.</p>';
      break;
    case 'user_deleted':
      heading = 'Account Removal Notice';
      message = 'Your SkillBridge account has been removed by a platform administrator. All associated data has been flagged for deletion in accordance with our data retention policy.';
      extraContent = '<p>If you believe this was done in error or have any concerns, please reach out to our support team immediately.</p>';
      break;
    case 'user_role_changed':
      heading = 'Account Role Updated';
      message = `Your account role on SkillBridge has been updated by a platform administrator.`;
      if (details?.newRole) {
        extraContent = `
          <div class="info-card">
            <table>
              <tr><td class="label">New Role</td><td class="value">${details.newRole}</td></tr>
            </table>
          </div>
          <p>This change may affect the features and dashboards available to you. Please log in to review your updated access.</p>
        `;
      }
      break;
    case 'company_verified':
      heading = 'Company Verified ✅';
      message = 'Congratulations! Your company profile has been reviewed and verified by the SkillBridge administration team. Your job postings will now display a verified badge, increasing trust and visibility with job seekers.';
      if (details?.companyName) {
        extraContent = `
          <div class="info-card">
            <table>
              <tr><td class="label">Company</td><td class="value">${details.companyName}</td></tr>
              <tr><td class="label">Status</td><td class="value"><span class="status-badge status-shortlisted">Verified</span></td></tr>
            </table>
          </div>
        `;
      }
      break;
    case 'company_rejected':
      heading = 'Company Verification Update';
      message = 'After careful review, your company verification request has not been approved at this time. This may be due to incomplete information or documentation.';
      if (details?.companyName) {
        extraContent = `
          <div class="info-card">
            <table>
              <tr><td class="label">Company</td><td class="value">${details.companyName}</td></tr>
              <tr><td class="label">Status</td><td class="value"><span class="status-badge status-rejected">Not Verified</span></td></tr>
            </table>
          </div>
          <p>Please review and update your company profile with accurate details, then resubmit for verification.</p>
        `;
      }
      break;
    case 'company_pending':
      heading = 'Company Verification Pending';
      message = 'Your company verification status has been set back to pending review. Our team will re-evaluate your company profile shortly.';
      break;
    case 'job_approved':
      heading = 'Job Posting Approved ✅';
      message = 'Your job posting has been reviewed and approved by the SkillBridge moderation team. It is now live and visible to job seekers on the platform.';
      if (details?.jobTitle) {
        extraContent = `
          <div class="info-card">
            <table>
              <tr><td class="label">Position</td><td class="value">${details.jobTitle}</td></tr>
              <tr><td class="label">Status</td><td class="value"><span class="status-badge status-shortlisted">Approved & Live</span></td></tr>
            </table>
          </div>
        `;
      }
      break;
    case 'job_rejected':
      heading = 'Job Posting Not Approved';
      message = 'After review, your job posting has not been approved by the SkillBridge moderation team. This may be due to policy violations or incomplete information.';
      if (details?.jobTitle) {
        extraContent = `
          <div class="info-card">
            <table>
              <tr><td class="label">Position</td><td class="value">${details.jobTitle}</td></tr>
              <tr><td class="label">Status</td><td class="value"><span class="status-badge status-rejected">Not Approved</span></td></tr>
            </table>
          </div>
          <p>Please review your job posting content, ensure it meets our community guidelines, and resubmit if appropriate.</p>
        `;
      }
      break;
  }

  const bodyContent = `
    <h2>${heading}</h2>
    <p>Dear <strong>${recipientName}</strong>,</p>
    <p>${message}</p>
    ${extraContent}
    <hr class="divider" />
    <p style="font-size: 13px; color: #94a3b8;">This action was performed by a SkillBridge platform administrator. If you have questions or concerns, please contact our support team.</p>
  `;

  try {
    await transporter.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to: recipientEmail,
      subject: `${heading} — SkillBridge`,
      html: wrapInLayout(heading, bodyContent),
    });
    console.log(`✉️ Admin action email sent to ${recipientEmail} [${action}]`);
  } catch (error) {
    console.error('❌ Failed to send admin action email:', error);
  }
}

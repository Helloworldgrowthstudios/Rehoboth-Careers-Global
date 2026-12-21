# Rehoboth Careers Global — Neon Database & WhatsApp Setup

Your SIWES / Internship registration form saves every student submission **and both uploaded documents (SIWES letter + CV)** directly into **Neon Postgres**.

## 1. Neon Postgres Database (Connected)

- **Project:** `rehoboth-careers-global` (`weathered-shape-33186428`)
- **Table:** `siwes_registrations`
- **Vercel env var:** `DATABASE_URL` (set for Production, Preview, and Development)

To view student registrations anytime, open the **Neon Console → Tables → `siwes_registrations`**, or run:

```sql
SELECT id, full_name, matric_number, department, institution_level,
       email, whatsapp, track, preferred_company, fee_label,
       fee_acknowledged, payment_status, siwes_letter_name, cv_file_name, created_at
FROM siwes_registrations
ORDER BY created_at DESC;
```

## 2. WhatsApp Group Invite, Fee & Bank Details

Open `config.js` and fill in your live links/details:
```js
window.RCG_CONFIG = {
  programFeeLabel: '₦50,000',
  programFeeAmount: 50000,
  whatsappGroupUrl: 'https://chat.whatsapp.com/XXXXXXXXXXXX',
  whatsappNumber: '2348012345678',
  contactEmail: 'hello@rehobothcareersglobal.com',
  paymentBankName: 'Your Bank Name',
  paymentAccountName: 'Rehoboth Careers Global',
  paymentAccountNumber: '0123456789',
  paymentLinkUrl: ''
};
```

## 3. Optional Email Alerts (with Attachments)

If you also want an email copy of every submission with the SIWES letter and CV attached, add these environment variables in Vercel:
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `RESEND_FROM_EMAIL` (optional)

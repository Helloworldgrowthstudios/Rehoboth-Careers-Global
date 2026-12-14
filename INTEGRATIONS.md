# Rehoboth Careers Global — Integrations Setup (Google Sheets / Google Forms / Email / WhatsApp)

Your landing page includes a ready-to-use serverless endpoint at `api/submit-inquiry.js` and frontend configuration in `config.js`.

## 1. Google Sheets Integration (Recommended — 2 Minutes)

1. Create a Google Sheet with columns in Row 1:
   `Timestamp | Full Name | Email | WhatsApp | Track | Target Companies | Source`
2. Open **Extensions → Apps Script**, paste the code below, and click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
3. Copy the Web App URL and add it in Vercel under **Project Settings → Environment Variables**:
   - Name: `GOOGLE_SHEETS_WEBHOOK_URL`
   - Value: `https://script.google.com/macros/s/.../exec`

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    data.submittedAt || new Date().toISOString(),
    data.fullName || '',
    data.email || '',
    data.whatsapp || '',
    data.track || '',
    data.targetCompanies || '',
    data.source || 'Website'
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

*(Bonus: You can also add `MailApp.sendEmail('your@email.com', 'New Rehoboth Inquiry', ...)` inside `doPost` so Google Apps Script emails you automatically on every row added!)*

## 2. Direct Google Form Option (Alternative)

If you already have a Google Form:
1. Set `GOOGLE_FORM_ACTION_URL` in Vercel to your form's `formResponse` URL (`https://docs.google.com/forms/d/e/.../formResponse`).
2. Set `GOOGLE_FORM_ENTRIES` in Vercel to a JSON map of your form's `entry.*` field IDs:
   ```json
   {"fullName":"entry.111111","email":"entry.222222","whatsapp":"entry.333333","track":"entry.444444","targetCompanies":"entry.555555"}
   ```

## 3. Email Notifications

Set either:
- **Resend:** `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (and optional `RESEND_FROM_EMAIL`) in Vercel Environment Variables, **or**
- **Formspree:** `FORMSPREE_ENDPOINT` (`https://formspree.io/f/your-id`) in Vercel Environment Variables.

## 4. WhatsApp & Mailto Fallback

Open `config.js` and fill in your business WhatsApp number and contact email:
```js
window.RCG_CONFIG = {
  whatsappNumber: '2348012345678',
  contactEmail: 'hello@rehobothcareersglobal.com',
  googleFormUrl: ''
};
```
Then push to GitHub or redeploy on Vercel!

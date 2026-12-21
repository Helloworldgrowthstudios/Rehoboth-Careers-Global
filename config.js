/**
 * Rehoboth Careers Global — Frontend Contact, Fee & WhatsApp Config
 * Registrations and uploaded documents are saved automatically to Neon Postgres
 * via the server-side DATABASE_URL environment variable in Vercel.
 */
window.RCG_CONFIG = {
  // Program fee shown transparently upfront on the registration form
  programFeeLabel: '₦50,000',
  programFeeAmount: 50000,
  // WhatsApp group invite link shown after submitting, e.g. 'https://chat.whatsapp.com/XXXXXXXXXXXX'
  whatsappGroupUrl: '',
  // International format without '+' or spaces, e.g. '2348012345678'
  whatsappNumber: '',
  // Business email for mailto fallback, e.g. 'hello@rehobothcareersglobal.com'
  contactEmail: '',
  // Optional bank transfer / payment details (shown automatically once filled in)
  paymentBankName: '',
  paymentAccountName: '',
  paymentAccountNumber: '',
  paymentLinkUrl: ''
};

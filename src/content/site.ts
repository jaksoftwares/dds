// Single source for company facts used across the site, emails and footer.
// Change details here, not in components.

export const SITE = {
  name: "Dovepeak Technologies",
  domain: "dovepeaktechnologies.com",
  tagline: "Digital systems and partnership for growth.",
  description:
    "Dovepeak Technologies builds the digital systems organizations run on, and partners with them from the first idea to an established, growing business.",

  email: "info@dovepeaktechnologies.com",
  emailFrom: "info@dovepeaktechnologies.com",
  phoneDisplay: "0115 749 711",
  phoneIntl: "+254 115 749 711",
  whatsappNumber: "254115749711",
  whatsappText:
    "Hello Dovepeak Technologies, I'd like to book a consultation.",

  addressLine: "Nairobi, Kenya",
  hours: [
    { days: "Monday to Friday", time: "8:00 to 17:00" },
    { days: "Saturday", time: "9:00 to 17:00" },
  ],
  responseTime: "We reply within 2 working hours.",

  // Empty until the new account URLs are supplied. Empty links are hidden.
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    tiktok: "",
    x: "",
  },
} as const;

export function whatsappUrl(text: string = SITE.whatsappText): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

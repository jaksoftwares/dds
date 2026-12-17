// The eight digital system categories (brief section 3, pillar 01).

export type SystemCategory = {
  id: string; // anchor on /digital-systems
  title: string;
  covers: string[];
};

export const systems: SystemCategory[] = [
  {
    id: "websites-ecommerce",
    title: "Websites & E-commerce",
    covers: ["Corporate websites", "Landing pages", "Online stores", "Booking sites"],
  },
  {
    id: "web-mobile-apps",
    title: "Web & Mobile Applications",
    covers: ["Customer apps on Android, iOS and the web", "Client portals", "Staff portals"],
  },
  {
    id: "business-management",
    title: "Business Management Systems",
    covers: ["ERP", "CRM", "HR and payroll", "Inventory and POS", "Invoicing and accounting", "Procurement"],
  },
  {
    id: "sector-systems",
    title: "Sector Management Systems",
    covers: [
      "School and learning",
      "Hospital and clinic",
      "SACCO and microfinance",
      "Property",
      "Church and membership",
      "Hotel and reservations",
    ],
  },
  {
    id: "platforms-marketplaces",
    title: "Platforms & Marketplaces",
    covers: ["Multi-vendor marketplaces", "Job and service platforms", "E-learning", "Donor and membership platforms"],
  },
  {
    id: "payments-integrations",
    title: "Payments & Integrations",
    covers: ["M-Pesa, card and bank payments", "SMS, WhatsApp and email", "KRA eTIMS", "Third-party APIs"],
  },
  {
    id: "automation-data-ai",
    title: "Automation, Data & AI",
    covers: ["Workflow automation", "AI assistants", "Document processing", "Dashboards and reporting"],
  },
  {
    id: "cloud-security-support",
    title: "Cloud, Security & Support",
    covers: ["Hosting", "Domains and business email", "Backups", "Security", "Maintenance and support"],
  },
];

// Included with every system (brief section 3).
export const includedWithEverySystem = [
  "UI/UX design",
  "Brand identity",
  "SEO and digital marketing",
  "User training and handover",
  "Ongoing optimization",
];

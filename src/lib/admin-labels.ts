import { NEED_OPTIONS } from "@/content/needs";

export const LEAD_TYPE_LABEL: Record<string, string> = {
  enquiry: "Enquiry",
  consultation: "Consultation",
  newsletter: "Newsletter",
  product_notify: "Product notify",
};

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "closed", "not_a_fit"] as const;

export const LEAD_STATUS_LABEL: Record<(typeof LEAD_STATUSES)[number], string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  won: "Won",
  closed: "Closed",
  not_a_fit: "Not a fit",
};

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show: "No show",
};

export function needLabel(value: string | null | undefined): string {
  if (!value) return "Not given";
  return NEED_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

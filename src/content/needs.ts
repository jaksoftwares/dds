// What a visitor needs (contact form and links with ?need=). Used on the server and in the form.
export const NEED_OPTIONS = [
  { value: "digital_systems", label: "Digital Systems" },
  { value: "advisory", label: "Technology & Business Advisory" },
  { value: "venture_partnership", label: "Venture Partnership" },
  { value: "not_sure", label: "Not sure yet" },
] as const;

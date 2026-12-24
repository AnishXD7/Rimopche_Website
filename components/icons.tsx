const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const, "aria-hidden": true };

export const PhoneIcon = () => (
  <svg {...line}><path d="M8.2 4H5.4A1.4 1.4 0 0 0 4 5.5C4.6 13.4 10.6 19.4 18.5 20a1.4 1.4 0 0 0 1.5-1.4v-2.8l-4-1.6-1.7 2.1a12.6 12.6 0 0 1-6.6-6.6L9.8 8Z" /></svg>
);

export const MailIcon = () => (
  <svg {...line}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
);

export const FacebookIcon = () => (
  <svg {...line}><path d="M14.5 21v-7.5H17l.5-3h-3V8.7c0-1 .5-1.7 1.7-1.7h1.4V4.2A16 16 0 0 0 15.4 4c-2.4 0-3.9 1.5-3.9 4.1v2.4H9v3h2.5V21Z" /></svg>
);

export const InstagramIcon = () => (
  <svg {...line}><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><path d="M16.9 7.1h.01" strokeWidth="2.4" strokeLinecap="round" /></svg>
);

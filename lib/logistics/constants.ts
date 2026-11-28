// Ubuntu Africa platform constants — used across the app.
export const UBUNTUPORT = {
  register: "https://ubuntuport.com/register",
  forgotPassword: "https://ubuntuport.com/forgot-password",
  apiBase: "https://api.ubuntuport.com/v1",
  bookingBase: "https://ubuntuport.com/bco",
  site: "https://ubuntuport.com",
} as const;

export const SUPPORT = {
  phone: "+250791834736",
  email: "support@ubuntuport.com",
  hours: "Mon-Fri, 8am-6pm EAT",
} as const;

export const FOOTER_LINE = `© 2026 Ubuntu Africa. All rights reserved.  ·  ubuntuport.com  ·  ${SUPPORT.email}  ·  ${SUPPORT.phone}`;

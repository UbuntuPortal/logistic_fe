export const timezones = Intl.supportedValuesOf("timeZone").map(tz => {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    timeZoneName: "shortOffset",
  });

  const parts = formatter.formatToParts(now);
  const offset = parts.find(p => p.type === "timeZoneName")?.value || "";

  return {
    name: tz, // Full name e.g. "Africa/Lagos"
    offset, // e.g. "UTC+01:00"
    label: `${tz} (${offset})`,
  };
});

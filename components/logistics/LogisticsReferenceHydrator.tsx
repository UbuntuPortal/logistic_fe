"use client";
// Loads the platform's reference lists once per dashboard session.
//
// Ports, airports, carriers, container types, incoterms and commodities appear
// in pickers across several pages, so they are hydrated at the layout level
// rather than per page. Renders nothing.

import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function LogisticsReferenceHydrator() {
  useLogisticsHydrate({ reference: true });
  return null;
}

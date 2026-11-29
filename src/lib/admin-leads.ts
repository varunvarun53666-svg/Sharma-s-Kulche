import { queryOptions } from "@tanstack/react-query";
import { getAdminLeads } from "./leads.functions";
import type { Lead } from "./leads";

export type LeadFilters = { leadType: "all" | "catering" | "franchise"; status: "all" | "new" | "contacted" };

export function filterAdminLeads<T extends Pick<Lead, "lead_type" | "status">>(leads: T[], filters: LeadFilters) {
  return leads.filter((lead) =>
    (filters.leadType === "all" || lead.lead_type === filters.leadType) &&
    (filters.status === "all" || lead.status === filters.status)
  );
}

export const adminLeadsQuery = (filters: LeadFilters) => queryOptions({
  queryKey: ["admin-leads", filters],
  queryFn: () => getAdminLeads({ data: filters }),
});

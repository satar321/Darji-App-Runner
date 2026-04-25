// Zod runtime schemas (request/response validators)
export * from "./generated/api";

// Non-conflicting TypeScript types from generated/types
export type { AuthUser } from "./generated/types/authUser";
export { AuthUserRole } from "./generated/types/authUserRole";
export type { HealthStatus } from "./generated/types/healthStatus";
export type { ListMechanicsParams } from "./generated/types/listMechanicsParams";
export type { ListReportsParams } from "./generated/types/listReportsParams";
export type { Mechanic } from "./generated/types/mechanic";
export type { Report } from "./generated/types/report";
export { ReportStatus } from "./generated/types/reportStatus";
export { SetStaffRoleBodyRole } from "./generated/types/setStaffRoleBodyRole";
export type { StaffUser } from "./generated/types/staffUser";
export { StaffUserRole } from "./generated/types/staffUserRole";
export type { StatsOverview } from "./generated/types/statsOverview";
export type { StatsOverviewTopSpecialtiesItem } from "./generated/types/statsOverviewTopSpecialtiesItem";
export type { StatsOverviewTopVehicleTypesItem } from "./generated/types/statsOverviewTopVehicleTypesItem";
export { UpdateReportBodyStatus } from "./generated/types/updateReportBodyStatus";

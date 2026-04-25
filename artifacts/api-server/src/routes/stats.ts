import { Router, type IRouter, type Request, type Response } from "express";
import { eq, sql } from "drizzle-orm";
import { db, mechanicsTable, reportsTable } from "@workspace/db";
import { GetStatsOverviewResponse } from "@workspace/api-zod";
import { requireStaff } from "../lib/roles";

const router: IRouter = Router();

router.get("/stats/overview", requireStaff, async (_req: Request, res: Response) => {
  const [{ totalMechanics }] = await db
    .select({ totalMechanics: sql<number>`count(*)::int` })
    .from(mechanicsTable);

  const [{ onlineMechanics }] = await db
    .select({ onlineMechanics: sql<number>`count(*)::int` })
    .from(mechanicsTable)
    .where(eq(mechanicsTable.isOnline, true));

  const [{ pendingReports }] = await db
    .select({ pendingReports: sql<number>`count(*)::int` })
    .from(reportsTable)
    .where(eq(reportsTable.status, "pending"));

  const [{ resolvedReports }] = await db
    .select({ resolvedReports: sql<number>`count(*)::int` })
    .from(reportsTable)
    .where(eq(reportsTable.status, "resolved"));

  const topVehicleTypes = await db.execute<{
    vehicleType: string;
    count: number;
  }>(sql`
    SELECT unnest(${mechanicsTable.vehicleTypes}) AS "vehicleType",
           count(*)::int AS count
    FROM ${mechanicsTable}
    GROUP BY "vehicleType"
    ORDER BY count DESC
    LIMIT 5
  `);

  const topSpecialties = await db.execute<{
    specialty: string;
    count: number;
  }>(sql`
    SELECT unnest(${mechanicsTable.specialties}) AS specialty,
           count(*)::int AS count
    FROM ${mechanicsTable}
    GROUP BY specialty
    ORDER BY count DESC
    LIMIT 5
  `);

  res.json(
    GetStatsOverviewResponse.parse({
      totalMechanics,
      onlineMechanics,
      pendingReports,
      resolvedReports,
      topVehicleTypes: (topVehicleTypes.rows ?? topVehicleTypes) as Array<{
        vehicleType: string;
        count: number;
      }>,
      topSpecialties: (topSpecialties.rows ?? topSpecialties) as Array<{
        specialty: string;
        count: number;
      }>,
    }),
  );
});

export default router;

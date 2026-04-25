import { Router, type IRouter, type Request, type Response } from "express";
import { desc, eq } from "drizzle-orm";
import { db, reportsTable } from "@workspace/db";
import {
  ListReportsQueryParams,
  ListReportsResponse,
  CreateReportBody,
  UpdateReportParams,
  UpdateReportBody,
  UpdateReportResponse,
  DeleteReportParams,
} from "@workspace/api-zod";
import { requireStaff, requireOwner } from "../lib/roles";

const router: IRouter = Router();

router.get("/reports", requireStaff, async (req: Request, res: Response) => {
  const parsed = ListReportsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }
  const { status } = parsed.data;
  const rows = await db
    .select()
    .from(reportsTable)
    .where(status ? eq(reportsTable.status, status) : undefined)
    .orderBy(desc(reportsTable.createdAt));
  res.json(ListReportsResponse.parse(rows));
});

// Public: anyone can submit a breakdown report.
router.post("/reports", async (req: Request, res: Response) => {
  const parsed = CreateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", issues: parsed.error.issues });
    return;
  }
  const [row] = await db
    .insert(reportsTable)
    .values({ ...parsed.data, status: "pending" })
    .returning();
  res.status(201).json(UpdateReportResponse.parse(row));
});

router.patch("/reports/:id", requireStaff, async (req: Request, res: Response) => {
  const params = UpdateReportParams.safeParse(req.params);
  const body = UpdateReportBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(reportsTable)
    .set(body.data)
    .where(eq(reportsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(UpdateReportResponse.parse(row));
});

router.delete("/reports/:id", requireOwner, async (req: Request, res: Response) => {
  const parsed = DeleteReportParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const result = await db
    .delete(reportsTable)
    .where(eq(reportsTable.id, parsed.data.id))
    .returning({ id: reportsTable.id });
  if (!result.length) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});

export default router;

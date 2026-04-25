import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, mechanicsTable } from "@workspace/db";
import {
  ListMechanicsQueryParams,
  ListMechanicsResponse,
  CreateMechanicBody,
  GetMechanicParams,
  GetMechanicResponse,
  UpdateMechanicParams,
  UpdateMechanicBody,
  UpdateMechanicResponse,
  DeleteMechanicParams,
  SetMechanicStatusParams,
  SetMechanicStatusBody,
  SetMechanicStatusResponse,
} from "@workspace/api-zod";
import { requireStaff, requireOwner } from "../lib/roles";

const router: IRouter = Router();

router.get("/mechanics", async (req: Request, res: Response) => {
  const parsed = ListMechanicsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }
  const { vehicleType, specialty, online, search } = parsed.data;

  const conds = [] as ReturnType<typeof eq>[];
  if (typeof online === "boolean") {
    conds.push(eq(mechanicsTable.isOnline, online));
  }
  if (vehicleType) {
    conds.push(sql`${mechanicsTable.vehicleTypes} @> ARRAY[${vehicleType}]::text[]`);
  }
  if (specialty) {
    conds.push(sql`${mechanicsTable.specialties} @> ARRAY[${specialty}]::text[]`);
  }
  if (search) {
    const like = `%${search}%`;
    const searchCond = or(
      ilike(mechanicsTable.name, like),
      ilike(mechanicsTable.addressText, like),
      ilike(mechanicsTable.notes, like),
    );
    if (searchCond) conds.push(searchCond);
  }

  const rows = await db
    .select()
    .from(mechanicsTable)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(mechanicsTable.isOnline), desc(mechanicsTable.createdAt));

  res.json(ListMechanicsResponse.parse(rows));
});

router.get("/mechanics/:id", async (req: Request, res: Response) => {
  const parsed = GetMechanicParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(mechanicsTable)
    .where(eq(mechanicsTable.id, parsed.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(GetMechanicResponse.parse(row));
});

router.post("/mechanics", requireStaff, async (req: Request, res: Response) => {
  const parsed = CreateMechanicBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", issues: parsed.error.issues });
    return;
  }
  const [row] = await db
    .insert(mechanicsTable)
    .values({
      ...parsed.data,
      lastSeen: parsed.data.isOnline ? new Date() : null,
    })
    .returning();
  res.status(201).json(GetMechanicResponse.parse(row));
});

router.patch("/mechanics/:id", requireStaff, async (req: Request, res: Response) => {
  const params = UpdateMechanicParams.safeParse(req.params);
  const body = UpdateMechanicBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const updateData: Record<string, unknown> = { ...body.data };
  if (typeof body.data.isOnline === "boolean") {
    updateData.lastSeen = body.data.isOnline ? new Date() : null;
  }
  const [row] = await db
    .update(mechanicsTable)
    .set(updateData)
    .where(eq(mechanicsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(UpdateMechanicResponse.parse(row));
});

router.delete("/mechanics/:id", requireOwner, async (req: Request, res: Response) => {
  const parsed = DeleteMechanicParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const result = await db
    .delete(mechanicsTable)
    .where(eq(mechanicsTable.id, parsed.data.id))
    .returning({ id: mechanicsTable.id });
  if (!result.length) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});

router.patch(
  "/mechanics/:id/status",
  requireStaff,
  async (req: Request, res: Response) => {
    const params = SetMechanicStatusParams.safeParse(req.params);
    const body = SetMechanicStatusBody.safeParse(req.body);
    if (!params.success || !body.success) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const [row] = await db
      .update(mechanicsTable)
      .set({
        isOnline: body.data.isOnline,
        lastSeen: body.data.isOnline ? new Date() : null,
      })
      .where(eq(mechanicsTable.id, params.data.id))
      .returning();
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(SetMechanicStatusResponse.parse(row));
  },
);

export default router;

import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, ne } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  ListStaffResponse,
  SetStaffRoleBody,
  SetStaffRoleResponse,
} from "@workspace/api-zod";
import { requireOwner } from "../lib/roles";

const router: IRouter = Router();

router.get("/staff", requireOwner, async (_req: Request, res: Response) => {
  const rows = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      profileImageUrl: usersTable.profileImageUrl,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));

  // Cast role through zod parser to validate enum values.
  res.json(
    ListStaffResponse.parse(
      rows.map((r) => ({
        ...r,
        role: (r.role ?? "user") as "owner" | "supervisor" | "user",
      })),
    ),
  );
});

router.post("/staff/role", requireOwner, async (req: Request, res: Response) => {
  const parsed = SetStaffRoleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const { userId, role } = parsed.data;

  // Owner cannot demote themselves or change another owner.
  const [target] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));
  if (!target) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (target.role === "owner") {
    res.status(403).json({ error: "Cannot change owner role" });
    return;
  }

  const [row] = await db
    .update(usersTable)
    .set({ role })
    .where(and(eq(usersTable.id, userId), ne(usersTable.role, "owner")))
    .returning({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      profileImageUrl: usersTable.profileImageUrl,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    });
  if (!row) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(
    SetStaffRoleResponse.parse({
      ...row,
      role: (row.role ?? "user") as "owner" | "supervisor" | "user",
    }),
  );
});

export default router;

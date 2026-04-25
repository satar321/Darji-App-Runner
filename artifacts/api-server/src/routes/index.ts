import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import storageRouter from "./storage";
import mechanicsRouter from "./mechanics";
import reportsRouter from "./reports";
import staffRouter from "./staff";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(mechanicsRouter);
router.use(reportsRouter);
router.use(staffRouter);
router.use(statsRouter);

export default router;

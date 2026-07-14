import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import lawyersRouter from "./lawyers";
import intakeRouter from "./intake";
import matchesRouter from "./matches";
import documentsRouter from "./documents";
import threadsRouter from "./threads";
import storageRouter from "./storage";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(lawyersRouter);
router.use(intakeRouter);
router.use(matchesRouter);
router.use(documentsRouter);
router.use(threadsRouter);
router.use(storageRouter);
router.use(adminRouter);

export default router;

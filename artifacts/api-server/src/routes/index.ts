import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import lawyersRouter from "./lawyers";
import intakeRouter from "./intake";
import matchesRouter from "./matches";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(lawyersRouter);
router.use(intakeRouter);
router.use(matchesRouter);

export default router;

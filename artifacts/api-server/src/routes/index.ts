import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import patientRouter from "./patient";
import doctorRouter from "./doctor";
import hospitalRouter from "./hospital";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(patientRouter);
router.use(doctorRouter);
router.use(hospitalRouter);

export default router;

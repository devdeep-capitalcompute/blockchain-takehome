import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { mint, burn, balance } from "../controllers/token.controller";

const router = Router();

router.post("/mint", asyncHandler(mint));
router.post("/burn", asyncHandler(burn));
router.get("/balance/:address", asyncHandler(balance));

export default router;

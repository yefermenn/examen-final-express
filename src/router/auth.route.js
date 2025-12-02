import { Router } from "express";
import { login, verifyOtp, getProfile, register } from "../controller/auth.controller.js";
import { authMiddleware } from "../middleware/token.middleware.js";

const router = Router();
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.get("/profile", getProfile);

export default router;

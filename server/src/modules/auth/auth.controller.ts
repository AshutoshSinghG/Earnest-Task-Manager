import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { AuthRequest } from "../../middleware/auth";

export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.register(req.body);
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });
        res.status(201).json({
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (err) {
        next(err);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.login(req.body);
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });
        res.json({
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (err) {
        next(err);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.cookies?.refreshToken;
        if (!token) {
            res.status(401).json({ error: "Refresh token required" });
            return;
        }
        const result = await authService.refresh(token);
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });
        res.json({
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (err) {
        next(err);
    }
};

export const logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        if (req.userId) {
            await authService.logout(req.userId);
        }
        res.clearCookie("refreshToken", { path: "/" });
        res.json({ message: "Logged out successfully" });
    } catch (err) {
        next(err);
    }
};

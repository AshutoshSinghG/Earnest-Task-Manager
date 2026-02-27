import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../lib/prisma";
import { env } from "../../config/env";
import { AppError } from "../../middleware/errorHandler";
import { RegisterInput, LoginInput } from "./auth.schema";

const generateTokens = (userId: string) => {
    const accessToken = jwt.sign({ userId }, env.JWT_ACCESS_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRY,
    });
    const refreshToken = jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
        expiresIn: env.REFRESH_TOKEN_EXPIRY,
    });
    return { accessToken, refreshToken };
};

export const register = async (data: RegisterInput) => {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError(409, "Email already registered");

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
        data: {
            email: data.email,
            name: data.name,
            password: hashedPassword,
        },
    });

    const tokens = generateTokens(user.id);
    await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken },
    });

    return {
        user: { id: user.id, email: user.email, name: user.name },
        ...tokens,
    };
};

export const login = async (data: LoginInput) => {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user) throw new AppError(401, "Invalid credentials");

    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) throw new AppError(401, "Invalid credentials");

    const tokens = generateTokens(user.id);
    await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken },
    });

    return {
        user: { id: user.id, email: user.email, name: user.name },
        ...tokens,
    };
};

export const refresh = async (token: string) => {
    try {
        const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string };
        const user = await prisma.user.findUnique({ where: { id: payload.userId } });

        if (!user || user.refreshToken !== token) {
            throw new AppError(401, "Invalid refresh token");
        }

        const tokens = generateTokens(user.id);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
        });

        return {
            user: { id: user.id, email: user.email, name: user.name },
            ...tokens,
        };
    } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError(401, "Invalid refresh token");
    }
};

export const logout = async (userId: string) => {
    await prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
    });
};

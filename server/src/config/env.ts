import dotenv from "dotenv";
dotenv.config();

export const env = {
    PORT: parseInt(process.env.PORT || "5000", 10),
    DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "access-secret-dev",
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "refresh-secret-dev",
    ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY || "15m",
    REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY || "7d",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
} as const;

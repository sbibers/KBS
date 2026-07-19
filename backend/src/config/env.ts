import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = [
    "DATABASE_URL",
    "JWT_SECRET"
] as const;

for (const key of requiredEnvVars) {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
}

const NODE_ENV = process.env.NODE_ENV ?? "development";
const JWT_SECRET = process.env.JWT_SECRET as string;

if (NODE_ENV === "production" && JWT_SECRET.length < 32) {
    throw new Error(
        "JWT_SECRET is too weak for production (minimum 32 characters required)"
    );
}

if (NODE_ENV !== "production" && JWT_SECRET.length < 32) {
    console.warn(
        "Warning: JWT_SECRET is shorter than the recommended 32 characters. This is only acceptable outside production."
    );
}

export const env = {
    NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL as string,
    JWT_SECRET,
    FRONTEND_URL: process.env.FRONTEND_URL ?? "http://localhost:3000",
    PORT: process.env.PORT ? Number(process.env.PORT) : 5000
};

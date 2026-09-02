import dotenv from "dotenv";

dotenv.config({ quiet: true });

const requiredEnvVars = [
    "DATABASE_URL",
    "JWT_SECRET",
    "PORT",
    "FRONTEND_URL",
    "NODE_ENV"
] as const;

function requireNonEmptyEnv(key: string): string {
    const value = process.env[key];

    if (value === undefined || value.trim() === "") {
        throw new Error(`Missing required environment variable: ${key}`);
    }

    return value.trim();
}

for (const key of requiredEnvVars) {
    requireNonEmptyEnv(key);
}

const NODE_ENV = requireNonEmptyEnv("NODE_ENV");
const JWT_SECRET = requireNonEmptyEnv("JWT_SECRET");
const FRONTEND_URL = requireNonEmptyEnv("FRONTEND_URL");

const optionalEnv = (key: string) => {
    const value = process.env[key]?.trim();
    return value || undefined;
};

const portRaw = requireNonEmptyEnv("PORT");
const PORT = Number(portRaw);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error(
        `Invalid environment variable PORT: "${portRaw}" must be an integer between 1 and 65535`
    );
}

if (NODE_ENV === "production" && JWT_SECRET.length < 32) {
    throw new Error(
        "JWT_SECRET is too weak for production (minimum 32 characters required)"
    );
}

if (NODE_ENV === "production" && FRONTEND_URL.includes("*")) {
    throw new Error(
        "FRONTEND_URL must not contain wildcards in production"
    );
}

const COUNTRY_DETECTION_MODE = optionalEnv("COUNTRY_DETECTION_MODE") ??
    (NODE_ENV === "production" ? "production" : "development");
if (!(["development", "production"] as const).includes(COUNTRY_DETECTION_MODE as "development" | "production")) {
    throw new Error('COUNTRY_DETECTION_MODE must be either "development" or "production"');
}

const DEV_COUNTRY_CODE = optionalEnv("DEV_COUNTRY_CODE")?.toUpperCase();
if (DEV_COUNTRY_CODE && !/^[A-Z]{2}$/.test(DEV_COUNTRY_CODE)) {
    throw new Error("DEV_COUNTRY_CODE must be a two-letter ISO country code");
}

export const env = {
    NODE_ENV,
    DATABASE_URL: requireNonEmptyEnv("DATABASE_URL"),
    JWT_SECRET,
    FRONTEND_URL,
    PORT,
    COUNTRY_DETECTION_MODE: COUNTRY_DETECTION_MODE as "development" | "production",
    DEV_COUNTRY_CODE,
    UMAMI_URL: optionalEnv("UMAMI_URL"),
    UMAMI_WEBSITE_ID: optionalEnv("UMAMI_WEBSITE_ID"),
    UMAMI_API_KEY: optionalEnv("UMAMI_API_KEY"),
    UMAMI_USERNAME: optionalEnv("UMAMI_USERNAME"),
    UMAMI_PASSWORD: optionalEnv("UMAMI_PASSWORD")
};

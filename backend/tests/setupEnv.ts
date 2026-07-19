import dotenv from "dotenv";
import path from "path";

const result = dotenv.config({ path: path.resolve(__dirname, "../.env.test") });

if (result.error) {
    throw new Error(
        "tests/setupEnv.ts: could not load .env.test -- refusing to run tests without an " +
        "explicit test database configured. Without this, tests would silently fall back to " +
        "the real .env and could reset the real development database."
    );
}

if (!process.env.DATABASE_URL?.toLowerCase().includes("test")) {
    throw new Error(
        `Refusing to run tests: DATABASE_URL from .env.test does not look like a test ` +
        `database ("${process.env.DATABASE_URL}"). Expected the database name to contain "test".`
    );
}

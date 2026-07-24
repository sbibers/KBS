import dotenv from "dotenv";
import path from "path";

const result = dotenv.config({ path: path.resolve(__dirname, "../.env.test"), quiet: true });

if (result.error && !process.env.DATABASE_URL) {
    throw new Error(
        "tests/setupEnv.ts: could not load .env.test and DATABASE_URL is not set -- refusing to run " +
        "tests without an explicit test database configured. Without this, tests could reset the " +
        "real development database."
    );
}

if (!process.env.DATABASE_URL?.toLowerCase().includes("test")) {
    throw new Error(
        `Refusing to run tests: DATABASE_URL does not look like a test ` +
        `database ("${process.env.DATABASE_URL}"). Expected the database name to contain "test".`
    );
}

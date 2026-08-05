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

let testDatabaseName = "";
try {
    testDatabaseName = new URL(process.env.DATABASE_URL ?? "").pathname.slice(1).toLowerCase();
} catch {
    // The check below reports the existing safety error for malformed URLs.
}

if (!testDatabaseName.includes("test")) {
    throw new Error(
        `Refusing to run tests: DATABASE_URL does not look like a test ` +
        `database ("${process.env.DATABASE_URL}"). Expected the database name to contain "test".`
    );
}

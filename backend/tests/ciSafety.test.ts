import { resetDatabase } from "./helpers/db";

describe("CI / test database safety guard", () => {

    it("refuses to reset the database when DATABASE_URL does not look like a test database", async () => {
        const realTestUrl = process.env.DATABASE_URL;

        process.env.DATABASE_URL = "postgresql://test-user:test-credential@localhost:5432/KBS";

        try {
            await expect(resetDatabase()).rejects.toThrow(
                "resetDatabase() refused to run: DATABASE_URL does not look like a test database"
            );
        } finally {
            process.env.DATABASE_URL = realTestUrl;
        }
    });

    it("allows the reset when DATABASE_URL does look like a test database", async () => {
        expect(process.env.DATABASE_URL?.toLowerCase()).toContain("test");

        await expect(resetDatabase()).resolves.not.toThrow();
    });

});

describe("Environment validation", () => {

    const originalEnv = { ...process.env };

    afterEach(() => {
        process.env = { ...originalEnv };
        jest.resetModules();
    });

    const loadEnv = () => {
        jest.isolateModules(() => {
            require("../src/config/env");
        });
    };

    const setValidEnv = () => {
        process.env.DATABASE_URL = "postgresql://test-user:test-credential@localhost:5432/test";
        process.env.JWT_SECRET = "a".repeat(32);
        process.env.PORT = "5000";
        process.env.FRONTEND_URL = "http://localhost:5173";
        process.env.NODE_ENV = "development";
    };

    it("throws when DATABASE_URL is missing", () => {
        setValidEnv();
        process.env.DATABASE_URL = "";

        expect(loadEnv).toThrow("Missing required environment variable: DATABASE_URL");
    });

    it("throws when JWT_SECRET is empty", () => {
        setValidEnv();
        process.env.JWT_SECRET = "   ";

        expect(loadEnv).toThrow("Missing required environment variable: JWT_SECRET");
    });

    it("throws when PORT is missing", () => {
        setValidEnv();
        process.env.PORT = "";

        expect(loadEnv).toThrow("Missing required environment variable: PORT");
    });

    it("throws when PORT is not a valid integer", () => {
        setValidEnv();
        process.env.PORT = "not-a-port";

        expect(loadEnv).toThrow("Invalid environment variable PORT");
    });

    it("throws when FRONTEND_URL is missing", () => {
        setValidEnv();
        process.env.FRONTEND_URL = "";

        expect(loadEnv).toThrow("Missing required environment variable: FRONTEND_URL");
    });

    it("throws when NODE_ENV is missing", () => {
        setValidEnv();
        process.env.NODE_ENV = "";

        expect(loadEnv).toThrow("Missing required environment variable: NODE_ENV");
    });

    it("throws when FRONTEND_URL contains a wildcard in production", () => {
        setValidEnv();
        process.env.NODE_ENV = "production";
        process.env.FRONTEND_URL = "*";

        expect(loadEnv).toThrow("FRONTEND_URL must not contain wildcards in production");
    });

});

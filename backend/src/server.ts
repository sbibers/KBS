import { env } from "./config/env";
import app from "./app";
import { analyticsService } from "./services/analytics.service";

const dropRuntimePrivileges = () => {
    if (typeof process.getuid !== "function" || process.getuid() !== 0) return;

    process.setgid?.(1000);
    process.setuid?.(1000);
    console.info("[server] runtime privileges dropped to UID/GID 1000");
};

const start = async () => {
    try {
        await analyticsService.runStartupDiagnostic();
    } catch {
        // The diagnostic is intentionally non-fatal. The protected health
        // endpoint exposes its current state and report endpoints return 503.
        console.error("[analytics] startup diagnostic could not complete");
    } finally {
        dropRuntimePrivileges();
    }

    app.listen(env.PORT);
};

void start();

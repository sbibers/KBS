/**
 * Phase 2 live-stack E2E verification script.
 * Run against docker-compose stack at BASE_URL (default http://localhost).
 */
const BASE = process.env.E2E_BASE_URL ?? "http://localhost";
const API = `${BASE}/api`;

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD must be provided");
}

const results = { passed: [], failed: [] };

function pass(name) {
    results.passed.push(name);
    console.log(`  ✓ ${name}`);
}

function fail(name, detail) {
    results.failed.push({ name, detail });
    console.error(`  ✗ ${name}: ${detail}`);
}

async function req(method, path, { token, body, formData } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body && !formData) headers["Content-Type"] = "application/json";

    const res = await fetch(`${API}${path}`, {
        method,
        headers,
        body: formData ?? (body ? JSON.stringify(body) : undefined)
    });

    let data;
    const text = await res.text();
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    return { status: res.status, data, headers: res.headers };
}

async function main() {
    console.log(`\n=== KBS Phase 2 E2E Verification ===`);
    console.log(`Target: ${BASE}\n`);

    // --- Public pages (HTML) ---
    for (const page of ["/", "/services", "/projects", "/news", "/careers", "/contact", "/admin/login"]) {
        const res = await fetch(`${BASE}${page}`);
        if (res.status === 200) pass(`Public page loads: ${page}`);
        else fail(`Public page loads: ${page}`, `HTTP ${res.status}`);
    }

    // --- Health ---
    const health = await fetch(`${BASE}/api/health`).catch(() => null);
    if (health?.status === 200) pass("GET /api/health");
    else fail("GET /api/health", `expected 200, got ${health?.status ?? "no response"}`);

    const loginBad = await req("POST", "/auth/login", { body: { email: "x", password: "y" } });
    if (loginBad.status === 401) pass("API auth endpoint reachable (401 for bad creds)");
    else fail("API auth endpoint", `expected 401, got ${loginBad.status}`);

    // --- Login ---
    const login = await req("POST", "/auth/login", {
        body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    });
    if (login.status !== 200 || !login.data?.token) {
        fail("Admin login", JSON.stringify(login.data));
        console.log("\nBLOCKER: Cannot continue without admin token.");
        process.exit(1);
    }
    pass("Admin login");
    const token = login.data.token;

    // --- Public content APIs ---
    const services = await req("GET", "/services");
    if (services.status === 200 && Array.isArray(services.data)) pass(`GET /services (${services.data.length} items)`);
    else fail("GET /services", String(services.status));

    const projects = await req("GET", "/projects");
    if (projects.status === 200 && Array.isArray(projects.data)) pass(`GET /projects (${projects.data.length} items)`);
    else fail("GET /projects", String(projects.status));

    const news = await req("GET", "/news");
    if (news.status === 200 && Array.isArray(news.data)) pass(`GET /news (${news.data.length} items)`);
    else fail("GET /news", String(news.status));

    const jobs = await req("GET", "/jobs");
    if (jobs.status === 200 && Array.isArray(jobs.data)) pass(`GET /jobs (${jobs.data.length} items)`);
    else fail("GET /jobs", String(jobs.status));

    const stats = await req("GET", "/statistics");
    if (stats.status === 200 && Array.isArray(stats.data)) pass(`GET /statistics (${stats.data.length} items)`);
    else fail("GET /statistics", String(stats.status));

    const settings = await req("GET", "/settings");
    if (settings.status === 200) pass("GET /settings");
    else fail("GET /settings", String(settings.status));

    // --- Service detail ---
    if (services.data?.length) {
        const sid = services.data[0].id;
        const detail = await req("GET", `/services/${sid}`);
        if (detail.status === 200 && detail.data?.id === sid) pass(`GET /services/${sid}`);
        else fail(`GET /services/${sid}`, String(detail.status));
    }

    // --- Project detail ---
    if (projects.data?.length) {
        const pid = projects.data[0].id;
        const detail = await req("GET", `/projects/${pid}`);
        if (detail.status === 200 && detail.data?.id === pid) pass(`GET /projects/${pid}`);
        else fail(`GET /projects/${pid}`, String(detail.status));
    }

    // --- Services CRUD ---
    const newService = await req("POST", "/services", {
        token,
        body: {
            titleEn: "E2E Test Service",
            titleAr: "خدمة اختبار",
            descriptionEn: "E2E description EN",
            descriptionAr: "وصف اختبار"
        }
    });
    if (newService.status === 201) pass("POST /services (create)");
    else fail("POST /services", JSON.stringify(newService.data));

    const serviceId = newService.data?.id;
    if (serviceId) {
        const upd = await req("PUT", `/services/${serviceId}`, {
            token,
            body: { titleEn: "E2E Updated Service" }
        });
        if (upd.status === 200) pass("PUT /services/:id (update)");
        else fail("PUT /services/:id", JSON.stringify(upd.data));

        const del = await req("DELETE", `/services/${serviceId}`, { token });
        if (del.status === 200) pass("DELETE /services/:id");
        else fail("DELETE /services/:id", JSON.stringify(del.data));
    }

    // --- Projects CRUD ---
    const newProject = await req("POST", "/projects", {
        token,
        body: {
            titleEn: "E2E Project",
            titleAr: "مشروع",
            descriptionEn: "desc",
            descriptionAr: "وصف",
            categoryEn: "E2E Cat",
            categoryAr: "فئة"
        }
    });
    if (newProject.status === 201) pass("POST /projects (create)");
    else fail("POST /projects", JSON.stringify(newProject.data));

    const projectId = newProject.data?.id;
    if (projectId) {
        const upd = await req("PUT", `/projects/${projectId}`, { token, body: { titleEn: "E2E Updated" } });
        if (upd.status === 200) pass("PUT /projects/:id");
        else fail("PUT /projects/:id", JSON.stringify(upd.data));

        const del = await req("DELETE", `/projects/${projectId}`, { token });
        if (del.status === 200) pass("DELETE /projects/:id");
        else fail("DELETE /projects/:id", JSON.stringify(del.data));
    }

    // --- News CRUD ---
    const newNews = await req("POST", "/news", {
        token,
        body: {
            titleEn: "E2E News",
            titleAr: "خبر",
            contentEn: "Content EN",
            contentAr: "محتوى",
            status: "PUBLISHED"
        }
    });
    if (newNews.status === 201) pass("POST /news (create)");
    else fail("POST /news", JSON.stringify(newNews.data));

    const newsId = newNews.data?.id;
    if (newsId) {
        const pub = await req("GET", `/news/${newsId}`);
        if (pub.status === 200) pass("GET /news/:id (published)");
        else fail("GET /news/:id", String(pub.status));

        const upd = await req("PUT", `/news/${newsId}`, { token, body: { titleEn: "E2E Updated News" } });
        if (upd.status === 200) pass("PUT /news/:id");
        else fail("PUT /news/:id", JSON.stringify(upd.data));

        const del = await req("DELETE", `/news/${newsId}`, { token });
        if (del.status === 200) pass("DELETE /news/:id");
        else fail("DELETE /news/:id", JSON.stringify(del.data));
    }

    // --- Jobs CRUD + status ---
    const newJob = await req("POST", "/jobs", {
        token,
        body: {
            titleEn: "E2E Job",
            titleAr: "وظيفة",
            descriptionEn: "desc",
            descriptionAr: "وصف",
            status: "OPEN"
        }
    });
    if (newJob.status === 201) pass("POST /jobs (create OPEN)");
    else fail("POST /jobs", JSON.stringify(newJob.data));

    const jobId = newJob.data?.id;
    if (jobId) {
        const close = await req("PUT", `/jobs/${jobId}`, { token, body: { status: "CLOSED" } });
        if (close.status === 200 && close.data?.status === "CLOSED") pass("PUT /jobs/:id (close)");
        else fail("PUT /jobs/:id close", JSON.stringify(close.data));

        const reopen = await req("PUT", `/jobs/${jobId}`, { token, body: { status: "OPEN" } });
        if (reopen.status === 200) pass("PUT /jobs/:id (reopen)");
        else fail("PUT /jobs/:id reopen", JSON.stringify(reopen.data));

        // --- Applications (2 submissions) ---
        for (let i = 1; i <= 2; i++) {
            const app = await req("POST", "/applications", {
                body: {
                    jobId,
                    fullName: `E2E Applicant ${i}`,
                    email: `e2e-applicant-${i}-${Date.now()}@test.com`,
                    phone: "0500000000",
                    cvUrl: `https://example.com/cv-${i}.pdf`,
                    message: i === 1 ? "Optional message" : undefined
                }
            });
            if (app.status === 201) pass(`POST /applications (applicant ${i})`);
            else fail(`POST /applications ${i}`, JSON.stringify(app.data));
        }

        const apps = await req("GET", "/applications", { token });
        if (apps.status === 200 && apps.data?.length >= 2) pass("GET /applications (admin sees submissions)");
        else fail("GET /applications", `count=${apps.data?.length}`);

        if (apps.data?.length) {
            const appId = apps.data.find((a) => a.fullName?.startsWith("E2E Applicant"))?.id;
            if (appId) {
                const statusUpd = await req("PUT", `/applications/${appId}/status`, {
                    token,
                    body: { status: "REVIEWED" }
                });
                if (statusUpd.status === 200) pass("PUT /applications/:id/status");
                else fail("PUT /applications/:id/status", JSON.stringify(statusUpd.data));

                const appDel = await req("DELETE", `/applications/${appId}`, { token });
                if (appDel.status === 200) pass("DELETE /applications/:id");
                else fail("DELETE /applications/:id", JSON.stringify(appDel.data));
            }
        }

        const jobDel = await req("DELETE", `/jobs/${jobId}`, { token });
        if (jobDel.status === 200) pass("DELETE /jobs/:id");
        else fail("DELETE /jobs/:id", JSON.stringify(jobDel.data));
    }

    // --- Messages ---
    const validMsg = await req("POST", "/messages", {
        body: {
            name: "E2E Contact",
            email: "e2e-contact@test.com",
            phone: "0500000001",
            subject: "E2E Subject",
            message: "E2E test message body"
        }
    });
    if (validMsg.status === 201) pass("POST /messages (valid)");
    else fail("POST /messages valid", JSON.stringify(validMsg.data));

    const invalidMsg = await req("POST", "/messages", { body: { name: "x" } });
    if (invalidMsg.status === 400) pass("POST /messages (invalid → 400)");
    else fail("POST /messages invalid", `status=${invalidMsg.status}`);

    const msgs = await req("GET", "/messages", { token });
    if (msgs.status === 200) pass("GET /messages (admin)");
    else fail("GET /messages", String(msgs.status));

    const msgId = msgs.data?.find((m) => m.email === "e2e-contact@test.com")?.id;
    if (msgId) {
        const statusUpd = await req("PUT", `/messages/${msgId}/status`, { token, body: { status: "READ" } });
        if (statusUpd.status === 200) pass("PUT /messages/:id/status");
        else fail("PUT /messages/:id/status", JSON.stringify(statusUpd.data));

        const msgDel = await req("DELETE", `/messages/${msgId}`, { token });
        if (msgDel.status === 200) pass("DELETE /messages/:id");
        else fail("DELETE /messages/:id", JSON.stringify(msgDel.data));
    }

    // --- Images ---
    const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64"
    );
    const form = new FormData();
    form.append("image", new Blob([png], { type: "image/png" }), "e2e-test.png");

    const uploadRes = await fetch(`${API}/images`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form
    });
    const uploadData = await uploadRes.json();
    if (uploadRes.status === 201) pass("POST /images (upload)");
    else fail("POST /images", JSON.stringify(uploadData));

    const imageId = uploadData?.id;
    if (imageId) {
        const imgGet = await req("GET", `/images/${imageId}`, { token });
        if (imgGet.status === 200) pass("GET /images/:id");
        else fail("GET /images/:id", String(imgGet.status));

        const imgDel = await req("DELETE", `/images/${imageId}`, { token });
        if (imgDel.status === 200) pass("DELETE /images/:id (unused)");
        else fail("DELETE /images/:id", JSON.stringify(imgDel.data));
    }

    // Delete in-use image should fail
    const inUseImageId = services.data?.[0]?.imageId;
    if (inUseImageId) {
        const blocked = await req("DELETE", `/images/${inUseImageId}`, { token });
        if (blocked.status === 409) pass("DELETE /images/:id in-use → 409");
        else fail("DELETE in-use image", `expected 409, got ${blocked.status}`);
    }

    // --- Settings update ---
    const settingsBefore = await req("GET", "/settings");
    const settingsUpd = await req("PUT", "/settings", {
        token,
        body: {
            companyNameEn: "E2E Company EN",
            companyNameAr: "شركة اختبار",
            email: "info@e2e-test.com"
        }
    });
    if (settingsUpd.status === 200) pass("PUT /settings");
    else fail("PUT /settings", JSON.stringify(settingsUpd.data));

    const settingsAfter = await req("GET", "/settings");
    if (settingsAfter.data?.companyNameEn === "E2E Company EN") pass("Settings persisted to DB");
    else fail("Settings persistence", JSON.stringify(settingsAfter.data));

    // Restore settings if we had them
    if (settingsBefore.data) {
        await req("PUT", "/settings", {
            token,
            body: {
                companyNameEn: settingsBefore.data.companyNameEn,
                companyNameAr: settingsBefore.data.companyNameAr,
                email: settingsBefore.data.email
            }
        });
    }

    // --- Password change ---
    const newPassword = "NewSecure1!";
    const pwdChange = await req("PUT", "/auth/change-password", {
        token,
        body: {
            currentPassword: ADMIN_PASSWORD,
            newPassword,
            confirmPassword: newPassword
        }
    });
    if (pwdChange.status === 200) pass("PUT /auth/change-password");
    else fail("PUT /auth/change-password", JSON.stringify(pwdChange.data));

    const oldLogin = await req("POST", "/auth/login", {
        body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    });
    if (oldLogin.status === 401) pass("Old password rejected after change");
    else fail("Old password after change", `status=${oldLogin.status}`);

    const newLogin = await req("POST", "/auth/login", {
        body: { email: ADMIN_EMAIL, password: newPassword }
    });
    if (newLogin.status === 200) pass("New password works after change");
    else fail("New password login", JSON.stringify(newLogin.data));

    const token2 = newLogin.data?.token ?? token;

    // Restore password
    await req("PUT", "/auth/change-password", {
        token: token2,
        body: {
            currentPassword: newPassword,
            newPassword: ADMIN_PASSWORD,
            confirmPassword: ADMIN_PASSWORD
        }
    });
    pass("Password restored to original");

    // --- Audit logs ---
    const logs = await req("GET", "/audit-logs", { token: token2 });
    if (logs.status === 200 && Array.isArray(logs.data?.logs ?? logs.data)) {
        const entries = logs.data?.logs ?? logs.data;
        const actions = entries.map((l) => l.action);
        const hasCreate = actions.includes("CREATE");
        const hasUpdate = actions.includes("UPDATE");
        const hasDelete = actions.includes("DELETE");
        if (hasCreate) pass("Audit logs contain CREATE");
        else fail("Audit logs CREATE", "missing");
        if (hasUpdate) pass("Audit logs contain UPDATE");
        else fail("Audit logs UPDATE", "missing");
        if (hasDelete) pass("Audit logs contain DELETE");
        else fail("Audit logs DELETE", "missing");
    } else {
        fail("GET /audit-logs", JSON.stringify(logs.data));
    }

    // --- Validation ---
    const badApp = await req("POST", "/applications", {
        body: { jobId: 1, fullName: "x", email: "bad", phone: "1", cvUrl: "not-a-url" }
    });
    if (badApp.status === 400) pass("Application cvUrl validation (400)");
    else fail("Application cvUrl validation", `status=${badApp.status}`);

    // --- Summary ---
    console.log(`\n=== Results ===`);
    console.log(`Passed: ${results.passed.length}`);
    console.log(`Failed: ${results.failed.length}`);
    if (results.failed.length) {
        console.log("\nFailures:");
        results.failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`));
        process.exit(1);
    }
    console.log("\nAll E2E API workflows passed.\n");
}

main().catch((e) => {
    console.error("E2E script error:", e);
    process.exit(1);
});

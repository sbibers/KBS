-- Refresh only KBS-owned service records. Unknown records using a reserved ID
-- are preserved because their editable English title does not match a known
-- KBS default.
INSERT INTO "Service" (
    "id", "titleEn", "titleAr", "descriptionEn", "descriptionAr", "status", "createdAt", "updatedAt"
)
VALUES
    (1001, 'Accounting Services', 'الخدمات المحاسبية', 'Online accounting, bookkeeping, monthly closing, bank reconciliation, and financial statements.', 'المحاسبة الإلكترونية، ومسك الدفاتر، والإغلاق المالي الشهري، والتسوية البنكية، والقوائم المالية.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1002, 'Tax Compliance & Advisory', 'الامتثال والاستشارات الضريبية', 'Income tax, sales tax (VAT), tax planning, clearance certificates, and advisory support.', 'ضريبة الدخل، وضريبة المبيعات (القيمة المضافة)، والتخطيط الضريبي، وشهادات المخالصة، والدعم الاستشاري.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1003, 'Virtual CFO Services', 'خدمات المدير المالي الافتراضي', 'Budgeting, financial planning, cash flow management, executive reporting, and KPI dashboards.', 'إعداد الموازنات، والتخطيط المالي، وإدارة التدفقات النقدية، والتقارير التنفيذية، ولوحات مؤشرات الأداء الرئيسية.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1004, 'Payroll Management', 'إدارة الرواتب', 'Payroll processing, social security calculations, reporting, and labour law compliance.', 'معالجة الرواتب، وحسابات الضمان الاجتماعي، وإعداد التقارير، والامتثال لقانون العمل.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1005, 'Financial Systems Design', 'تصميم الأنظمة المالية', 'System design, chart of accounts, process automation, policies, and system implementation.', 'تصميم الأنظمة، ودليل الحسابات، وأتمتة العمليات، والسياسات، وتنفيذ الأنظمة.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1006, 'Business Advisory', 'استشارات الأعمال', 'Restructuring, cost analysis, pricing strategy, internal controls, SOPs, and efficiency gains.', 'إعادة الهيكلة، وتحليل التكاليف، واستراتيجية التسعير، والضوابط الداخلية، وإجراءات التشغيل القياسية، وتحسين الكفاءة.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1007, 'Dashboards & Reporting', 'لوحات المعلومات والتقارير', 'Financial dashboards, KPIs, management reporting, performance analysis, and decision support.', 'لوحات المعلومات المالية، ومؤشرات الأداء الرئيسية، والتقارير الإدارية، وتحليل الأداء، ودعم القرار.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1008, 'AI-Powered Finance', 'الحلول المالية المدعومة بالذكاء الاصطناعي', 'Process automation, AI-driven reporting, digital transformation, and cloud-based solutions.', 'أتمتة العمليات، والتقارير المدعومة بالذكاء الاصطناعي، والتحول الرقمي، والحلول السحابية.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE
SET
    "titleEn" = EXCLUDED."titleEn",
    "titleAr" = EXCLUDED."titleAr",
    "descriptionEn" = EXCLUDED."descriptionEn",
    "descriptionAr" = EXCLUDED."descriptionAr",
    "status" = true,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE
    (EXCLUDED."id" = 1001 AND "Service"."titleEn" IN ('Accounting & Bookkeeping', 'Accounting Services')) OR
    (EXCLUDED."id" = 1002 AND "Service"."titleEn" IN ('Tax Consulting & Compliance', 'Tax Compliance & Advisory')) OR
    (EXCLUDED."id" = 1003 AND "Service"."titleEn" IN ('Business Consulting', 'Virtual CFO Services')) OR
    (EXCLUDED."id" = 1004 AND "Service"."titleEn" IN ('Auditing & Assurance', 'Payroll Management')) OR
    (EXCLUDED."id" = 1005 AND "Service"."titleEn" IN ('Software & Digital Solutions', 'Financial Systems Design')) OR
    (EXCLUDED."id" = 1006 AND "Service"."titleEn" = 'Business Advisory') OR
    (EXCLUDED."id" = 1007 AND "Service"."titleEn" = 'Dashboards & Reporting') OR
    (EXCLUDED."id" = 1008 AND "Service"."titleEn" = 'AI-Powered Finance');

SELECT setval(
    pg_get_serial_sequence('"Service"', 'id'),
    GREATEST((SELECT COALESCE(MAX("id"), 1) FROM "Service"), 1008),
    true
);

-- Upgrade the exact About Us defaults created by the previous migrations.
-- Any administrator-edited About Us row is left untouched.
UPDATE "AboutPage"
SET
    "aboutTextEn" = E'KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services. We help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\nAs a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.',
    "aboutTextAr" = E'KBS هي شركة متخصصة في المحاسبة واستشارات الأعمال، تقدم خدمات الإدارة المالية والمحاسبة الإلكترونية والاستشارات الضريبية واستشارات الأعمال. نساعد الشركات على بناء أنظمة مالية متينة، وتبسيط عملياتها المالية، وضمان الامتثال للأنظمة، واتخاذ قرارات مدروسة تستند إلى بيانات مالية دقيقة.\n\nوباعتبارنا شريكاً مالياً استراتيجياً، نقدم حلولاً مالية متكاملة تجمع بين الخبرة المهنية والتقنية الحديثة وأفضل الممارسات في القطاع لدعم نمو الأعمال وتحسين الأداء المالي وتحقيق الاستدامة على المدى الطويل.',
    "whyKbs" = '[{"en":"Specialised professional team\nAccounting, tax, and financial advisory specialists with deep cross-industry exposure.","ar":"فريق مهني متخصص\nمتخصصون في المحاسبة والضرائب والاستشارات المالية يتمتعون بخبرة واسعة في مختلف القطاعات."},{"en":"Technology-driven solutions\nCloud-based platforms and automation that replace manual effort with reliable process.","ar":"حلول قائمة على التقنية\nمنصات سحابية وأتمتة تستبدل الجهد اليدوي بعمليات موثوقة."},{"en":"Accurate financial reporting\nReporting you can act on — built for informed, timely management decisions.","ar":"تقارير مالية دقيقة\nتقارير قابلة للتنفيذ، مصممة لاتخاذ قرارات إدارية مدروسة وفي الوقت المناسب."},{"en":"Compliance expertise\nFull financial and tax compliance, managed proactively rather than reactively.","ar":"خبرة في الامتثال\nامتثال مالي وضريبي كامل يُدار بصورة استباقية لا تفاعلية."},{"en":"Long-term business partnership\nFlexible engagement models that scale as your business grows.","ar":"شراكة أعمال طويلة الأمد\nنماذج تعاون مرنة تتوسع مع نمو أعمالك."}]'::jsonb,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE
    "aboutTextEn" = E'KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services.\n\nWe help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\nAs a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.'
    AND "whyKbs" = '[{"en":"Comprehensive financial and business solutions under one roof.","ar":"حلول مالية وتجارية متكاملة تحت سقف واحد."},{"en":"Over 20 years of practical experience.","ar":"أكثر من 20 عاماً من الخبرة العملية."},{"en":"A specialized team of accounting, tax, and financial advisory professionals.","ar":"فريق متخصص من خبراء المحاسبة والضرائب والاستشارات المالية."},{"en":"Flexible solutions tailored to businesses of all sizes.","ar":"حلول مرنة مصممة لتناسب الشركات من جميع الأحجام."},{"en":"Cloud-based and technology-driven financial solutions.","ar":"حلول مالية سحابية قائمة على التقنية."},{"en":"Accurate financial reporting for informed decision-making.","ar":"تقارير مالية دقيقة لاتخاذ قرارات مدروسة."},{"en":"Full financial and tax compliance.","ar":"امتثال مالي وضريبي كامل."},{"en":"A strategic partner committed to supporting your business growth and creating long-term value.","ar":"شريك استراتيجي ملتزم بدعم نمو أعمالك وخلق قيمة طويلة الأمد."}]'::jsonb;

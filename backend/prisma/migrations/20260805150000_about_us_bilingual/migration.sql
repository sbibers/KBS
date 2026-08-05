-- Add independent English and Arabic company content fields.
ALTER TABLE "AboutPage"
    ADD COLUMN "aboutTextEn" TEXT,
    ADD COLUMN "aboutTextAr" TEXT;

UPDATE "AboutPage"
SET
    "aboutTextEn" = "aboutText",
    "aboutTextAr" = CASE
        WHEN "aboutText" = E'KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services.\n\nWe help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\nAs a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.'
        THEN E'KBS هي شركة متخصصة في المحاسبة والاستشارات التجارية، تقدم خدمات الإدارة المالية والمحاسبة الإلكترونية والاستشارات الضريبية واستشارات الأعمال.\n\nنساعد الشركات على بناء أنظمة مالية متينة، وتبسيط عملياتها المالية، وضمان الامتثال للأنظمة، واتخاذ قرارات مدروسة مبنية على بيانات مالية دقيقة.\n\nوباعتبارنا شريكاً مالياً استراتيجياً، نقدم حلولاً مالية متكاملة تجمع بين الخبرة المهنية والتقنية الحديثة وأفضل الممارسات في القطاع لدعم نمو الأعمال وتحسين الأداء المالي وتحقيق الاستدامة على المدى الطويل.'
        ELSE "aboutText"
    END;

ALTER TABLE "AboutPage"
    ALTER COLUMN "aboutTextEn" SET NOT NULL,
    ALTER COLUMN "aboutTextAr" SET NOT NULL,
    DROP COLUMN "aboutText";

-- Convert the original string list into bilingual point objects. The seeded
-- defaults receive their Arabic translation; custom legacy values are kept as
-- both languages until an administrator adds the Arabic copy.
UPDATE "AboutPage"
SET "whyKbs" = CASE
    WHEN "whyKbs" = '["Comprehensive financial and business solutions under one roof.","Over 20 years of practical experience.","A specialized team of accounting, tax, and financial advisory professionals.","Flexible solutions tailored to businesses of all sizes.","Cloud-based and technology-driven financial solutions.","Accurate financial reporting for informed decision-making.","Full financial and tax compliance.","A strategic partner committed to supporting your business growth and creating long-term value."]'::jsonb
    THEN '[{"en":"Comprehensive financial and business solutions under one roof.","ar":"حلول مالية وتجارية متكاملة تحت سقف واحد."},{"en":"Over 20 years of practical experience.","ar":"أكثر من 20 عاماً من الخبرة العملية."},{"en":"A specialized team of accounting, tax, and financial advisory professionals.","ar":"فريق متخصص من خبراء المحاسبة والضرائب والاستشارات المالية."},{"en":"Flexible solutions tailored to businesses of all sizes.","ar":"حلول مرنة مصممة لتناسب الشركات من جميع الأحجام."},{"en":"Cloud-based and technology-driven financial solutions.","ar":"حلول مالية سحابية قائمة على التقنية."},{"en":"Accurate financial reporting for informed decision-making.","ar":"تقارير مالية دقيقة لاتخاذ قرارات مدروسة."},{"en":"Full financial and tax compliance.","ar":"امتثال مالي وضريبي كامل."},{"en":"A strategic partner committed to supporting your business growth and creating long-term value.","ar":"شريك استراتيجي ملتزم بدعم نمو أعمالك وخلق قيمة طويلة الأمد."}]'::jsonb
    ELSE (
        SELECT COALESCE(
            jsonb_agg(jsonb_build_object('en', value, 'ar', value) ORDER BY ordinality),
            '[]'::jsonb
        )
        FROM jsonb_array_elements_text("whyKbs") WITH ORDINALITY AS legacy(value, ordinality)
    )
END
WHERE jsonb_typeof("whyKbs") = 'array';

-- Add bilingual employee fields and preserve existing profiles as the English
-- and Arabic fallback until their translations are edited in the CMS.
ALTER TABLE "Employee"
    ADD COLUMN "nameEn" VARCHAR(150),
    ADD COLUMN "nameAr" VARCHAR(150),
    ADD COLUMN "positionEn" VARCHAR(150),
    ADD COLUMN "positionAr" VARCHAR(150),
    ADD COLUMN "biographyEn" TEXT,
    ADD COLUMN "biographyAr" TEXT;

UPDATE "Employee"
SET
    "nameEn" = "name",
    "nameAr" = "name",
    "positionEn" = "position",
    "positionAr" = "position",
    "biographyEn" = "biography",
    "biographyAr" = "biography";

ALTER TABLE "Employee"
    ALTER COLUMN "nameEn" SET NOT NULL,
    ALTER COLUMN "nameAr" SET NOT NULL,
    ALTER COLUMN "positionEn" SET NOT NULL,
    ALTER COLUMN "positionAr" SET NOT NULL,
    ALTER COLUMN "biographyEn" SET NOT NULL,
    ALTER COLUMN "biographyAr" SET NOT NULL,
    DROP COLUMN "name",
    DROP COLUMN "position",
    DROP COLUMN "biography";

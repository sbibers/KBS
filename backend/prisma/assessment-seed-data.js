// Initial bilingual assessment content supplied in
// "Client Assessment - English Arabic.xlsx". Scoring was not supplied, so
// every option intentionally starts at zero points and every question starts
// with scoring disabled. Administrators own all later scoring decisions.

const q = (number, en, ar, options, type = "SINGLE_CHOICE") => ({
    seedKey: `client-assessment-q${number}`,
    textEn: en,
    textAr: ar,
    type,
    isRequired: true,
    contributesToScore: false,
    displayOrder: number,
    options: options.map(([textEn, textAr], index) => ({
        seedKey: `client-assessment-q${number}-o${index + 1}`,
        textEn,
        textAr,
        points: 0,
        displayOrder: index
    }))
});

const assessmentSeedSections = [
    {
        seedKey: "client-assessment-company-profile",
        titleEn: "Company profile",
        titleAr: "ملف الشركة",
        descriptionEn: "Tell us about the company, its legal structure, market, and operating footprint.",
        descriptionAr: "عرّفنا بالشركة وهيكلها القانوني وسوقها ونطاق عملياتها.",
        displayOrder: 0,
        questions: [
            q(1, "Country of registration", "دولة التسجيل", [["Saudi Arabia", "المملكة العربية السعودية"], ["Iraq", "العراق"], ["Jordan", "الأردن"], ["Other", "أخرى"]]),
            q(2, "Legal form", "الشكل القانوني", [["Sole proprietorship", "مؤسسة فردية"], ["Limited liability company", "شركة ذات مسؤولية محدودة"], ["Partnership", "شركة تضامن"], ["Joint-stock company", "شركة مساهمة"], ["Branch of a foreign company", "فرع لشركة أجنبية"], ["Nonprofit organization", "منظمة غير ربحية"], ["Other", "أخرى"]]),
            q(3, "Main business activity", "النشاط التجاري الرئيسي", [["Professional services", "خدمات مهنية"], ["Trading/retail", "تجارة/تجزئة"], ["E-commerce", "تجارة إلكترونية"], ["Restaurants/hospitality", "مطاعم/ضيافة"], ["Construction/projects", "إنشاءات/مشاريع"], ["Manufacturing", "تصنيع"], ["Logistics", "خدمات لوجستية"], ["Healthcare", "رعاية صحية"], ["Real estate", "عقارات"], ["Technology/SaaS", "تقنية/برمجيات كخدمة"], ["Other", "أخرى"]]),
            q(4, "Number of years in operation", "عدد سنوات التشغيل", [["Pre-launch", "قبل الإطلاق"], ["Less than one year", "أقل من سنة"], ["1–3 years", "1–3 سنوات"], ["More than three years", "أكثر من ثلاث سنوات"]]),
            q(5, "Annual revenue range", "نطاق الإيرادات السنوية", [["Less than USD 100,000", "أقل من 100,000 دولار أمريكي"], ["USD 100,000–500,000", "100,000–500,000 دولار أمريكي"], ["USD 500,001–2 million", "500,001–2 مليون دولار أمريكي"], ["USD 2–10 million", "2–10 ملايين دولار أمريكي"], ["More than USD 10 million", "أكثر من 10 ملايين دولار أمريكي"]]),
            q(6, "Number of legal entities", "عدد الكيانات القانونية", [["One", "واحد"], ["Two", "اثنان"], ["Three to five", "ثلاثة إلى خمسة"], ["More than five", "أكثر من خمسة"]]),
            q(7, "Number of branches or operating locations", "عدد الفروع أو مواقع التشغيل", [["One", "واحد"], ["Two to three", "اثنان إلى ثلاثة"], ["Four to ten", "أربعة إلى عشرة"], ["More than ten", "أكثر من عشرة"]]),
            q(8, "Does the company operate in more than one country?", "هل تعمل الشركة في أكثر من دولة؟", [["No", "لا"], ["Yes", "نعم"]], "YES_NO")
        ]
    },
    {
        seedKey: "client-assessment-transaction-volume",
        titleEn: "Accounting transaction volume",
        titleAr: "حجم المعاملات المحاسبية",
        descriptionEn: "Help us understand the monthly volume and complexity of financial transactions.",
        descriptionAr: "ساعدنا على فهم الحجم الشهري للمعاملات المالية ومدى تعقيدها.",
        displayOrder: 1,
        questions: [
            q(9, "Approximate monthly sales invoices", "العدد التقريبي لفواتير المبيعات الشهرية", [["0–50", "0–50"], ["51–100", "51–100"], ["101–250", "101–250"], ["251–500", "251–500"], ["501–1,000", "501–1,000"], ["More than 1,000", "أكثر من 1,000"]]),
            q(10, "Approximate monthly supplier invoices and expense documents", "العدد التقريبي لفواتير الموردين ومستندات المصروفات شهريًا", [["0–50", "0–50"], ["51–100", "51–100"], ["101–250", "101–250"], ["251–500", "251–500"], ["501–1,000", "501–1,000"], ["More than 1,000", "أكثر من 1,000"]]),
            q(11, "Number of bank accounts", "عدد الحسابات البنكية", [["One", "واحد"], ["Two", "اثنان"], ["Three to five", "ثلاثة إلى خمسة"], ["More than five", "أكثر من خمسة"]]),
            q(12, "Number of monthly bank transactions", "عدد المعاملات البنكية الشهرية", [["Fewer than 100", "أقل من 100"], ["100–300", "100–300"], ["301–750", "301–750"], ["751–1,500", "751–1,500"], ["More than 1,500", "أكثر من 1,500"]]),
            q(13, "Payment channels used", "قنوات الدفع المستخدمة", [["Cash", "نقدًا"], ["Bank transfer", "تحويل بنكي"], ["Credit/debit cards", "بطاقات ائتمان/خصم"], ["Payment gateways", "بوابات الدفع"], ["Cash on delivery", "الدفع عند الاستلام"], ["Digital wallets", "المحافظ الرقمية"], ["Aggregators such as delivery applications", "منصات التجميع مثل تطبيقات التوصيل"]], "MULTIPLE_CHOICE"),
            q(14, "Does the company handle significant cash transactions?", "هل تتعامل الشركة مع معاملات نقدية كبيرة؟", [["No", "لا"], ["Limited", "محدودة"], ["Moderate", "متوسطة"], ["High volume", "حجم مرتفع"]]),
            q(15, "Number of currencies used", "عدد العملات المستخدمة", [["One", "واحد"], ["Two", "اثنان"], ["Three or more", "ثلاث أو أكثر"]])
        ]
    },
    {
        seedKey: "client-assessment-employees-payroll",
        titleEn: "Employees and payroll",
        titleAr: "الموظفون والرواتب",
        descriptionEn: "Describe the workforce and payroll compliance requirements.",
        descriptionAr: "صف القوى العاملة ومتطلبات الرواتب والامتثال.",
        displayOrder: 2,
        questions: [
            q(16, "Number of employees", "عدد الموظفين", [["0–2", "0–2"], ["3–5", "3–5"], ["6–15", "6–15"], ["16–30", "16–30"], ["31–50", "31–50"], ["More than 50", "أكثر من 50"]]),
            q(17, "Is payroll processing required?", "هل معالجة الرواتب مطلوبة؟", [["No", "لا"], ["Yes, fixed monthly salaries", "نعم، رواتب شهرية ثابتة"], ["Yes, with overtime, commissions, deductions, or bonuses", "نعم، مع ساعات إضافية أو عمولات أو استقطاعات أو مكافآت"]]),
            q(18, "Are there different employee categories?", "هل توجد فئات مختلفة من الموظفين؟", [["Local employees only", "موظفون محليون فقط"], ["Local and foreign employees", "موظفون محليون وأجانب"], ["Employees and contractors", "موظفون ومتعاقدون"], ["Multiple payroll groups", "مجموعات رواتب متعددة"]]),
            q(19, "Are social security, GOSI, WPS, or similar filings required?", "هل يلزم تقديم إقرارات للضمان الاجتماعي أو التأمينات أو حماية الأجور أو ما يماثلها؟", [["No", "لا"], ["Yes", "نعم"], ["Not sure", "غير متأكد"]])
        ]
    },
    {
        seedKey: "client-assessment-tax-compliance",
        titleEn: "Tax and compliance",
        titleAr: "الضرائب والامتثال",
        descriptionEn: "Identify applicable tax obligations, filing frequency, and outstanding compliance work.",
        descriptionAr: "حدد الالتزامات الضريبية ودورية الإقرارات وأعمال الامتثال المعلقة.",
        displayOrder: 3,
        questions: [
            q(20, "Which tax obligations apply?", "ما الالتزامات الضريبية المطبقة؟", [["VAT or sales tax", "ضريبة القيمة المضافة أو المبيعات"], ["Income tax", "ضريبة الدخل"], ["Zakat", "الزكاة"], ["Withholding tax", "ضريبة الاستقطاع"], ["Payroll-related taxes", "الضرائب المتعلقة بالرواتب"], ["Customs duties", "الرسوم الجمركية"], ["Excise tax", "الضريبة الانتقائية"], ["Transfer pricing", "تسعير المعاملات"], ["Other", "أخرى"], ["Not sure", "غير متأكد"]], "MULTIPLE_CHOICE"),
            q(21, "Frequency of VAT or sales-tax filing", "دورية تقديم إقرار ضريبة القيمة المضافة أو المبيعات", [["Not registered", "غير مسجل"], ["Annual", "سنوي"], ["Quarterly", "ربع سنوي"], ["Monthly", "شهري"], ["Not sure", "غير متأكد"]]),
            q(22, "Is electronic invoicing required?", "هل الفوترة الإلكترونية مطلوبة؟", [["No", "لا"], ["Yes", "نعم"], ["Not sure", "غير متأكد"]]),
            q(23, "Does the company have transactions with foreign suppliers or customers?", "هل لدى الشركة معاملات مع موردين أو عملاء أجانب؟", [["No", "لا"], ["Occasionally", "أحيانًا"], ["Regularly", "بانتظام"]]),
            q(24, "Does the company have transactions with related parties?", "هل لدى الشركة معاملات مع أطراف ذات علاقة؟", [["No", "لا"], ["Domestic related parties", "أطراف محلية ذات علاقة"], ["International related parties", "أطراف دولية ذات علاقة"], ["Not sure", "غير متأكد"]]),
            q(25, "Has the company received tax notices, penalties, or audit requests?", "هل تلقت الشركة إشعارات ضريبية أو غرامات أو طلبات تدقيق؟", [["No", "لا"], ["Yes, resolved", "نعم، تمت معالجتها"], ["Yes, outstanding", "نعم، ما زالت معلقة"]]),
            q(26, "Are previous tax returns or accounting periods incomplete?", "هل توجد إقرارات ضريبية أو فترات محاسبية سابقة غير مكتملة؟", [["No", "لا"], ["One incomplete period", "فترة واحدة غير مكتملة"], ["Several incomplete periods", "عدة فترات غير مكتملة"], ["Records require full reconstruction", "السجلات تحتاج إلى إعادة بناء كاملة"]])
        ]
    },
    {
        seedKey: "client-assessment-operational-complexity",
        titleEn: "Operational complexity",
        titleAr: "التعقيد التشغيلي",
        descriptionEn: "Assess inventory, production, projects, assets, entities, and reporting dimensions.",
        descriptionAr: "قيّم المخزون والإنتاج والمشاريع والأصول والكيانات وأبعاد التقارير.",
        displayOrder: 4,
        questions: [
            q(27, "Does the business maintain inventory?", "هل تحتفظ المنشأة بمخزون؟", [["No inventory", "لا يوجد مخزون"], ["Simple inventory", "مخزون بسيط"], ["Multiple warehouses", "مستودعات متعددة"], ["Batch, expiry-date, serial-number, or lot tracking", "تتبع الدُفعات أو تواريخ الانتهاء أو الأرقام التسلسلية أو التشغيلات"], ["Manufacturing inventory", "مخزون تصنيع"]]),
            q(28, "Number of active products or SKUs", "عدد المنتجات النشطة أو رموز الأصناف", [["None", "لا يوجد"], ["1–100", "1–100"], ["101–500", "101–500"], ["501–2,000", "501–2,000"], ["More than 2,000", "أكثر من 2,000"]]),
            q(29, "Is manufacturing or production accounting required?", "هل محاسبة التصنيع أو الإنتاج مطلوبة؟", [["No", "لا"], ["Simple assembly", "تجميع بسيط"], ["Full manufacturing with bills of materials", "تصنيع كامل مع قوائم المواد"], ["Multiple production stages", "مراحل إنتاج متعددة"]]),
            q(30, "Does the business require project or contract accounting?", "هل تحتاج المنشأة إلى محاسبة المشاريع أو العقود؟", [["No", "لا"], ["Basic project tracking", "تتبع أساسي للمشاريع"], ["Cost allocation by project", "توزيع التكاليف حسب المشروع"], ["Percentage-of-completion or long-term contracts", "نسبة الإنجاز أو العقود طويلة الأجل"]]),
            q(31, "Does the company own fixed assets?", "هل تمتلك الشركة أصولًا ثابتة؟", [["Fewer than 10 assets", "أقل من 10 أصول"], ["10–50", "10–50"], ["51–200", "51–200"], ["More than 200", "أكثر من 200"]]),
            q(32, "Are there intercompany transactions?", "هل توجد معاملات بين الشركات؟", [["No", "لا"], ["Limited", "محدودة"], ["Regular", "منتظمة"], ["Multiple entities requiring reconciliation or consolidation", "كيانات متعددة تتطلب المطابقة أو توحيد القوائم"]]),
            q(33, "Are consolidated financial statements required?", "هل القوائم المالية الموحدة مطلوبة؟", [["No", "لا"], ["Yes, domestic entities", "نعم، لكيانات محلية"], ["Yes, entities in different countries", "نعم، لكيانات في دول مختلفة"]]),
            q(34, "Does the company use cost centers, departments, or profit centers?", "هل تستخدم الشركة مراكز تكلفة أو إدارات أو مراكز ربح؟", [["No", "لا"], ["One dimension", "بُعد واحد"], ["Multiple dimensions", "أبعاد متعددة"]])
        ]
    },
    {
        seedKey: "client-assessment-systems-record-quality",
        titleEn: "Current systems and record quality",
        titleAr: "الأنظمة الحالية وجودة السجلات",
        descriptionEn: "Review the current accounting system, reconciliations, documentation, and cleanup needs.",
        descriptionAr: "راجع النظام المحاسبي الحالي والمطابقات والمستندات واحتياجات التنظيف.",
        displayOrder: 5,
        questions: [
            q(35, "How are accounting records currently maintained?", "كيف يتم حفظ السجلات المحاسبية حاليًا؟", [["No formal records", "لا توجد سجلات رسمية"], ["Paper or scanned documents", "مستندات ورقية أو ممسوحة ضوئيًا"], ["Excel", "إكسل"], ["Basic accounting software", "برنامج محاسبي أساسي"], ["ERP system", "نظام تخطيط موارد المؤسسة"], ["Outsourced accountant", "محاسب خارجي"]]),
            q(36, "Which software is currently used?", "ما البرنامج المستخدم حاليًا؟", [["Excel", "إكسل"], ["QuickBooks", "QuickBooks"], ["Odoo", "Odoo"], ["SAP", "SAP"], ["Oracle", "Oracle"], ["Zoho", "Zoho"], ["Other", "أخرى"]]),
            q(37, "Are bank accounts regularly reconciled?", "هل تتم مطابقة الحسابات البنكية بانتظام؟", [["Monthly", "شهري"], ["Occasionally", "أحيانًا"], ["Never", "أبدًا"], ["Not sure", "غير متأكد"]]),
            q(38, "Are customer and supplier balances reconciled?", "هل تتم مطابقة أرصدة العملاء والموردين؟", [["Monthly", "شهري"], ["Occasionally", "أحيانًا"], ["Never", "أبدًا"], ["Not sure", "غير متأكد"]]),
            q(39, "How complete are the supporting documents?", "ما مدى اكتمال المستندات المؤيدة؟", [["More than 95% complete", "مكتملة بنسبة تزيد عن 95%"], ["75%–95% complete", "مكتملة بنسبة 75%–95%"], ["50%–74% complete", "مكتملة بنسبة 50%–74%"], ["Less than 50% complete", "مكتملة بنسبة أقل من 50%"]]),
            q(40, "Are opening balances reliable and approved?", "هل الأرصدة الافتتاحية موثوقة ومعتمدة؟", [["Yes", "نعم"], ["Partially", "جزئيًا"], ["No", "لا"], ["No opening balances are available", "لا توجد أرصدة افتتاحية متاحة"]]),
            q(41, "Is historical cleanup or migration required?", "هل يلزم تنظيف البيانات التاريخية أو ترحيلها؟", [["No", "لا"], ["Up to three months", "حتى ثلاثة أشهر"], ["Four to twelve months", "من أربعة إلى اثني عشر شهرًا"], ["More than one year", "أكثر من سنة"]]),
            q(42, "Are documents available digitally?", "هل المستندات متاحة رقميًا؟", [["Fully digital and organized", "رقمية بالكامل ومنظمة"], ["Digital but unorganized", "رقمية ولكن غير منظمة"], ["Combination of paper and digital", "مزيج من الورقي والرقمي"], ["Mostly paper", "ورقية في الغالب"]])
        ]
    },
    {
        seedKey: "client-assessment-required-services",
        titleEn: "Required services",
        titleAr: "الخدمات المطلوبة",
        descriptionEn: "Select the required services, timing, reporting cadence, and preferred collaboration method.",
        descriptionAr: "حدد الخدمات المطلوبة والتوقيت ودورية التقارير وطريقة التعاون المفضلة.",
        displayOrder: 6,
        questions: [
            q(43, "Which services are required?", "ما الخدمات المطلوبة؟", [["Bookkeeping", "مسك الدفاتر"], ["Payroll", "الرواتب"], ["VAT/sales-tax calculation and filing", "احتساب وتقديم إقرار ضريبة القيمة المضافة/المبيعات"], ["Income-tax calculation and filing", "احتساب وتقديم إقرار ضريبة الدخل"], ["Zakat and withholding tax", "الزكاة وضريبة الاستقطاع"], ["Inventory accounting", "محاسبة المخزون"], ["Fixed-asset accounting", "محاسبة الأصول الثابتة"], ["Monthly management reports", "تقارير الإدارة الشهرية"], ["Budgeting and forecasting", "إعداد الموازنات والتنبؤات"], ["Cash-flow management", "إدارة التدفقات النقدية"], ["Virtual CFO services", "خدمات المدير المالي الافتراضي"], ["Audit support", "دعم التدقيق"], ["Historical cleanup", "تنظيف السجلات التاريخية"], ["ERP implementation or migration", "تطبيق نظام تخطيط موارد المؤسسة أو الترحيل إليه"]], "MULTIPLE_CHOICE"),
            q(44, "Required reporting frequency", "دورية التقارير المطلوبة", [["Annual", "سنوي"], ["Quarterly", "ربع سنوي"], ["Monthly", "شهري"], ["Weekly", "أسبوعي"], ["Real-time dashboard", "لوحة معلومات فورية"]]),
            q(45, "Required service start date", "تاريخ بدء الخدمة المطلوب", [["Immediately", "فورًا"], ["Within one month", "خلال شهر"], ["Within three months", "خلال ثلاثة أشهر"], ["Later", "لاحقًا"]]),
            q(46, "Is an external audit required?", "هل التدقيق الخارجي مطلوب؟", [["No", "لا"], ["Yes", "نعم"], ["Not sure", "غير متأكد"]]),
            q(47, "Who will approve transactions and provide documents?", "من سيعتمد المعاملات ويقدم المستندات؟", [["Owner", "المالك"], ["Internal accountant", "المحاسب الداخلي"], ["Finance manager", "المدير المالي"], ["Several departments", "عدة إدارات"], ["No responsible person assigned", "لم يتم تعيين شخص مسؤول"]]),
            q(48, "Preferred document submission method", "الطريقة المفضلة لتقديم المستندات", [["Client portal", "بوابة العميل"], ["Mobile upload", "الرفع عبر الهاتف"], ["Email", "البريد الإلكتروني"], ["ERP integration", "التكامل مع نظام تخطيط موارد المؤسسة"], ["Cloud-storage integration", "التكامل مع التخزين السحابي"]])
        ]
    }
];

module.exports = { assessmentSeedSections };

// Generated from the approved Pricing Services KSA Iraq workbook.
// Runtime code never reads the workbook; PostgreSQL becomes the source of truth after seeding.

const pricingSeedMarkets = [
    {
        "seedKey": "pricing-market-sa",
        "countryCode": "SA",
        "countryNameEn": "Saudi Arabia",
        "countryNameAr": "المملكة العربية السعودية",
        "currencyCode": "SAR",
        "isDefault": true,
        "displayOrder": 0,
        "isActive": true,
        "groups": [
            {
                "seedKey": "pricing-sa-accounting",
                "code": "ACCOUNTING",
                "titleEn": null,
                "titleAr": null,
                "descriptionEn": null,
                "descriptionAr": null,
                "monthlyLabelEn": "Monthly price",
                "monthlyLabelAr": null,
                "annualLabelEn": null,
                "annualLabelAr": null,
                "pricingNoteEn": null,
                "pricingNoteAr": null,
                "annualDiscountPercent": null,
                "displayOrder": 0,
                "isActive": true,
                "packages": [
                    {
                        "seedKey": "pricing-sa-accounting-1",
                        "nameEn": "Starter",
                        "nameAr": "المبتدئة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "750.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "100",
                        "transactionLimitAr": "100",
                        "employeeLimitEn": "2",
                        "employeeLimitAr": "2",
                        "summaryEn": "Bookkeeping, one bank account, bank reconciliation, monthly P&L and balance sheet",
                        "summaryAr": "مسك الدفاتر، حساب بنكي واحد، مطابقة بنكية، قائمة دخل وميزانية عمومية شهرية",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 0,
                        "isActive": true,
                        "features": []
                    },
                    {
                        "seedKey": "pricing-sa-accounting-2",
                        "nameEn": "Basic",
                        "nameAr": "الأساسية",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "1250.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "250",
                        "transactionLimitAr": "250",
                        "employeeLimitEn": "5",
                        "employeeLimitAr": "5",
                        "summaryEn": "Starter services, two banks, customer/supplier reconciliation, quarterly VAT preparation",
                        "summaryAr": "خدمات الباقة المبتدئة، حسابان بنكيان، مطابقة العملاء والموردين، وإعداد ضريبة القيمة المضافة ربع سنوي",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 1,
                        "isActive": true,
                        "features": []
                    },
                    {
                        "seedKey": "pricing-sa-accounting-3",
                        "nameEn": "Growth",
                        "nameAr": "النمو",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "2250.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "500",
                        "transactionLimitAr": "500",
                        "employeeLimitEn": "15",
                        "employeeLimitAr": "15",
                        "summaryEn": "Full monthly closing, three banks, VAT return, payroll processing, receivables/payables ageing",
                        "summaryAr": "إقفال شهري كامل، ثلاثة حسابات بنكية، إقرار ضريبة القيمة المضافة، معالجة الرواتب، وأعمار الذمم المدينة والدائنة",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 2,
                        "isActive": true,
                        "features": []
                    },
                    {
                        "seedKey": "pricing-sa-accounting-4",
                        "nameEn": "Professional",
                        "nameAr": "الاحترافية",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "3750.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "1000",
                        "transactionLimitAr": "1000",
                        "employeeLimitEn": "30",
                        "employeeLimitAr": "30",
                        "summaryEn": "Five banks, cost centres, inventory and fixed assets, payroll/WPS support, monthly management package",
                        "summaryAr": "خمسة حسابات بنكية، مراكز تكلفة، مخزون وأصول ثابتة، دعم الرواتب وحماية الأجور، وحزمة تقارير إدارية شهرية",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 3,
                        "isActive": true,
                        "features": []
                    },
                    {
                        "seedKey": "pricing-sa-accounting-5",
                        "nameEn": "Business",
                        "nameAr": "الأعمال",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "6000.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "2000",
                        "transactionLimitAr": "2000",
                        "employeeLimitEn": "50",
                        "employeeLimitAr": "50",
                        "summaryEn": "Multi-branch accounting, budgeting, cash-flow forecast, monthly VCFO meeting and audit support",
                        "summaryAr": "محاسبة متعددة الفروع، إعداد الموازنات، توقع التدفقات النقدية، اجتماع شهري مع المدير المالي الافتراضي، ودعم التدقيق",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 4,
                        "isActive": true,
                        "features": []
                    },
                    {
                        "seedKey": "pricing-sa-accounting-6",
                        "nameEn": "Enterprise",
                        "nameAr": "المؤسسات",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "8500.00",
                        "monthlyPriceFrom": true,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "Custom",
                        "transactionLimitAr": "مخصص",
                        "employeeLimitEn": "Custom",
                        "employeeLimitAr": "مخصص",
                        "summaryEn": "Multi-entity accounting, consolidation, transfer pricing support, advanced reporting and dedicated team",
                        "summaryAr": "محاسبة متعددة الكيانات، توحيد القوائم، دعم تسعير المعاملات، تقارير متقدمة، وفريق مخصص",
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 5,
                        "isActive": true,
                        "features": []
                    }
                ]
            },
            {
                "seedKey": "pricing-sa-tax",
                "code": "TAX",
                "titleEn": "Saudi Arabia tax packages",
                "titleAr": "باقات الضرائب في المملكة العربية السعودية",
                "descriptionEn": null,
                "descriptionAr": null,
                "monthlyLabelEn": "monthly subscription",
                "monthlyLabelAr": "الاشتراك الشهري",
                "annualLabelEn": "annual subscription",
                "annualLabelAr": "الاشتراك السنوي",
                "pricingNoteEn": "Discount On Annual Subsciption",
                "pricingNoteAr": "خصم الاشتراك السنوي",
                "annualDiscountPercent": "9.00",
                "displayOrder": 1,
                "isActive": true,
                "packages": [
                    {
                        "seedKey": "pricing-sa-tax-1",
                        "nameEn": "Small Tax Package",
                        "nameAr": "الباقة الضريبية الصغيرة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "500.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": "5400.00",
                        "annualPriceFrom": false,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 0,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to 100 monthly transactions",
                                "textAr": "حتى 100 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "One legal entity",
                                "textAr": "كيان قانوني واحد",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "One branch",
                                "textAr": "فرع واحد",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Quarterly VAT filing",
                                "textAr": "تقديم إقرار ضريبة القيمة المضافة ربع سنوي",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "No international or related-party transactions",
                                "textAr": "لا توجد معاملات دولية أو مع أطراف ذات علاقة",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-suitable_for-6",
                                "type": "SUITABLE_FOR",
                                "textEn": "Organized accounting records",
                                "textAr": "سجلات محاسبية منظمة",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-1",
                                "type": "INCLUDED",
                                "textEn": "VAT calculation and quarterly return",
                                "textAr": "احتساب ضريبة القيمة المضافة وإعداد الإقرار الربع سنوي",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-2",
                                "type": "INCLUDED",
                                "textEn": "Review of sales and purchase invoices",
                                "textAr": "مراجعة فواتير المبيعات والمشتريات",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-3",
                                "type": "INCLUDED",
                                "textEn": "Input and output VAT reconciliation",
                                "textAr": "مطابقة ضريبة المدخلات والمخرجات",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-4",
                                "type": "INCLUDED",
                                "textEn": "Basic ZATCA compliance review",
                                "textAr": "مراجعة أساسية للامتثال لمتطلبات الهيئة",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-5",
                                "type": "INCLUDED",
                                "textEn": "Annual tax calendar",
                                "textAr": "تقويم ضريبي سنوي",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-6",
                                "type": "INCLUDED",
                                "textEn": "Filing reminders",
                                "textAr": "تذكيرات بمواعيد التقديم",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-7",
                                "type": "INCLUDED",
                                "textEn": "One annual Zakat or income-tax calculation",
                                "textAr": "احتساب سنوي واحد للزكاة أو ضريبة الدخل",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-1-included-8",
                                "type": "INCLUDED",
                                "textEn": "Basic support for ZATCA inquiries",
                                "textAr": "دعم أساسي لاستفسارات الهيئة",
                                "displayOrder": 7,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-sa-tax-2",
                        "nameEn": "Medium Tax Package",
                        "nameAr": "الباقة الضريبية المتوسطة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "1250.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": "13500.00",
                        "annualPriceFrom": false,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 1,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "101–500 monthly transactions",
                                "textAr": "101–500 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to three branches",
                                "textAr": "حتى ثلاثة فروع",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "Monthly or quarterly VAT filing",
                                "textAr": "تقديم إقرار ضريبة القيمة المضافة شهريًا أو ربع سنوي",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Withholding-tax transactions",
                                "textAr": "معاملات ضريبة الاستقطاع",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to 30 employees",
                                "textAr": "حتى 30 موظفًا",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-suitable_for-6",
                                "type": "SUITABLE_FOR",
                                "textEn": "Limited foreign transactions",
                                "textAr": "معاملات أجنبية محدودة",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-1",
                                "type": "INCLUDED",
                                "textEn": "Everything in the Small package",
                                "textAr": "جميع خدمات الباقة الصغيرة",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-2",
                                "type": "INCLUDED",
                                "textEn": "Monthly or quarterly VAT return",
                                "textAr": "إقرار ضريبة القيمة المضافة شهريًا أو ربع سنوي",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-3",
                                "type": "INCLUDED",
                                "textEn": "Monthly withholding-tax calculation and return",
                                "textAr": "احتساب وإقرار ضريبة الاستقطاع شهريًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-4",
                                "type": "INCLUDED",
                                "textEn": "Annual withholding-tax reconciliation",
                                "textAr": "مطابقة ضريبة الاستقطاع سنويًا",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-5",
                                "type": "INCLUDED",
                                "textEn": "Zakat or corporate income-tax calculation",
                                "textAr": "احتساب الزكاة أو ضريبة دخل الشركات",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-6",
                                "type": "INCLUDED",
                                "textEn": "Payroll tax and compliance review",
                                "textAr": "مراجعة ضرائب الرواتب والامتثال",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-7",
                                "type": "INCLUDED",
                                "textEn": "ZATCA account reconciliation",
                                "textAr": "مطابقة حساب الهيئة",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-8",
                                "type": "INCLUDED",
                                "textEn": "E-invoicing compliance review",
                                "textAr": "مراجعة الامتثال للفوترة الإلكترونية",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-9",
                                "type": "INCLUDED",
                                "textEn": "Quarterly tax-risk report",
                                "textAr": "تقرير مخاطر ضريبية ربع سنوي",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-2-included-10",
                                "type": "INCLUDED",
                                "textEn": "Support for routine ZATCA notices",
                                "textAr": "دعم الإشعارات الاعتيادية من الهيئة",
                                "displayOrder": 9,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-sa-tax-3",
                        "nameEn": "Large Tax Package",
                        "nameAr": "الباقة الضريبية الكبيرة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "SAR",
                        "monthlyPrice": "2500.00",
                        "monthlyPriceFrom": true,
                        "annualPrice": "27000.00",
                        "annualPriceFrom": true,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 2,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "More than 500 monthly transactions",
                                "textAr": "أكثر من 500 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "Multiple branches or entities",
                                "textAr": "فروع أو كيانات متعددة",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "Monthly VAT filing",
                                "textAr": "تقديم إقرار ضريبة القيمة المضافة شهريًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Regular foreign and related-party transactions",
                                "textAr": "معاملات منتظمة مع جهات أجنبية وأطراف ذات علاقة",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "Multiple tax obligations",
                                "textAr": "التزامات ضريبية متعددة",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-suitable_for-6",
                                "type": "SUITABLE_FOR",
                                "textEn": "Complex inventory, contracts, or revenue streams",
                                "textAr": "مخزون أو عقود أو مصادر إيرادات معقدة",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-1",
                                "type": "INCLUDED",
                                "textEn": "Everything in the Medium package",
                                "textAr": "جميع خدمات الباقة المتوسطة",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-2",
                                "type": "INCLUDED",
                                "textEn": "Multiple tax registrations",
                                "textAr": "تسجيلات ضريبية متعددة",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-3",
                                "type": "INCLUDED",
                                "textEn": "VAT reconciliation by branch or entity",
                                "textAr": "مطابقة ضريبة القيمة المضافة حسب الفرع أو الكيان",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-4",
                                "type": "INCLUDED",
                                "textEn": "Complex withholding-tax review",
                                "textAr": "مراجعة معقدة لضريبة الاستقطاع",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-5",
                                "type": "INCLUDED",
                                "textEn": "Zakat and corporate income-tax computation",
                                "textAr": "احتساب الزكاة وضريبة دخل الشركات",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-6",
                                "type": "INCLUDED",
                                "textEn": "Transfer-pricing compliance review",
                                "textAr": "مراجعة الامتثال لتسعير المعاملات",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-7",
                                "type": "INCLUDED",
                                "textEn": "Related-party transaction schedules",
                                "textAr": "كشوف معاملات الأطراف ذات العلاقة",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-8",
                                "type": "INCLUDED",
                                "textEn": "Tax-provision calculations",
                                "textAr": "احتساب المخصصات الضريبية",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-9",
                                "type": "INCLUDED",
                                "textEn": "Deferred-tax schedules when required",
                                "textAr": "كشوف الضريبة المؤجلة عند الحاجة",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-10",
                                "type": "INCLUDED",
                                "textEn": "Monthly tax-risk dashboard",
                                "textAr": "لوحة مخاطر ضريبية شهرية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-11",
                                "type": "INCLUDED",
                                "textEn": "Audit and assessment support",
                                "textAr": "دعم التدقيق والتقدير الضريبي",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-sa-tax-3-included-12",
                                "type": "INCLUDED",
                                "textEn": "Dedicated tax specialist",
                                "textAr": "مختص ضرائب مخصص",
                                "displayOrder": 11,
                                "isActive": true
                            }
                        ]
                    }
                ]
            }
        ],
        "contentSections": [
            {
                "seedKey": "pricing-sa-coverage",
                "type": "COVERAGE",
                "titleEn": "Saudi service coverage",
                "titleAr": "نطاق الخدمات في السعودية",
                "bodyEn": "The Saudi packages consider:",
                "bodyAr": "تشمل الباقات السعودية:",
                "displayOrder": 0,
                "isActive": true,
                "items": [
                    {
                        "seedKey": "pricing-sa-coverage-item-1",
                        "textEn": "ZATCA-compliant bookkeeping",
                        "textAr": "مسك دفاتر متوافق مع متطلبات هيئة الزكاة والضريبة والجمارك",
                        "displayOrder": 0,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-2",
                        "textEn": "VAT return preparation and filing support",
                        "textAr": "إعداد إقرار ضريبة القيمة المضافة ودعم تقديمه",
                        "displayOrder": 1,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-3",
                        "textEn": "Zakat or corporate income-tax file preparation",
                        "textAr": "إعداد ملف الزكاة أو ضريبة دخل الشركات",
                        "displayOrder": 2,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-4",
                        "textEn": "Monthly and annual withholding-tax returns",
                        "textAr": "إقرارات ضريبة الاستقطاع الشهرية والسنوية",
                        "displayOrder": 3,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-5",
                        "textEn": "Electronic-invoicing reconciliation",
                        "textAr": "مطابقة الفوترة الإلكترونية",
                        "displayOrder": 4,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-6",
                        "textEn": "Payroll and WPS processing",
                        "textAr": "معالجة الرواتب ونظام حماية الأجور",
                        "displayOrder": 5,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-7",
                        "textEn": "Accounts payable and receivable",
                        "textAr": "الحسابات الدائنة والمدينة",
                        "displayOrder": 6,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-8",
                        "textEn": "Bank and payment-gateway reconciliations",
                        "textAr": "مطابقة البنوك وبوابات الدفع",
                        "displayOrder": 7,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-9",
                        "textEn": "Fixed-asset register and depreciation",
                        "textAr": "سجل الأصول الثابتة والاستهلاك",
                        "displayOrder": 8,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-10",
                        "textEn": "Audit-ready schedules",
                        "textAr": "كشوفات جاهزة للتدقيق",
                        "displayOrder": 9,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-sa-coverage-item-11",
                        "textEn": "Management reporting and VCFO services",
                        "textAr": "التقارير الإدارية وخدمات المدير المالي الافتراضي",
                        "displayOrder": 10,
                        "isActive": true
                    }
                ]
            },
            {
                "seedKey": "pricing-sa-note",
                "type": "NOTE",
                "titleEn": null,
                "titleAr": null,
                "bodyEn": "Transfer-pricing documentation, formal objections, appeals, and litigation should always be quoted separately.",
                "bodyAr": "يتم تسعير مستندات تسعير المعاملات والاعتراضات الرسمية والاستئنافات والتقاضي بشكل منفصل دائمًا.",
                "displayOrder": 1,
                "isActive": true,
                "items": []
            }
        ]
    },
    {
        "seedKey": "pricing-market-iq",
        "countryCode": "IQ",
        "countryNameEn": "Iraq",
        "countryNameAr": "العراق",
        "currencyCode": "USD",
        "isDefault": false,
        "displayOrder": 1,
        "isActive": true,
        "groups": [
            {
                "seedKey": "pricing-iq-accounting",
                "code": "ACCOUNTING",
                "titleEn": "Online Accounting and Services",
                "titleAr": "المحاسبة والخدمات عبر الإنترنت",
                "descriptionEn": null,
                "descriptionAr": null,
                "monthlyLabelEn": "Monthly price",
                "monthlyLabelAr": null,
                "annualLabelEn": null,
                "annualLabelAr": null,
                "pricingNoteEn": null,
                "pricingNoteAr": null,
                "annualDiscountPercent": null,
                "displayOrder": 0,
                "isActive": true,
                "packages": [
                    {
                        "seedKey": "pricing-iq-accounting-1",
                        "nameEn": "Starter",
                        "nameAr": "المبتدئة",
                        "descriptionEn": "Designed for freelancers, startups, and microbusinesses.",
                        "descriptionAr": "مصممة للمستقلين والشركات الناشئة والمنشآت متناهية الصغر.",
                        "currencyCode": "USD",
                        "monthlyPrice": "200.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "100",
                        "transactionLimitAr": "100",
                        "employeeLimitEn": "2",
                        "employeeLimitAr": "2",
                        "summaryEn": "Bookkeeping, one bank/cash account, monthly P&L and balance sheet",
                        "summaryAr": "مسك الدفاتر، حساب بنكي/نقدي واحد، قائمة دخل وميزانية عمومية شهرية",
                        "featuresIntroEn": "Included services:",
                        "featuresIntroAr": "الخدمات المشمولة:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 0,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-1-included-1",
                                "type": "INCLUDED",
                                "textEn": "Recording sales, purchases, receipts, payments, and expenses",
                                "textAr": "تسجيل المبيعات والمشتريات والمقبوضات والمدفوعات والمصروفات",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-2",
                                "type": "INCLUDED",
                                "textEn": "Processing up to 100 monthly transactions",
                                "textAr": "معالجة حتى 100 معاملة شهريًا",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-3",
                                "type": "INCLUDED",
                                "textEn": "One bank or cash account",
                                "textAr": "حساب بنكي أو نقدي واحد",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-4",
                                "type": "INCLUDED",
                                "textEn": "Monthly bank or cash reconciliation",
                                "textAr": "مطابقة بنكية أو نقدية شهرية",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-5",
                                "type": "INCLUDED",
                                "textEn": "Basic chart of accounts",
                                "textAr": "دليل حسابات أساسي",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-6",
                                "type": "INCLUDED",
                                "textEn": "Monthly trial balance",
                                "textAr": "ميزان مراجعة شهري",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-7",
                                "type": "INCLUDED",
                                "textEn": "Monthly profit-and-loss statement",
                                "textAr": "قائمة دخل شهرية",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-8",
                                "type": "INCLUDED",
                                "textEn": "Monthly balance sheet",
                                "textAr": "ميزانية عمومية شهرية",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-9",
                                "type": "INCLUDED",
                                "textEn": "Basic accounts receivable and payable balances",
                                "textAr": "أرصدة أساسية للذمم المدينة والدائنة",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-10",
                                "type": "INCLUDED",
                                "textEn": "Digital document storage",
                                "textAr": "حفظ المستندات رقميًا",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-11",
                                "type": "INCLUDED",
                                "textEn": "Client portal and document upload",
                                "textAr": "بوابة العميل ورفع المستندات",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-12",
                                "type": "INCLUDED",
                                "textEn": "Monthly accounting review",
                                "textAr": "مراجعة محاسبية شهرية",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-included-13",
                                "type": "INCLUDED",
                                "textEn": "Basic annual income-tax file preparation",
                                "textAr": "إعداد أساسي لملف ضريبة الدخل السنوي",
                                "displayOrder": 12,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-not_included-1",
                                "type": "NOT_INCLUDED",
                                "textEn": "Payroll processing",
                                "textAr": "معالجة الرواتب",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-not_included-2",
                                "type": "NOT_INCLUDED",
                                "textEn": "Inventory accounting",
                                "textAr": "محاسبة المخزون",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-not_included-3",
                                "type": "NOT_INCLUDED",
                                "textEn": "Cash-flow statement",
                                "textAr": "قائمة التدفقات النقدية",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-not_included-4",
                                "type": "NOT_INCLUDED",
                                "textEn": "Tax-return filing",
                                "textAr": "تقديم الإقرار الضريبي",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-1-not_included-5",
                                "type": "NOT_INCLUDED",
                                "textEn": "Historical cleanup",
                                "textAr": "تنظيف السجلات التاريخية",
                                "displayOrder": 4,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-accounting-2",
                        "nameEn": "Basic",
                        "nameAr": "الأساسية",
                        "descriptionEn": "Designed for small businesses with employees and regular operations.",
                        "descriptionAr": "مصممة للمنشآت الصغيرة التي لديها موظفون وعمليات منتظمة.",
                        "currencyCode": "USD",
                        "monthlyPrice": "350.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "250",
                        "transactionLimitAr": "250",
                        "employeeLimitEn": "5",
                        "employeeLimitAr": "5",
                        "summaryEn": "Two banks, bank reconciliation, receivables/payables and basic tax file",
                        "summaryAr": "حسابان بنكيان، مطابقة بنكية، ذمم مدينة ودائنة، وملف ضريبي أساسي",
                        "featuresIntroEn": "Includes everything in Starter, plus:",
                        "featuresIntroAr": "تشمل جميع خدمات الباقة المبتدئة، إضافة إلى:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 1,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-2-included-1",
                                "type": "INCLUDED",
                                "textEn": "Processing up to 250 monthly transactions",
                                "textAr": "معالجة حتى 250 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-2",
                                "type": "INCLUDED",
                                "textEn": "Up to two bank or cash accounts",
                                "textAr": "حتى حسابين بنكيين أو نقديين",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-3",
                                "type": "INCLUDED",
                                "textEn": "Customer balance reconciliation",
                                "textAr": "مطابقة أرصدة العملاء",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-4",
                                "type": "INCLUDED",
                                "textEn": "Supplier balance reconciliation",
                                "textAr": "مطابقة أرصدة الموردين",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-5",
                                "type": "INCLUDED",
                                "textEn": "Accounts receivable ageing",
                                "textAr": "أعمار الذمم المدينة",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-6",
                                "type": "INCLUDED",
                                "textEn": "Accounts payable ageing",
                                "textAr": "أعمار الذمم الدائنة",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-7",
                                "type": "INCLUDED",
                                "textEn": "Payroll calculation for up to five employees",
                                "textAr": "احتساب رواتب حتى خمسة موظفين",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-8",
                                "type": "INCLUDED",
                                "textEn": "Basic payroll-tax schedules",
                                "textAr": "كشوف أساسية لضريبة الرواتب",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-9",
                                "type": "INCLUDED",
                                "textEn": "Basic social-security calculation schedules",
                                "textAr": "كشوف أساسية لاحتساب الضمان الاجتماعي",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-10",
                                "type": "INCLUDED",
                                "textEn": "Monthly cash-flow summary",
                                "textAr": "ملخص شهري للتدفقات النقدية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-11",
                                "type": "INCLUDED",
                                "textEn": "Quarterly accounting review",
                                "textAr": "مراجعة محاسبية ربع سنوية",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-12",
                                "type": "INCLUDED",
                                "textEn": "Annual income-tax calculation and return preparation",
                                "textAr": "احتساب ضريبة الدخل السنوية وإعداد الإقرار",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-2-included-13",
                                "type": "INCLUDED",
                                "textEn": "Support for routine tax-document requests",
                                "textAr": "دعم طلبات المستندات الضريبية الاعتيادية",
                                "displayOrder": 12,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-accounting-3",
                        "nameEn": "Growth",
                        "nameAr": "النمو",
                        "descriptionEn": "Designed for growing SMEs requiring monthly closing and stronger controls.",
                        "descriptionAr": "مصممة للمنشآت الصغيرة والمتوسطة النامية التي تحتاج إلى إقفال شهري ورقابة أقوى.",
                        "currencyCode": "USD",
                        "monthlyPrice": "650.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "500",
                        "transactionLimitAr": "500",
                        "employeeLimitEn": "15",
                        "employeeLimitAr": "15",
                        "summaryEn": "Monthly closing, payroll, tax schedules, cash reconciliation and management reports",
                        "summaryAr": "إقفال شهري، رواتب، كشوف ضريبية، مطابقة النقد، وتقارير إدارية",
                        "featuresIntroEn": "Includes everything in Basic, plus:",
                        "featuresIntroAr": "تشمل جميع خدمات الباقة الأساسية، إضافة إلى:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 2,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-3-included-1",
                                "type": "INCLUDED",
                                "textEn": "Processing up to 500 monthly transactions",
                                "textAr": "معالجة حتى 500 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-2",
                                "type": "INCLUDED",
                                "textEn": "Up to three bank accounts",
                                "textAr": "حتى ثلاثة حسابات بنكية",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-3",
                                "type": "INCLUDED",
                                "textEn": "Payroll processing for up to 15 employees",
                                "textAr": "معالجة رواتب حتى 15 موظفًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-4",
                                "type": "INCLUDED",
                                "textEn": "Monthly payroll-tax and social-security schedules",
                                "textAr": "كشوف شهرية لضريبة الرواتب والضمان الاجتماعي",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-5",
                                "type": "INCLUDED",
                                "textEn": "Monthly closing process",
                                "textAr": "عملية الإقفال الشهري",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-6",
                                "type": "INCLUDED",
                                "textEn": "Accruals and prepaid-expense entries",
                                "textAr": "قيود الاستحقاقات والمصروفات المدفوعة مقدمًا",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-7",
                                "type": "INCLUDED",
                                "textEn": "Fixed-asset register and depreciation",
                                "textAr": "سجل الأصول الثابتة والاستهلاك",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-8",
                                "type": "INCLUDED",
                                "textEn": "Inventory summary reconciliation",
                                "textAr": "مطابقة ملخص المخزون",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-9",
                                "type": "INCLUDED",
                                "textEn": "Cost-centre accounting",
                                "textAr": "محاسبة مراكز التكلفة",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-10",
                                "type": "INCLUDED",
                                "textEn": "Monthly cash-flow statement",
                                "textAr": "قائمة تدفقات نقدية شهرية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-11",
                                "type": "INCLUDED",
                                "textEn": "Budget-versus-actual report",
                                "textAr": "تقرير الموازنة مقابل الفعلي",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-12",
                                "type": "INCLUDED",
                                "textEn": "Monthly management report",
                                "textAr": "تقرير إداري شهري",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-13",
                                "type": "INCLUDED",
                                "textEn": "Quarterly meeting with the accountant",
                                "textAr": "اجتماع ربع سنوي مع المحاسب",
                                "displayOrder": 12,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-14",
                                "type": "INCLUDED",
                                "textEn": "Tax reconciliation with accounting records",
                                "textAr": "مطابقة الضريبة مع السجلات المحاسبية",
                                "displayOrder": 13,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-3-included-15",
                                "type": "INCLUDED",
                                "textEn": "Routine tax-compliance support",
                                "textAr": "دعم الامتثال الضريبي الاعتيادي",
                                "displayOrder": 14,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-accounting-4",
                        "nameEn": "Professional",
                        "nameAr": "الاحترافية",
                        "descriptionEn": "Designed for established companies with inventory, projects, or multiple locations.",
                        "descriptionAr": "مصممة للشركات القائمة التي لديها مخزون أو مشاريع أو مواقع متعددة.",
                        "currencyCode": "USD",
                        "monthlyPrice": "1100.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "1000",
                        "transactionLimitAr": "1000",
                        "employeeLimitEn": "30",
                        "employeeLimitAr": "30",
                        "summaryEn": "Inventory, fixed assets, cost centres, multi-currency accounting and IFRS-ready reporting",
                        "summaryAr": "مخزون، أصول ثابتة، مراكز تكلفة، محاسبة متعددة العملات، وتقارير جاهزة وفق المعايير الدولية",
                        "featuresIntroEn": "Includes everything in Growth, plus:",
                        "featuresIntroAr": "تشمل جميع خدمات باقة النمو، إضافة إلى:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 3,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-4-included-1",
                                "type": "INCLUDED",
                                "textEn": "Processing up to 1,000 monthly transactions",
                                "textAr": "معالجة حتى 1,000 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-2",
                                "type": "INCLUDED",
                                "textEn": "Up to five bank accounts",
                                "textAr": "حتى خمسة حسابات بنكية",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-3",
                                "type": "INCLUDED",
                                "textEn": "Payroll processing for up to 30 employees",
                                "textAr": "معالجة رواتب حتى 30 موظفًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-4",
                                "type": "INCLUDED",
                                "textEn": "Multi-currency accounting",
                                "textAr": "محاسبة متعددة العملات",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-5",
                                "type": "INCLUDED",
                                "textEn": "Detailed inventory accounting",
                                "textAr": "محاسبة مخزون تفصيلية",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-6",
                                "type": "INCLUDED",
                                "textEn": "Warehouse and stock reconciliation",
                                "textAr": "مطابقة المستودعات والمخزون",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-7",
                                "type": "INCLUDED",
                                "textEn": "Project or contract accounting",
                                "textAr": "محاسبة المشاريع أو العقود",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-8",
                                "type": "INCLUDED",
                                "textEn": "Department and profit-centre reporting",
                                "textAr": "تقارير الإدارات ومراكز الربح",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-9",
                                "type": "INCLUDED",
                                "textEn": "Detailed fixed-asset schedules",
                                "textAr": "كشوف تفصيلية للأصول الثابتة",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-10",
                                "type": "INCLUDED",
                                "textEn": "Monthly IFRS-ready closing",
                                "textAr": "إقفال شهري جاهز وفق المعايير الدولية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-11",
                                "type": "INCLUDED",
                                "textEn": "Income statement, balance sheet, and cash-flow statement",
                                "textAr": "قائمة الدخل والميزانية العمومية وقائمة التدفقات النقدية",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-12",
                                "type": "INCLUDED",
                                "textEn": "Monthly performance dashboard",
                                "textAr": "لوحة أداء شهرية",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-13",
                                "type": "INCLUDED",
                                "textEn": "Financial-ratio analysis",
                                "textAr": "تحليل النسب المالية",
                                "displayOrder": 12,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-14",
                                "type": "INCLUDED",
                                "textEn": "Quarterly cash-flow forecast",
                                "textAr": "توقع ربع سنوي للتدفقات النقدية",
                                "displayOrder": 13,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-15",
                                "type": "INCLUDED",
                                "textEn": "Tax-risk review",
                                "textAr": "مراجعة المخاطر الضريبية",
                                "displayOrder": 14,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-16",
                                "type": "INCLUDED",
                                "textEn": "Audit schedules and external-auditor coordination",
                                "textAr": "كشوف التدقيق والتنسيق مع المدقق الخارجي",
                                "displayOrder": 15,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-4-included-17",
                                "type": "INCLUDED",
                                "textEn": "Monthly finance-review meeting",
                                "textAr": "اجتماع شهري للمراجعة المالية",
                                "displayOrder": 16,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-accounting-5",
                        "nameEn": "Business",
                        "nameAr": "الأعمال",
                        "descriptionEn": "Designed for large SMEs, multi-branch businesses, and groups.",
                        "descriptionAr": "مصممة للمنشآت المتوسطة والكبيرة والأعمال متعددة الفروع والمجموعات.",
                        "currencyCode": "USD",
                        "monthlyPrice": "1900.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "2000",
                        "transactionLimitAr": "2000",
                        "employeeLimitEn": "50",
                        "employeeLimitAr": "50",
                        "summaryEn": "Multi-branch accounting, cash controls, budgeting, forecasting and VCFO review",
                        "summaryAr": "محاسبة متعددة الفروع، رقابة نقدية، موازنات، تنبؤات، ومراجعة المدير المالي الافتراضي",
                        "featuresIntroEn": "Includes everything in Professional, plus:",
                        "featuresIntroAr": "تشمل جميع خدمات الباقة الاحترافية، إضافة إلى:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 4,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-5-included-1",
                                "type": "INCLUDED",
                                "textEn": "Processing up to 2,000 monthly transactions",
                                "textAr": "معالجة حتى 2,000 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-2",
                                "type": "INCLUDED",
                                "textEn": "Payroll processing for up to 50 employees",
                                "textAr": "معالجة رواتب حتى 50 موظفًا",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-3",
                                "type": "INCLUDED",
                                "textEn": "Multi-branch accounting",
                                "textAr": "محاسبة متعددة الفروع",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-4",
                                "type": "INCLUDED",
                                "textEn": "Limited multi-entity accounting",
                                "textAr": "محاسبة محدودة لعدة كيانات",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-5",
                                "type": "INCLUDED",
                                "textEn": "Intercompany transaction reconciliation",
                                "textAr": "مطابقة المعاملات بين الشركات",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-6",
                                "type": "INCLUDED",
                                "textEn": "Branch and entity profitability reports",
                                "textAr": "تقارير ربحية الفروع والكيانات",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-7",
                                "type": "INCLUDED",
                                "textEn": "Consolidated management reporting",
                                "textAr": "تقارير إدارية موحدة",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-8",
                                "type": "INCLUDED",
                                "textEn": "Advanced inventory and cost accounting",
                                "textAr": "محاسبة متقدمة للمخزون والتكاليف",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-9",
                                "type": "INCLUDED",
                                "textEn": "Annual budget preparation",
                                "textAr": "إعداد الموازنة السنوية",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-10",
                                "type": "INCLUDED",
                                "textEn": "Rolling cash-flow forecast",
                                "textAr": "توقع متجدد للتدفقات النقدية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-11",
                                "type": "INCLUDED",
                                "textEn": "Working-capital analysis",
                                "textAr": "تحليل رأس المال العامل",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-12",
                                "type": "INCLUDED",
                                "textEn": "Customer credit-control reporting",
                                "textAr": "تقارير الرقابة الائتمانية للعملاء",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-13",
                                "type": "INCLUDED",
                                "textEn": "Supplier-payment planning",
                                "textAr": "تخطيط مدفوعات الموردين",
                                "displayOrder": 12,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-14",
                                "type": "INCLUDED",
                                "textEn": "Tax-provision schedules",
                                "textAr": "كشوف المخصصات الضريبية",
                                "displayOrder": 13,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-15",
                                "type": "INCLUDED",
                                "textEn": "Audit-support package",
                                "textAr": "حزمة دعم التدقيق",
                                "displayOrder": 14,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-16",
                                "type": "INCLUDED",
                                "textEn": "Monthly virtual-CFO meeting",
                                "textAr": "اجتماع شهري مع المدير المالي الافتراضي",
                                "displayOrder": 15,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-17",
                                "type": "INCLUDED",
                                "textEn": "Quarterly financial-performance presentation",
                                "textAr": "عرض ربع سنوي للأداء المالي",
                                "displayOrder": 16,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-5-included-18",
                                "type": "INCLUDED",
                                "textEn": "Priority support",
                                "textAr": "دعم ذو أولوية",
                                "displayOrder": 17,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-accounting-6",
                        "nameEn": "Enterprise",
                        "nameAr": "المؤسسات",
                        "descriptionEn": "Designed for complex groups and companies needing a managed finance function.",
                        "descriptionAr": "مصممة للمجموعات والشركات المعقدة التي تحتاج إلى إدارة متكاملة للوظيفة المالية.",
                        "currencyCode": "USD",
                        "monthlyPrice": "3000.00",
                        "monthlyPriceFrom": true,
                        "annualPrice": null,
                        "annualPriceFrom": false,
                        "transactionLimitEn": "Custom",
                        "transactionLimitAr": "مخصص",
                        "employeeLimitEn": "Custom",
                        "employeeLimitAr": "مخصص",
                        "summaryEn": "Managed finance function, consolidation, audit coordination and dedicated accounting team",
                        "summaryAr": "إدارة وظيفة مالية متكاملة، توحيد القوائم، تنسيق التدقيق، وفريق محاسبي مخصص",
                        "featuresIntroEn": "The scope is customized and may include:",
                        "featuresIntroAr": "يتم تخصيص النطاق وقد يشمل:",
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 5,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-1",
                                "type": "SCOPE",
                                "textEn": "Unlimited or negotiated transaction volume",
                                "textAr": "حجم معاملات غير محدود أو متفق عليه",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-2",
                                "type": "SCOPE",
                                "textEn": "Multiple legal entities and branches",
                                "textAr": "كيانات قانونية وفروع متعددة",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-3",
                                "type": "SCOPE",
                                "textEn": "Dedicated accounting team",
                                "textAr": "فريق محاسبي مخصص",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-4",
                                "type": "SCOPE",
                                "textEn": "Daily accounting supervision",
                                "textAr": "إشراف محاسبي يومي",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-5",
                                "type": "SCOPE",
                                "textEn": "Complete accounts payable and receivable management",
                                "textAr": "إدارة كاملة للحسابات الدائنة والمدينة",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-6",
                                "type": "SCOPE",
                                "textEn": "Treasury and cash-management support",
                                "textAr": "دعم الخزينة وإدارة النقد",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-7",
                                "type": "SCOPE",
                                "textEn": "Full payroll administration",
                                "textAr": "إدارة كاملة للرواتب",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-8",
                                "type": "SCOPE",
                                "textEn": "Group consolidation",
                                "textAr": "توحيد حسابات المجموعة",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-9",
                                "type": "SCOPE",
                                "textEn": "Intercompany reconciliations",
                                "textAr": "مطابقات بين الشركات",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-10",
                                "type": "SCOPE",
                                "textEn": "IFRS-compliant financial statements",
                                "textAr": "قوائم مالية متوافقة مع المعايير الدولية",
                                "displayOrder": 9,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-11",
                                "type": "SCOPE",
                                "textEn": "Complex inventory and manufacturing costing",
                                "textAr": "تكاليف مخزون وتصنيع معقدة",
                                "displayOrder": 10,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-12",
                                "type": "SCOPE",
                                "textEn": "Project and contract profitability",
                                "textAr": "ربحية المشاريع والعقود",
                                "displayOrder": 11,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-13",
                                "type": "SCOPE",
                                "textEn": "Annual budget and rolling forecasts",
                                "textAr": "الموازنة السنوية والتوقعات المتجددة",
                                "displayOrder": 12,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-14",
                                "type": "SCOPE",
                                "textEn": "Board and investor reporting",
                                "textAr": "تقارير مجلس الإدارة والمستثمرين",
                                "displayOrder": 13,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-15",
                                "type": "SCOPE",
                                "textEn": "Financing and banking support",
                                "textAr": "دعم التمويل والعلاقات البنكية",
                                "displayOrder": 14,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-16",
                                "type": "SCOPE",
                                "textEn": "Internal-control development",
                                "textAr": "تطوير الرقابة الداخلية",
                                "displayOrder": 15,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-17",
                                "type": "SCOPE",
                                "textEn": "Audit coordination",
                                "textAr": "تنسيق التدقيق",
                                "displayOrder": 16,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-18",
                                "type": "SCOPE",
                                "textEn": "Tax-compliance coordination",
                                "textAr": "تنسيق الامتثال الضريبي",
                                "displayOrder": 17,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-19",
                                "type": "SCOPE",
                                "textEn": "Virtual CFO services",
                                "textAr": "خدمات المدير المالي الافتراضي",
                                "displayOrder": 18,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-accounting-6-scope-20",
                                "type": "SCOPE",
                                "textEn": "Weekly or real-time management dashboards",
                                "textAr": "لوحات إدارية أسبوعية أو فورية",
                                "displayOrder": 19,
                                "isActive": true
                            }
                        ]
                    }
                ]
            },
            {
                "seedKey": "pricing-iq-tax",
                "code": "TAX",
                "titleEn": "2. Iraq tax packages",
                "titleAr": "2. الباقات الضريبية في العراق",
                "descriptionEn": null,
                "descriptionAr": null,
                "monthlyLabelEn": "Recommended monthly subscription",
                "monthlyLabelAr": "الاشتراك الشهري الموصى به",
                "annualLabelEn": "Recommended annual subscription",
                "annualLabelAr": "الاشتراك السنوي الموصى به",
                "pricingNoteEn": null,
                "pricingNoteAr": null,
                "annualDiscountPercent": null,
                "displayOrder": 1,
                "isActive": true,
                "packages": [
                    {
                        "seedKey": "pricing-iq-tax-1",
                        "nameEn": "Small Tax Package",
                        "nameAr": "الباقة الضريبية الصغيرة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "USD",
                        "monthlyPrice": "150.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": "1620.00",
                        "annualPriceFrom": false,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 0,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-tax-1-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to 100 monthly transactions",
                                "textAr": "حتى 100 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "One entity and one location",
                                "textAr": "كيان واحد وموقع واحد",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to five employees",
                                "textAr": "حتى خمسة موظفين",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Limited tax activity",
                                "textAr": "نشاط ضريبي محدود",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "Complete and organized records",
                                "textAr": "سجلات كاملة ومنظمة",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-1",
                                "type": "INCLUDED",
                                "textEn": "Annual income-tax calculation",
                                "textAr": "احتساب ضريبة الدخل السنوية",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-2",
                                "type": "INCLUDED",
                                "textEn": "Monthly tax-document review",
                                "textAr": "مراجعة شهرية للمستندات الضريبية",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-3",
                                "type": "INCLUDED",
                                "textEn": "Basic tax file preparation",
                                "textAr": "إعداد ملف ضريبي أساسي",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-4",
                                "type": "INCLUDED",
                                "textEn": "Filing calendar and reminders",
                                "textAr": "تقويم مواعيد التقديم والتذكيرات",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-5",
                                "type": "INCLUDED",
                                "textEn": "Payroll tax calculation for up to five employees",
                                "textAr": "احتساب ضريبة الرواتب لما يصل إلى خمسة موظفين",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-6",
                                "type": "INCLUDED",
                                "textEn": "Basic social-security schedules",
                                "textAr": "كشوف أساسية للضمان الاجتماعي",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-1-included-7",
                                "type": "INCLUDED",
                                "textEn": "Support for routine tax questions",
                                "textAr": "دعم الاستفسارات الضريبية الاعتيادية",
                                "displayOrder": 6,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-tax-2",
                        "nameEn": "Medium Tax Package",
                        "nameAr": "الباقة الضريبية المتوسطة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "USD",
                        "monthlyPrice": "350.00",
                        "monthlyPriceFrom": false,
                        "annualPrice": "3780.00",
                        "annualPriceFrom": false,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 1,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "101–500 monthly transactions",
                                "textAr": "101–500 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to three locations",
                                "textAr": "حتى ثلاثة مواقع",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "Up to 30 employees",
                                "textAr": "حتى 30 موظفًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Regular payroll-tax requirements",
                                "textAr": "متطلبات منتظمة لضريبة الرواتب",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "Domestic trading or service activity",
                                "textAr": "نشاط تجاري أو خدمي محلي",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-suitable_for-6",
                                "type": "SUITABLE_FOR",
                                "textEn": "Moderate tax and compliance complexity",
                                "textAr": "تعقيد متوسط في الضرائب والامتثال",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-1",
                                "type": "INCLUDED",
                                "textEn": "Everything in the Small package",
                                "textAr": "جميع خدمات الباقة الصغيرة",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-2",
                                "type": "INCLUDED",
                                "textEn": "Corporate income-tax schedules",
                                "textAr": "كشوف ضريبة دخل الشركات",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-3",
                                "type": "INCLUDED",
                                "textEn": "Monthly payroll-tax calculations",
                                "textAr": "احتساب ضريبة الرواتب شهريًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-4",
                                "type": "INCLUDED",
                                "textEn": "Social-security calculations and schedules",
                                "textAr": "احتسابات وكشوف الضمان الاجتماعي",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-5",
                                "type": "INCLUDED",
                                "textEn": "Tax reconciliation with accounting records",
                                "textAr": "مطابقة الضريبة مع السجلات المحاسبية",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-6",
                                "type": "INCLUDED",
                                "textEn": "Fixed-asset and depreciation review",
                                "textAr": "مراجعة الأصول الثابتة والاستهلاك",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-7",
                                "type": "INCLUDED",
                                "textEn": "Quarterly tax-risk report",
                                "textAr": "تقرير مخاطر ضريبية ربع سنوي",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-8",
                                "type": "INCLUDED",
                                "textEn": "Support during routine tax inspections",
                                "textAr": "الدعم خلال عمليات التفتيش الضريبي الاعتيادية",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-2-included-9",
                                "type": "INCLUDED",
                                "textEn": "Annual tax-return preparation",
                                "textAr": "إعداد الإقرار الضريبي السنوي",
                                "displayOrder": 8,
                                "isActive": true
                            }
                        ]
                    },
                    {
                        "seedKey": "pricing-iq-tax-3",
                        "nameEn": "Large Tax Package",
                        "nameAr": "الباقة الضريبية الكبيرة",
                        "descriptionEn": null,
                        "descriptionAr": null,
                        "currencyCode": "USD",
                        "monthlyPrice": "750.00",
                        "monthlyPriceFrom": true,
                        "annualPrice": "8100.00",
                        "annualPriceFrom": true,
                        "transactionLimitEn": null,
                        "transactionLimitAr": null,
                        "employeeLimitEn": null,
                        "employeeLimitAr": null,
                        "summaryEn": null,
                        "summaryAr": null,
                        "featuresIntroEn": null,
                        "featuresIntroAr": null,
                        "priceNoteEn": null,
                        "priceNoteAr": null,
                        "displayOrder": 2,
                        "isActive": true,
                        "features": [
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-1",
                                "type": "SUITABLE_FOR",
                                "textEn": "More than 500 monthly transactions",
                                "textAr": "أكثر من 500 معاملة شهريًا",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-2",
                                "type": "SUITABLE_FOR",
                                "textEn": "Multiple branches or legal entities",
                                "textAr": "فروع أو كيانات قانونية متعددة",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-3",
                                "type": "SUITABLE_FOR",
                                "textEn": "More than 30 employees",
                                "textAr": "أكثر من 30 موظفًا",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-4",
                                "type": "SUITABLE_FOR",
                                "textEn": "Import, construction, manufacturing, oil and gas, or international activities",
                                "textAr": "أنشطة الاستيراد أو الإنشاءات أو التصنيع أو النفط والغاز أو الأنشطة الدولية",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-5",
                                "type": "SUITABLE_FOR",
                                "textEn": "Significant foreign-currency transactions",
                                "textAr": "معاملات جوهرية بالعملات الأجنبية",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-suitable_for-6",
                                "type": "SUITABLE_FOR",
                                "textEn": "Complex tax inspections or reporting",
                                "textAr": "عمليات تفتيش أو تقارير ضريبية معقدة",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-1",
                                "type": "INCLUDED",
                                "textEn": "Everything in the Medium package",
                                "textAr": "جميع خدمات الباقة المتوسطة",
                                "displayOrder": 0,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-2",
                                "type": "INCLUDED",
                                "textEn": "Tax compliance by branch or entity",
                                "textAr": "الامتثال الضريبي حسب الفرع أو الكيان",
                                "displayOrder": 1,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-3",
                                "type": "INCLUDED",
                                "textEn": "Complex payroll-tax and social-security calculations",
                                "textAr": "احتسابات معقدة لضريبة الرواتب والضمان الاجتماعي",
                                "displayOrder": 2,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-4",
                                "type": "INCLUDED",
                                "textEn": "Contract and withholding-tax review",
                                "textAr": "مراجعة العقود وضريبة الاستقطاع",
                                "displayOrder": 3,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-5",
                                "type": "INCLUDED",
                                "textEn": "Import and customs-document review",
                                "textAr": "مراجعة مستندات الاستيراد والجمارك",
                                "displayOrder": 4,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-6",
                                "type": "INCLUDED",
                                "textEn": "Multi-currency tax reconciliation",
                                "textAr": "مطابقة ضريبية متعددة العملات",
                                "displayOrder": 5,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-7",
                                "type": "INCLUDED",
                                "textEn": "Tax provisions and exposure analysis",
                                "textAr": "تحليل المخصصات والتعرضات الضريبية",
                                "displayOrder": 6,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-8",
                                "type": "INCLUDED",
                                "textEn": "Monthly tax-risk dashboard",
                                "textAr": "لوحة مخاطر ضريبية شهرية",
                                "displayOrder": 7,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-9",
                                "type": "INCLUDED",
                                "textEn": "Tax-inspection and audit coordination",
                                "textAr": "تنسيق التفتيش والتدقيق الضريبي",
                                "displayOrder": 8,
                                "isActive": true
                            },
                            {
                                "seedKey": "pricing-iq-tax-3-included-10",
                                "type": "INCLUDED",
                                "textEn": "Dedicated tax specialist",
                                "textAr": "مختص ضرائب مخصص",
                                "displayOrder": 9,
                                "isActive": true
                            }
                        ]
                    }
                ]
            }
        ],
        "contentSections": [
            {
                "seedKey": "pricing-iq-exclusions",
                "type": "EXCLUSIONS",
                "titleEn": "Services excluded from all monthly packages",
                "titleAr": "الخدمات المستثناة من جميع الباقات الشهرية",
                "bodyEn": "These services should be separately quoted:",
                "bodyAr": "يجب تسعير هذه الخدمات بشكل منفصل:",
                "displayOrder": 0,
                "isActive": true,
                "items": [
                    {
                        "seedKey": "pricing-iq-exclusions-item-1",
                        "textEn": "Government fees and taxes payable",
                        "textAr": "الرسوم الحكومية والضرائب المستحقة",
                        "displayOrder": 0,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-2",
                        "textEn": "External audit fees",
                        "textAr": "أتعاب التدقيق الخارجي",
                        "displayOrder": 1,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-3",
                        "textEn": "Tax penalties and interest",
                        "textAr": "الغرامات والفوائد الضريبية",
                        "displayOrder": 2,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-4",
                        "textEn": "Legal representation",
                        "textAr": "التمثيل القانوني",
                        "displayOrder": 3,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-5",
                        "textEn": "Formal tax objections and appeals",
                        "textAr": "الاعتراضات والاستئنافات الضريبية الرسمية",
                        "displayOrder": 4,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-6",
                        "textEn": "Historical accounting cleanup",
                        "textAr": "تنظيف السجلات المحاسبية التاريخية",
                        "displayOrder": 5,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-7",
                        "textEn": "Reconstruction of missing records",
                        "textAr": "إعادة بناء السجلات المفقودة",
                        "displayOrder": 6,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-8",
                        "textEn": "Physical inventory counts",
                        "textAr": "الجرد الفعلي للمخزون",
                        "displayOrder": 7,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-9",
                        "textEn": "ERP implementation or migration",
                        "textAr": "تطبيق نظام تخطيط الموارد أو الترحيل إليه",
                        "displayOrder": 8,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-10",
                        "textEn": "Custom software integrations",
                        "textAr": "تكاملات برمجية مخصصة",
                        "displayOrder": 9,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-11",
                        "textEn": "Company registration and legal services",
                        "textAr": "تسجيل الشركات والخدمات القانونية",
                        "displayOrder": 10,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-12",
                        "textEn": "Due diligence and business valuation",
                        "textAr": "العناية الواجبة وتقييم الأعمال",
                        "displayOrder": 11,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-13",
                        "textEn": "Transfer-pricing studies",
                        "textAr": "دراسات تسعير المعاملات",
                        "displayOrder": 12,
                        "isActive": true
                    },
                    {
                        "seedKey": "pricing-iq-exclusions-item-14",
                        "textEn": "Travel and on-site assignments outside the agreed location",
                        "textAr": "السفر والمهام الميدانية خارج الموقع المتفق عليه",
                        "displayOrder": 13,
                        "isActive": true
                    }
                ]
            }
        ]
    }
];

module.exports = { pricingSeedMarkets };

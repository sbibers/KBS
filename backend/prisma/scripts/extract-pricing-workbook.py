#!/usr/bin/env python3
"""Extract the approved pricing workbook into the checked-in initial seed module.

This is a build-time/import utility only. The application never reads the workbook;
after seeding, PostgreSQL is the sole runtime source of truth.
"""

import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
NS = {"m": MAIN_NS}


def column_number(reference: str) -> int:
    letters = re.match(r"[A-Z]+", reference).group(0)
    result = 0
    for letter in letters:
        result = result * 26 + ord(letter) - 64
    return result


def read_workbook(path: str):
    with zipfile.ZipFile(path) as archive:
        shared = []
        if "xl/sharedStrings.xml" in archive.namelist():
            root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
            for item in root.findall("m:si", NS):
                shared.append("".join(node.text or "" for node in item.iter(f"{{{MAIN_NS}}}t")))

        workbook = ET.fromstring(archive.read("xl/workbook.xml"))
        relationships = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        targets = {
            relationship.attrib["Id"]: relationship.attrib["Target"]
            for relationship in relationships.findall(f"{{{PKG_REL_NS}}}Relationship")
        }
        sheets = {}
        for sheet in workbook.find("m:sheets", NS):
            relationship_id = sheet.attrib[f"{{{REL_NS}}}id"]
            target = targets[relationship_id]
            sheet_path = target.lstrip("/") if target.startswith("/") else (target if target.startswith("xl/") else f"xl/{target}")
            root = ET.fromstring(archive.read(sheet_path))
            cells = {}
            for row in root.findall("m:sheetData/m:row", NS):
                row_number = int(row.attrib["r"])
                for cell in row.findall("m:c", NS):
                    value_node = cell.find("m:v", NS)
                    inline = cell.find("m:is", NS)
                    cell_type = cell.attrib.get("t")
                    value = ""
                    if cell_type == "s" and value_node is not None:
                        value = shared[int(value_node.text)]
                    elif cell_type == "inlineStr" and inline is not None:
                        value = "".join(node.text or "" for node in inline.iter(f"{{{MAIN_NS}}}t"))
                    elif value_node is not None:
                        value = value_node.text or ""
                    if value != "":
                        cells[(row_number, column_number(cell.attrib["r"]))] = value.strip()
            sheets[sheet.attrib["name"]] = cells
        return sheets


def money(text: str):
    return {
        "amount": f"{float(re.sub(r'[^0-9.]', '', text.replace(',', ''))):.2f}",
        "from": text.strip().lower().startswith("from"),
    }


def header_name(text: str) -> str:
    return re.split(r"\s+[—–-]\s+", text, maxsplit=1)[0].strip()


def extract(input_path: str):
    sheets = read_workbook(input_path)
    ksa = sheets["KSA"]
    iraq = sheets["IRAQ"]

    def cell(sheet, row, column):
        return sheet.get((row, column), "")

    def bilingual_rows(sheet, rows, en_column, ar_column, seed_prefix, feature_type):
        features = []
        for index, row in enumerate(rows):
            features.append({
                "seedKey": f"{seed_prefix}-{feature_type.lower()}-{index + 1}",
                "type": feature_type,
                "textEn": cell(sheet, row, en_column),
                "textAr": cell(sheet, row, ar_column),
                "displayOrder": index,
                "isActive": True,
            })
        return features

    def accounting_packages(sheet, rows, columns, country, currency, details):
        name_col, price_col, transaction_col, employee_col, summary_col, arabic_col = columns
        packages = []
        for order, row in enumerate(rows):
            key = f"pricing-{country.lower()}-accounting-{order + 1}"
            arabic_parts = [part.strip() for part in cell(sheet, row, arabic_col).split("|")]
            price = money(cell(sheet, row, price_col))
            transaction_en = cell(sheet, row, transaction_col)
            employee_en = cell(sheet, row, employee_col)
            limit_ar = arabic_parts[2] if len(arabic_parts) == 4 else None
            detail = details.get(order, {})
            features = []
            for feature_type, feature_rows in detail.get("featureRows", []):
                features.extend(bilingual_rows(sheet, feature_rows, detail["enColumn"], detail["arColumn"], key, feature_type))
            packages.append({
                "seedKey": key,
                "nameEn": cell(sheet, row, name_col),
                "nameAr": arabic_parts[0],
                "descriptionEn": detail.get("descriptionEn"),
                "descriptionAr": detail.get("descriptionAr"),
                "currencyCode": currency,
                "monthlyPrice": price["amount"],
                "monthlyPriceFrom": price["from"],
                "annualPrice": None,
                "annualPriceFrom": False,
                "transactionLimitEn": transaction_en,
                "transactionLimitAr": limit_ar or transaction_en,
                "employeeLimitEn": employee_en,
                "employeeLimitAr": limit_ar or employee_en,
                "summaryEn": cell(sheet, row, summary_col),
                "summaryAr": arabic_parts[-1],
                "featuresIntroEn": detail.get("introEn"),
                "featuresIntroAr": detail.get("introAr"),
                "priceNoteEn": None,
                "priceNoteAr": None,
                "displayOrder": order,
                "isActive": True,
                "features": features,
            })
        return packages

    iraq_accounting_details = {
        0: {"descriptionEn": cell(iraq, 15, 2), "descriptionAr": cell(iraq, 15, 7), "introEn": cell(iraq, 17, 2), "introAr": cell(iraq, 17, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("INCLUDED", range(19, 32)), ("NOT_INCLUDED", range(35, 40))]},
        1: {"descriptionEn": cell(iraq, 43, 2), "descriptionAr": cell(iraq, 43, 7), "introEn": cell(iraq, 45, 2), "introAr": cell(iraq, 45, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("INCLUDED", range(47, 60))]},
        2: {"descriptionEn": cell(iraq, 63, 2), "descriptionAr": cell(iraq, 63, 7), "introEn": cell(iraq, 65, 2), "introAr": cell(iraq, 65, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("INCLUDED", range(67, 82))]},
        3: {"descriptionEn": cell(iraq, 85, 2), "descriptionAr": cell(iraq, 85, 7), "introEn": cell(iraq, 87, 2), "introAr": cell(iraq, 87, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("INCLUDED", range(89, 106))]},
        4: {"descriptionEn": cell(iraq, 109, 2), "descriptionAr": cell(iraq, 109, 7), "introEn": cell(iraq, 111, 2), "introAr": cell(iraq, 111, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("INCLUDED", range(113, 131))]},
        5: {"descriptionEn": cell(iraq, 134, 2), "descriptionAr": cell(iraq, 134, 7), "introEn": cell(iraq, 136, 2), "introAr": cell(iraq, 136, 7), "enColumn": 2, "arColumn": 7, "featureRows": [("SCOPE", range(138, 158))]},
    }

    ksa_accounting = accounting_packages(ksa, range(4, 10), (3, 4, 5, 6, 7, 8), "SA", "SAR", {})
    iraq_accounting = accounting_packages(iraq, range(5, 11), (2, 3, 4, 5, 6, 7), "IQ", "USD", iraq_accounting_details)

    def tax_packages(sheet, country, currency, specs):
        packages = []
        for order, spec in enumerate(specs):
            key = f"pricing-{country.lower()}-tax-{order + 1}"
            monthly = money(cell(sheet, spec["priceRow"], spec["priceColumn"]))
            annual = money(cell(sheet, spec["annualRow"], spec["priceColumn"]))
            features = []
            features.extend(bilingual_rows(sheet, spec["suitableRows"], spec["enColumn"], spec["arColumn"], key, "SUITABLE_FOR"))
            features.extend(bilingual_rows(sheet, spec["serviceRows"], spec["enColumn"], spec["arColumn"], key, "INCLUDED"))
            packages.append({
                "seedKey": key,
                "nameEn": header_name(cell(sheet, spec["headerRow"], spec["enColumn"])),
                "nameAr": header_name(cell(sheet, spec["headerRow"], spec["arColumn"])),
                "descriptionEn": None,
                "descriptionAr": None,
                "currencyCode": currency,
                "monthlyPrice": monthly["amount"],
                "monthlyPriceFrom": monthly["from"],
                "annualPrice": annual["amount"],
                "annualPriceFrom": annual["from"],
                "transactionLimitEn": None,
                "transactionLimitAr": None,
                "employeeLimitEn": None,
                "employeeLimitAr": None,
                "summaryEn": None,
                "summaryAr": None,
                "featuresIntroEn": None,
                "featuresIntroAr": None,
                "priceNoteEn": None,
                "priceNoteAr": None,
                "displayOrder": order,
                "isActive": True,
                "features": features,
            })
        return packages

    ksa_tax_specs = [
        {"headerRow": 37, "priceRow": 32, "annualRow": 33, "priceColumn": 4, "suitableRows": range(41, 47), "serviceRows": range(50, 58), "enColumn": 3, "arColumn": 8},
        {"headerRow": 59, "priceRow": 32, "annualRow": 33, "priceColumn": 5, "suitableRows": range(63, 69), "serviceRows": range(72, 82), "enColumn": 3, "arColumn": 8},
        {"headerRow": 83, "priceRow": 32, "annualRow": 33, "priceColumn": 6, "suitableRows": range(87, 93), "serviceRows": range(96, 108), "enColumn": 3, "arColumn": 8},
    ]
    iraq_tax_specs = [
        {"headerRow": 184, "priceRow": 180, "annualRow": 181, "priceColumn": 3, "suitableRows": range(188, 193), "serviceRows": range(196, 203), "enColumn": 2, "arColumn": 7},
        {"headerRow": 204, "priceRow": 180, "annualRow": 181, "priceColumn": 4, "suitableRows": range(208, 214), "serviceRows": range(217, 226), "enColumn": 2, "arColumn": 7},
        {"headerRow": 227, "priceRow": 180, "annualRow": 181, "priceColumn": 5, "suitableRows": range(231, 237), "serviceRows": range(240, 250), "enColumn": 2, "arColumn": 7},
    ]

    def content_section(sheet, seed_key, section_type, title_row, body_row, item_rows, columns, order):
        en_column, ar_column = columns
        return {
            "seedKey": seed_key,
            "type": section_type,
            "titleEn": cell(sheet, title_row, en_column) or None,
            "titleAr": cell(sheet, title_row, ar_column) or None,
            "bodyEn": cell(sheet, body_row, en_column) or None,
            "bodyAr": cell(sheet, body_row, ar_column) or None,
            "displayOrder": order,
            "isActive": True,
            "items": [
                {"seedKey": f"{seed_key}-item-{index + 1}", "textEn": cell(sheet, row, en_column), "textAr": cell(sheet, row, ar_column), "displayOrder": index, "isActive": True}
                for index, row in enumerate(item_rows)
            ],
        }

    ksa_monthly_ar = cell(ksa, 32, 8).split("|")[0].strip()
    ksa_annual_ar = cell(ksa, 33, 8).split("|")[0].strip()
    iraq_monthly_ar = cell(iraq, 180, 7).split("|")[0].strip()
    iraq_annual_ar = cell(iraq, 181, 7).split("|")[0].strip()

    return [
        {
            "seedKey": "pricing-market-sa",
            "countryCode": "SA",
            "countryNameEn": "Saudi Arabia",
            "countryNameAr": "المملكة العربية السعودية",
            "currencyCode": "SAR",
            "isDefault": True,
            "displayOrder": 0,
            "isActive": True,
            "groups": [
                {"seedKey": "pricing-sa-accounting", "code": "ACCOUNTING", "titleEn": None, "titleAr": None, "descriptionEn": None, "descriptionAr": None, "monthlyLabelEn": cell(ksa, 3, 4), "monthlyLabelAr": None, "annualLabelEn": None, "annualLabelAr": None, "pricingNoteEn": None, "pricingNoteAr": None, "annualDiscountPercent": None, "displayOrder": 0, "isActive": True, "packages": ksa_accounting},
                {"seedKey": "pricing-sa-tax", "code": "TAX", "titleEn": cell(ksa, 29, 3), "titleAr": cell(ksa, 29, 8), "descriptionEn": None, "descriptionAr": None, "monthlyLabelEn": cell(ksa, 32, 3), "monthlyLabelAr": ksa_monthly_ar, "annualLabelEn": cell(ksa, 33, 3), "annualLabelAr": ksa_annual_ar, "pricingNoteEn": cell(ksa, 34, 3), "pricingNoteAr": cell(ksa, 34, 8), "annualDiscountPercent": "9.00", "displayOrder": 1, "isActive": True, "packages": tax_packages(ksa, "SA", "SAR", ksa_tax_specs)},
            ],
            "contentSections": [
                content_section(ksa, "pricing-sa-coverage", "COVERAGE", 12, 14, range(16, 27), (3, 8), 0),
                content_section(ksa, "pricing-sa-note", "NOTE", 0, 109, [], (3, 8), 1),
            ],
        },
        {
            "seedKey": "pricing-market-iq",
            "countryCode": "IQ",
            "countryNameEn": "Iraq",
            "countryNameAr": "العراق",
            "currencyCode": "USD",
            "isDefault": False,
            "displayOrder": 1,
            "isActive": True,
            "groups": [
                {"seedKey": "pricing-iq-accounting", "code": "ACCOUNTING", "titleEn": cell(iraq, 2, 2), "titleAr": cell(iraq, 2, 7), "descriptionEn": None, "descriptionAr": None, "monthlyLabelEn": cell(iraq, 4, 3), "monthlyLabelAr": None, "annualLabelEn": None, "annualLabelAr": None, "pricingNoteEn": None, "pricingNoteAr": None, "annualDiscountPercent": None, "displayOrder": 0, "isActive": True, "packages": iraq_accounting},
                {"seedKey": "pricing-iq-tax", "code": "TAX", "titleEn": cell(iraq, 178, 2), "titleAr": cell(iraq, 178, 7), "descriptionEn": None, "descriptionAr": None, "monthlyLabelEn": cell(iraq, 180, 2), "monthlyLabelAr": iraq_monthly_ar, "annualLabelEn": cell(iraq, 181, 2), "annualLabelAr": iraq_annual_ar, "pricingNoteEn": None, "pricingNoteAr": None, "annualDiscountPercent": None, "displayOrder": 1, "isActive": True, "packages": tax_packages(iraq, "IQ", "USD", iraq_tax_specs)},
            ],
            "contentSections": [
                content_section(iraq, "pricing-iq-exclusions", "EXCLUSIONS", 159, 161, range(163, 177), (2, 7), 0),
            ],
        },
    ]


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: extract-pricing-workbook.py INPUT.xlsx OUTPUT.js")
    markets = extract(sys.argv[1])
    payload = "// Generated from the approved Pricing Services KSA Iraq workbook.\n"
    payload += "// Runtime code never reads the workbook; PostgreSQL becomes the source of truth after seeding.\n\n"
    payload += "const pricingSeedMarkets = " + json.dumps(markets, ensure_ascii=False, indent=4) + ";\n\n"
    payload += "module.exports = { pricingSeedMarkets };\n"
    with open(sys.argv[2], "w", encoding="utf-8", newline="\n") as output:
        output.write(payload)
    print(json.dumps({
        "markets": len(markets),
        "groups": sum(len(market["groups"]) for market in markets),
        "packages": sum(len(group["packages"]) for market in markets for group in market["groups"]),
        "features": sum(len(package["features"]) for market in markets for group in market["groups"] for package in group["packages"]),
        "contentSections": sum(len(market["contentSections"]) for market in markets),
        "contentItems": sum(len(section["items"]) for market in markets for section in market["contentSections"]),
    }))


if __name__ == "__main__":
    main()

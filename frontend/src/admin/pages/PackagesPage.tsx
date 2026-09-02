import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Plus, Settings2 } from "lucide-react";
import { packagesApi, type PricingContentPayload, type PricingFeaturePayload, type PricingGroupPayload, type PricingMarketPayload, type PricingPackagePayload } from "@/api/packages.api";
import type { PricingContentSection, PricingPackage, PricingPackageGroup } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { pick } from "@/utils/localized";

type PackageDraft = Omit<PricingPackagePayload, "features"> & { annualPrice: string; features: PricingFeaturePayload[] };
type DeleteTarget = { kind: "package" | "content"; id: number };

const emptyPackage = (groupId = 0, currencyCode = "SAR", displayOrder = 0): PackageDraft => ({
  groupId, nameEn: "", nameAr: "", descriptionEn: null, descriptionAr: null, currencyCode,
  monthlyPrice: "0.00", monthlyPriceFrom: false, annualPrice: "", annualPriceFrom: false,
  transactionLimitEn: null, transactionLimitAr: null, employeeLimitEn: null, employeeLimitAr: null,
  summaryEn: null, summaryAr: null, featuresIntroEn: null, featuresIntroAr: null,
  priceNoteEn: null, priceNoteAr: null, displayOrder, isActive: true, features: [],
});

const emptyContent = (displayOrder = 0): PricingContentPayload => ({
  type: "NOTE", titleEn: null, titleAr: null, bodyEn: null, bodyAr: null,
  displayOrder, isActive: true, items: [],
});

export const AdminPackagesPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.packages.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [marketId, setMarketId] = useState<number | null>(null);
  const [packageModal, setPackageModal] = useState(false);
  const [packageEditing, setPackageEditing] = useState<PricingPackage | null>(null);
  const [packageDraft, setPackageDraft] = useState<PackageDraft>(() => emptyPackage());
  const [marketModal, setMarketModal] = useState(false);
  const [marketDraft, setMarketDraft] = useState<PricingMarketPayload>({});
  const [groupEditing, setGroupEditing] = useState<PricingPackageGroup | null>(null);
  const [groupDraft, setGroupDraft] = useState<PricingGroupPayload>({});
  const [contentModal, setContentModal] = useState(false);
  const [contentEditing, setContentEditing] = useState<PricingContentSection | null>(null);
  const [contentDraft, setContentDraft] = useState<PricingContentPayload>(() => emptyContent());
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const configQuery = useQuery({ queryKey: ["admin-pricing-config"], queryFn: packagesApi.adminConfig });
  useEffect(() => {
    const markets = configQuery.data;
    if (markets?.length && (!marketId || !markets.some((market) => market.id === marketId))) setMarketId(markets[0].id);
  }, [configQuery.data, marketId]);
  const market = configQuery.data?.find((item) => item.id === marketId) ?? null;
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-pricing-config"] });

  const packageMutation = useMutation({
    mutationFn: () => {
      const payload = { ...packageDraft, annualPrice: packageDraft.annualPrice.trim() || null };
      return packageEditing ? packagesApi.updatePackage(packageEditing.id, payload) : packagesApi.createPackage(payload);
    },
    onSuccess: () => { invalidate(); setPackageModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });
  const marketMutation = useMutation({
    mutationFn: () => packagesApi.updateMarket(market!.id, marketDraft),
    onSuccess: () => { invalidate(); setMarketModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });
  const groupMutation = useMutation({
    mutationFn: () => packagesApi.updateGroup(groupEditing!.id, groupDraft),
    onSuccess: () => { invalidate(); setGroupEditing(null); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });
  const contentMutation = useMutation({
    mutationFn: () => contentEditing
      ? packagesApi.updateContent(contentEditing.id, contentDraft)
      : packagesApi.createContent(market!.id, contentDraft),
    onSuccess: () => { invalidate(); setContentModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });
  const deleteMutation = useMutation({
    mutationFn: (target: DeleteTarget) => target.kind === "package" ? packagesApi.removePackage(target.id) : packagesApi.removeContent(target.id),
    onSuccess: () => { invalidate(); setDeleteTarget(null); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const openPackage = (pricingPackage?: PricingPackage, group?: PricingPackageGroup) => {
    setPackageEditing(pricingPackage ?? null);
    if (pricingPackage) {
      setPackageDraft({
        groupId: pricingPackage.groupId, nameEn: pricingPackage.nameEn, nameAr: pricingPackage.nameAr,
        descriptionEn: pricingPackage.descriptionEn, descriptionAr: pricingPackage.descriptionAr,
        currencyCode: pricingPackage.currencyCode, monthlyPrice: pricingPackage.monthlyPrice,
        monthlyPriceFrom: pricingPackage.monthlyPriceFrom, annualPrice: pricingPackage.annualPrice ?? "",
        annualPriceFrom: pricingPackage.annualPriceFrom, transactionLimitEn: pricingPackage.transactionLimitEn,
        transactionLimitAr: pricingPackage.transactionLimitAr, employeeLimitEn: pricingPackage.employeeLimitEn,
        employeeLimitAr: pricingPackage.employeeLimitAr, summaryEn: pricingPackage.summaryEn, summaryAr: pricingPackage.summaryAr,
        featuresIntroEn: pricingPackage.featuresIntroEn, featuresIntroAr: pricingPackage.featuresIntroAr,
        priceNoteEn: pricingPackage.priceNoteEn, priceNoteAr: pricingPackage.priceNoteAr,
        displayOrder: pricingPackage.displayOrder, isActive: pricingPackage.isActive,
        features: pricingPackage.features.map((feature) => ({ id: feature.id, type: feature.type, textEn: feature.textEn, textAr: feature.textAr, displayOrder: feature.displayOrder, isActive: feature.isActive })),
      });
    } else {
      const selectedGroup = group ?? market?.groups?.[0];
      setPackageDraft(emptyPackage(selectedGroup?.id ?? 0, market?.currencyCode ?? "SAR", selectedGroup?.packages.length ?? 0));
    }
    setPackageModal(true);
  };

  const openMarket = () => {
    if (!market) return;
    setMarketDraft({ countryCode: market.countryCode, countryNameEn: market.countryNameEn, countryNameAr: market.countryNameAr, currencyCode: market.currencyCode, isDefault: market.isDefault, displayOrder: market.displayOrder, isActive: market.isActive });
    setMarketModal(true);
  };
  const openGroup = (group: PricingPackageGroup) => {
    setGroupEditing(group);
    setGroupDraft({ titleEn: group.titleEn, titleAr: group.titleAr, descriptionEn: group.descriptionEn, descriptionAr: group.descriptionAr, monthlyLabelEn: group.monthlyLabelEn, monthlyLabelAr: group.monthlyLabelAr, annualLabelEn: group.annualLabelEn, annualLabelAr: group.annualLabelAr, pricingNoteEn: group.pricingNoteEn, pricingNoteAr: group.pricingNoteAr, annualDiscountPercent: group.annualDiscountPercent, displayOrder: group.displayOrder, isActive: group.isActive });
  };
  const openContent = (content?: PricingContentSection) => {
    setContentEditing(content ?? null);
    setContentDraft(content ? { type: content.type, titleEn: content.titleEn, titleAr: content.titleAr, bodyEn: content.bodyEn, bodyAr: content.bodyAr, displayOrder: content.displayOrder, isActive: content.isActive, items: content.items.map((item) => ({ id: item.id, textEn: item.textEn, textAr: item.textAr, displayOrder: item.displayOrder, isActive: item.isActive })) } : emptyContent(market?.contentSections?.length ?? 0));
    setContentModal(true);
  };

  return (
    <div>
      <AdminPageHeader title={t("admin.packages.title")}>
        {market && <Button variant="outline" onClick={openMarket} icon={<Settings2 size={16} />}>{t("admin.packages.marketSettings")}</Button>}
      </AdminPageHeader>
      {configQuery.isLoading && <LoadingState />}
      {configQuery.isError && <ErrorState onRetry={() => configQuery.refetch()} />}
      {configQuery.data?.length === 0 && <EmptyState label={t("admin.packages.noMarkets")} />}
      {configQuery.data && configQuery.data.length > 0 && <>
        <Card className="mb-6 p-4">
          <Select label={t("admin.packages.countryFilter")} value={marketId ?? ""} onChange={(event) => setMarketId(Number(event.target.value))}>
            {configQuery.data.map((item) => <option key={item.id} value={item.id}>{pick(item.countryNameEn, item.countryNameAr, i18n.language)} · {item.currencyCode}</option>)}
          </Select>
        </Card>
        {market && <div className="space-y-6">
          {market.groups?.map((group) => <Card key={group.id} className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><div className="flex items-center gap-2"><h2 className="text-xl font-extrabold text-space-950">{pick(group.titleEn ?? "", group.titleAr ?? "", i18n.language) || t(`packages.groupCodes.${group.code}`)}</h2><Badge tone={group.isActive ? "success" : "neutral"}>{group.isActive ? t("common.active") : t("common.inactive")}</Badge></div><p className="mt-1 text-sm text-space-800/50">{group.packages.length} {t("admin.packages.packagesCount")}</p></div>
              <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => openGroup(group)}>{t("common.edit")}</Button><Button size="sm" onClick={() => openPackage(undefined, group)} icon={<Plus size={15} />}>{t("admin.packages.addPackage")}</Button></div>
            </div>
            {group.packages.length === 0 && <EmptyState />}
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{group.packages.map((pricingPackage) => <div key={pricingPackage.id} className="rounded-2xl border border-space-800/8 p-4">
              <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold text-space-950">{pick(pricingPackage.nameEn, pricingPackage.nameAr, i18n.language)}</h3><p className="mt-1 text-sm font-semibold text-green-700">{pricingPackage.monthlyPriceFrom && `${t("packages.from")} `}{pricingPackage.currencyCode} {pricingPackage.monthlyPrice}</p></div><Badge tone={pricingPackage.isActive ? "success" : "neutral"}>{pricingPackage.isActive ? t("common.active") : t("common.inactive")}</Badge></div>
              <p className="mt-3 text-xs text-space-800/45">{pricingPackage.features.length} {t("admin.packages.features")} · {t("admin.packages.order")} {pricingPackage.displayOrder}</p>
              <div className="mt-4 flex gap-2"><Button variant="ghost" size="sm" onClick={() => openPackage(pricingPackage)}>{t("common.edit")}</Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget({ kind: "package", id: pricingPackage.id })}>{t("common.delete")}</Button></div>
            </div>)}</div>
          </Card>)}

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4"><div><h2 className="text-xl font-extrabold text-space-950">{t("admin.packages.marketContent")}</h2><p className="mt-1 text-sm text-space-800/50">{t("admin.packages.marketContentHelp")}</p></div><Button size="sm" onClick={() => openContent()} icon={<Plus size={15} />}>{t("admin.packages.addContent")}</Button></div>
            <div className="mt-5 space-y-3">{market.contentSections?.map((content) => <div key={content.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-space-800/8 p-4"><div><p className="font-bold text-space-950">{pick(content.titleEn ?? "", content.titleAr ?? "", i18n.language) || content.type}</p><p className="mt-1 text-xs text-space-800/45">{content.items.length} {t("admin.packages.items")}</p></div><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => openContent(content)}>{t("common.edit")}</Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget({ kind: "content", id: content.id })}>{t("common.delete")}</Button></div></div>)}</div>
          </Card>
        </div>}
      </>}

      <Modal open={packageModal} onClose={() => setPackageModal(false)} title={packageEditing ? t("admin.packages.editPackage") : t("admin.packages.addPackage")} maxWidth="max-w-5xl">
        <div className="grid gap-4 md:grid-cols-3">
          <Select label={t("admin.packages.groupCountry")} value={packageDraft.groupId} onChange={(event) => setPackageDraft({ ...packageDraft, groupId: Number(event.target.value) })}>{configQuery.data?.flatMap((item) => item.groups ?? []).map((group) => <option key={group.id} value={group.id}>{group.code} · {configQuery.data?.find((item) => item.id === group.marketId)?.countryCode}</option>)}</Select>
          <Input label={t("admin.packages.nameEn")} value={packageDraft.nameEn} onChange={(event) => setPackageDraft({ ...packageDraft, nameEn: event.target.value })} />
          <Input label={t("admin.packages.nameAr")} dir="rtl" value={packageDraft.nameAr} onChange={(event) => setPackageDraft({ ...packageDraft, nameAr: event.target.value })} />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2"><Textarea label={t("admin.packages.descriptionEn")} value={packageDraft.descriptionEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, descriptionEn: event.target.value })} /><Textarea label={t("admin.packages.descriptionAr")} dir="rtl" value={packageDraft.descriptionAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, descriptionAr: event.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Input label={t("admin.packages.currency")} maxLength={3} value={packageDraft.currencyCode} onChange={(event) => setPackageDraft({ ...packageDraft, currencyCode: event.target.value.toUpperCase() })} /><Input label={t("admin.packages.monthlyPrice")} type="number" min={0} step="0.01" value={packageDraft.monthlyPrice} onChange={(event) => setPackageDraft({ ...packageDraft, monthlyPrice: event.target.value })} /><Input label={t("admin.packages.annualPrice")} type="number" min={0} step="0.01" value={packageDraft.annualPrice} onChange={(event) => setPackageDraft({ ...packageDraft, annualPrice: event.target.value })} /><Input label={t("admin.packages.order")} type="number" min={0} value={packageDraft.displayOrder} onChange={(event) => setPackageDraft({ ...packageDraft, displayOrder: Number(event.target.value) })} /></div>
        <div className="mt-4 flex flex-wrap gap-5"><Checkbox label={t("admin.packages.monthlyFrom")} checked={packageDraft.monthlyPriceFrom} onChange={(event) => setPackageDraft({ ...packageDraft, monthlyPriceFrom: event.target.checked })} /><Checkbox label={t("admin.packages.annualFrom")} checked={packageDraft.annualPriceFrom} onChange={(event) => setPackageDraft({ ...packageDraft, annualPriceFrom: event.target.checked })} /><Checkbox label={t("common.active")} checked={packageDraft.isActive} onChange={(event) => setPackageDraft({ ...packageDraft, isActive: event.target.checked })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Input label={t("admin.packages.transactionsEn")} value={packageDraft.transactionLimitEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, transactionLimitEn: event.target.value })} /><Input label={t("admin.packages.transactionsAr")} dir="rtl" value={packageDraft.transactionLimitAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, transactionLimitAr: event.target.value })} /><Input label={t("admin.packages.employeesEn")} value={packageDraft.employeeLimitEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, employeeLimitEn: event.target.value })} /><Input label={t("admin.packages.employeesAr")} dir="rtl" value={packageDraft.employeeLimitAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, employeeLimitAr: event.target.value })} /></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2"><Textarea label={t("admin.packages.summaryEn")} value={packageDraft.summaryEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, summaryEn: event.target.value })} /><Textarea label={t("admin.packages.summaryAr")} dir="rtl" value={packageDraft.summaryAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, summaryAr: event.target.value })} /><Input label={t("admin.packages.introEn")} value={packageDraft.featuresIntroEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, featuresIntroEn: event.target.value })} /><Input label={t("admin.packages.introAr")} dir="rtl" value={packageDraft.featuresIntroAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, featuresIntroAr: event.target.value })} /><Textarea label={t("admin.packages.noteEn")} value={packageDraft.priceNoteEn ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, priceNoteEn: event.target.value })} /><Textarea label={t("admin.packages.noteAr")} dir="rtl" value={packageDraft.priceNoteAr ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, priceNoteAr: event.target.value })} /></div>
        <div className="mt-6 rounded-2xl bg-space-800/3 p-4"><div className="flex items-center justify-between"><h3 className="font-bold text-space-950">{t("admin.packages.features")}</h3><Button variant="outline" size="sm" onClick={() => setPackageDraft({ ...packageDraft, features: [...packageDraft.features, { type: "INCLUDED", textEn: "", textAr: "", displayOrder: packageDraft.features.length, isActive: true }] })} icon={<Plus size={14} />}>{t("admin.packages.addFeature")}</Button></div>
          <div className="mt-4 space-y-3">{packageDraft.features.map((feature, index) => <div key={feature.id ?? `new-${index}`} className="grid gap-3 rounded-xl border border-space-800/8 bg-white p-3 lg:grid-cols-[150px_1fr_1fr_80px_auto]"><Select value={feature.type} onChange={(event) => { const features = [...packageDraft.features]; features[index] = { ...feature, type: event.target.value }; setPackageDraft({ ...packageDraft, features }); }}>{["SUITABLE_FOR", "INCLUDED", "NOT_INCLUDED", "SCOPE"].map((type) => <option key={type} value={type}>{t(`packages.featureTypes.${type}`)}</option>)}</Select><Input placeholder={t("admin.packages.featureEn")} value={feature.textEn} onChange={(event) => { const features = [...packageDraft.features]; features[index] = { ...feature, textEn: event.target.value }; setPackageDraft({ ...packageDraft, features }); }} /><Input dir="rtl" placeholder={t("admin.packages.featureAr")} value={feature.textAr} onChange={(event) => { const features = [...packageDraft.features]; features[index] = { ...feature, textAr: event.target.value }; setPackageDraft({ ...packageDraft, features }); }} /><Input type="number" min={0} value={feature.displayOrder} onChange={(event) => { const features = [...packageDraft.features]; features[index] = { ...feature, displayOrder: Number(event.target.value) }; setPackageDraft({ ...packageDraft, features }); }} /><button className="px-2 text-sm font-semibold text-red-600" onClick={() => setPackageDraft({ ...packageDraft, features: packageDraft.features.filter((_, itemIndex) => itemIndex !== index) })}>{t("common.delete")}</button></div>)}</div>
        </div>
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setPackageModal(false)}>{t("common.cancel")}</Button><Button loading={packageMutation.isPending} onClick={() => packageMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={marketModal} onClose={() => setMarketModal(false)} title={t("admin.packages.marketSettings")} maxWidth="max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2"><Input label={t("admin.packages.countryCode")} maxLength={2} value={marketDraft.countryCode ?? ""} onChange={(event) => setMarketDraft({ ...marketDraft, countryCode: event.target.value.toUpperCase() })} /><Input label={t("admin.packages.currency")} maxLength={3} value={marketDraft.currencyCode ?? ""} onChange={(event) => setMarketDraft({ ...marketDraft, currencyCode: event.target.value.toUpperCase() })} /><Input label={t("admin.packages.countryNameEn")} value={marketDraft.countryNameEn ?? ""} onChange={(event) => setMarketDraft({ ...marketDraft, countryNameEn: event.target.value })} /><Input label={t("admin.packages.countryNameAr")} dir="rtl" value={marketDraft.countryNameAr ?? ""} onChange={(event) => setMarketDraft({ ...marketDraft, countryNameAr: event.target.value })} /><Input label={t("admin.packages.order")} type="number" min={0} value={marketDraft.displayOrder ?? 0} onChange={(event) => setMarketDraft({ ...marketDraft, displayOrder: Number(event.target.value) })} /></div>
        <div className="mt-4 flex gap-5"><Checkbox label={t("common.active")} checked={Boolean(marketDraft.isActive)} onChange={(event) => setMarketDraft({ ...marketDraft, isActive: event.target.checked })} /><Checkbox label={t("admin.packages.defaultMarket")} checked={Boolean(marketDraft.isDefault)} onChange={(event) => setMarketDraft({ ...marketDraft, isDefault: event.target.checked })} /></div>
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setMarketModal(false)}>{t("common.cancel")}</Button><Button loading={marketMutation.isPending} onClick={() => marketMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={groupEditing !== null} onClose={() => setGroupEditing(null)} title={t("admin.packages.groupSettings")} maxWidth="max-w-3xl">
        <div className="grid gap-4 sm:grid-cols-2"><Input label={t("admin.packages.titleEn")} value={groupDraft.titleEn ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, titleEn: event.target.value })} /><Input label={t("admin.packages.titleAr")} dir="rtl" value={groupDraft.titleAr ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, titleAr: event.target.value })} /><Input label={t("admin.packages.monthlyLabelEn")} value={groupDraft.monthlyLabelEn ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, monthlyLabelEn: event.target.value })} /><Input label={t("admin.packages.monthlyLabelAr")} dir="rtl" value={groupDraft.monthlyLabelAr ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, monthlyLabelAr: event.target.value })} /><Input label={t("admin.packages.annualLabelEn")} value={groupDraft.annualLabelEn ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, annualLabelEn: event.target.value })} /><Input label={t("admin.packages.annualLabelAr")} dir="rtl" value={groupDraft.annualLabelAr ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, annualLabelAr: event.target.value })} /><Textarea label={t("admin.packages.noteEn")} value={groupDraft.pricingNoteEn ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, pricingNoteEn: event.target.value })} /><Textarea label={t("admin.packages.noteAr")} dir="rtl" value={groupDraft.pricingNoteAr ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, pricingNoteAr: event.target.value })} /><Input label={t("admin.packages.discount")} type="number" min={0} step="0.01" value={groupDraft.annualDiscountPercent ?? ""} onChange={(event) => setGroupDraft({ ...groupDraft, annualDiscountPercent: event.target.value || null })} /><Input label={t("admin.packages.order")} type="number" min={0} value={groupDraft.displayOrder ?? 0} onChange={(event) => setGroupDraft({ ...groupDraft, displayOrder: Number(event.target.value) })} /></div>
        <Checkbox className="mt-4" label={t("common.active")} checked={Boolean(groupDraft.isActive)} onChange={(event) => setGroupDraft({ ...groupDraft, isActive: event.target.checked })} />
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setGroupEditing(null)}>{t("common.cancel")}</Button><Button loading={groupMutation.isPending} onClick={() => groupMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={contentModal} onClose={() => setContentModal(false)} title={contentEditing ? t("admin.packages.editContent") : t("admin.packages.addContent")} maxWidth="max-w-4xl">
        <div className="grid gap-4 sm:grid-cols-3"><Input label={t("admin.packages.contentType")} value={contentDraft.type} onChange={(event) => setContentDraft({ ...contentDraft, type: event.target.value.toUpperCase() })} /><Input label={t("admin.packages.titleEn")} value={contentDraft.titleEn ?? ""} onChange={(event) => setContentDraft({ ...contentDraft, titleEn: event.target.value })} /><Input label={t("admin.packages.titleAr")} dir="rtl" value={contentDraft.titleAr ?? ""} onChange={(event) => setContentDraft({ ...contentDraft, titleAr: event.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><Textarea label={t("admin.packages.bodyEn")} value={contentDraft.bodyEn ?? ""} onChange={(event) => setContentDraft({ ...contentDraft, bodyEn: event.target.value })} /><Textarea label={t("admin.packages.bodyAr")} dir="rtl" value={contentDraft.bodyAr ?? ""} onChange={(event) => setContentDraft({ ...contentDraft, bodyAr: event.target.value })} /></div>
        <div className="mt-4 flex gap-5"><Input label={t("admin.packages.order")} type="number" min={0} value={contentDraft.displayOrder} onChange={(event) => setContentDraft({ ...contentDraft, displayOrder: Number(event.target.value) })} /><Checkbox label={t("common.active")} checked={contentDraft.isActive} onChange={(event) => setContentDraft({ ...contentDraft, isActive: event.target.checked })} /></div>
        <div className="mt-6"><div className="flex items-center justify-between"><h3 className="font-bold">{t("admin.packages.items")}</h3><Button variant="outline" size="sm" onClick={() => setContentDraft({ ...contentDraft, items: [...(contentDraft.items ?? []), { textEn: "", textAr: "", displayOrder: contentDraft.items?.length ?? 0, isActive: true }] })} icon={<Plus size={14} />}>{t("admin.packages.addItem")}</Button></div><div className="mt-3 space-y-3">{contentDraft.items?.map((item, index) => <div key={item.id ?? `new-${index}`} className="grid gap-3 rounded-xl border p-3 md:grid-cols-[1fr_1fr_80px_auto]"><Input value={item.textEn} placeholder={t("admin.packages.itemEn")} onChange={(event) => { const items = [...(contentDraft.items ?? [])]; items[index] = { ...item, textEn: event.target.value }; setContentDraft({ ...contentDraft, items }); }} /><Input dir="rtl" value={item.textAr} placeholder={t("admin.packages.itemAr")} onChange={(event) => { const items = [...(contentDraft.items ?? [])]; items[index] = { ...item, textAr: event.target.value }; setContentDraft({ ...contentDraft, items }); }} /><Input type="number" min={0} value={item.displayOrder} onChange={(event) => { const items = [...(contentDraft.items ?? [])]; items[index] = { ...item, displayOrder: Number(event.target.value) }; setContentDraft({ ...contentDraft, items }); }} /><button className="text-sm font-semibold text-red-600" onClick={() => setContentDraft({ ...contentDraft, items: contentDraft.items?.filter((_, itemIndex) => itemIndex !== index) })}>{t("common.delete")}</button></div>)}</div></div>
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setContentModal(false)}>{t("common.cancel")}</Button><Button loading={contentMutation.isPending} onClick={() => contentMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} loading={deleteMutation.isPending} onCancel={() => setDeleteTarget(null)} onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget)} />
    </div>
  );
};

import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ImageIcon, ImageOff, Play, RotateCcw, Trash2, Upload, Video } from "lucide-react";
import { imagesApi } from "@/api/images.api";
import { pageHeroesApi } from "@/api/pageHeroes.api";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import type { ImageRecord, PageHeroKey } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Badge, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { cn } from "@/utils/cn";
import { placeholders } from "@/utils/placeholders";

type MediaFilter = "all" | "image" | "video";

interface HeroSlot {
  key: PageHeroKey;
  labelKey: string;
  acceptsVideo: boolean;
  fallbackUrl: string;
  fallbackType: "image" | "video";
}

const HERO_SLOTS: HeroSlot[] = [
  { key: "HOME", labelKey: "home", acceptsVideo: true, fallbackUrl: "/assets/videos/hero_1.mp4", fallbackType: "video" },
  { key: "ABOUT", labelKey: "about", acceptsVideo: false, fallbackUrl: placeholders.aboutHero, fallbackType: "image" },
  { key: "SERVICES", labelKey: "services", acceptsVideo: false, fallbackUrl: placeholders.servicesHero, fallbackType: "image" },
  { key: "PROJECTS", labelKey: "projects", acceptsVideo: false, fallbackUrl: placeholders.projectsHero, fallbackType: "image" },
  { key: "REPORTING", labelKey: "reporting", acceptsVideo: false, fallbackUrl: placeholders.newsHero, fallbackType: "image" },
  { key: "CAREERS", labelKey: "careers", acceptsVideo: false, fallbackUrl: placeholders.careersHero, fallbackType: "image" },
  { key: "CONTACT", labelKey: "contact", acceptsVideo: false, fallbackUrl: placeholders.contactHero, fallbackType: "image" },
  { key: "ASSESSMENT", labelKey: "assessment", acceptsVideo: false, fallbackUrl: placeholders.servicesHero, fallbackType: "image" },
  { key: "PACKAGES", labelKey: "packages", acceptsVideo: false, fallbackUrl: placeholders.servicesHero, fallbackType: "image" },
];

const isVideoMedia = (media: ImageRecord) =>
  media.fileType?.startsWith("video/") ?? /\.(mp4|webm)$/i.test(media.filename);
const isImageMedia = (media: ImageRecord) =>
  media.fileType?.startsWith("image/") ?? /\.(jpe?g|png|webp)$/i.test(media.filename);

const MediaPreview = ({ media, fallback, fallbackType, className }: {
  media?: ImageRecord | null;
  fallback?: string;
  fallbackType?: "image" | "video";
  className?: string;
}) => {
  const source = media ? assetUrl(media.url)! : fallback!;
  const video = media ? isVideoMedia(media) : fallbackType === "video";

  return video ? (
    <video src={source} muted playsInline preload="metadata" className={cn("h-full w-full object-cover", className)} />
  ) : (
    <img src={source} alt={media?.filename ?? ""} loading="lazy" className={cn("h-full w-full object-cover", className)} />
  );
};

export const AdminImagesPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.images.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<ImageRecord | null>(null);
  const [selectingHero, setSelectingHero] = useState<HeroSlot | null>(null);
  const [filter, setFilter] = useState<MediaFilter>("all");

  const imagesQuery = useQuery({ queryKey: ["images"], queryFn: imagesApi.list });
  const heroesQuery = useQuery({ queryKey: ["page-heroes"], queryFn: pageHeroesApi.list });
  const media = imagesQuery.data ?? [];
  const heroes = heroesQuery.data ?? [];

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const uploaded: ImageRecord[] = [];
      for (const file of files) uploaded.push(await imagesApi.upload(file));
      return uploaded;
    },
    onSuccess: () => {
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["images"] }),
  });

  const heroMutation = useMutation({
    mutationFn: ({ page, mediaId }: { page: PageHeroKey; mediaId: number | null }) =>
      pageHeroesApi.update(page, mediaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["page-heroes"] });
      show(t("common.success"), "success");
      setSelectingHero(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => imagesApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["images"] });
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: ApiErrorShape) => {
      show(error.status === 409 ? t("admin.images.inUseError") : error.message, "error");
      setDeleteTarget(null);
    },
  });

  const filteredMedia = useMemo(() => {
    if (filter === "image") return media.filter(isImageMedia);
    if (filter === "video") return media.filter(isVideoMedia);
    return media;
  }, [filter, media]);

  const compatibleMedia = selectingHero
    ? media.filter((item) => isImageMedia(item) || (selectingHero.acceptsVideo && isVideoMedia(item)))
    : [];
  const activeHeroMediaIds = new Set(heroes.map((hero) => hero.mediaId).filter((id): id is number => id !== null));
  const activeHero = (page: PageHeroKey) => heroes.find((hero) => hero.page === page);

  const handleFiles = (files: FileList | null) => {
    if (files?.length) uploadMutation.mutate(Array.from(files));
  };

  return (
    <div>
      <AdminPageHeader
        title={t("admin.images.title")}
        onAdd={() => fileInputRef.current?.click()}
        addLabel={t("admin.images.uploadMedia")}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
        multiple
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-space-900">{t("admin.images.heroMedia")}</h2>
          <p className="mt-1 text-sm text-space-800/55">{t("admin.images.heroMediaHelp")}</p>
        </div>

        {heroesQuery.isError && <ErrorState onRetry={() => heroesQuery.refetch()} />}
        {!heroesQuery.isError && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {HERO_SLOTS.map((slot) => {
              const hero = activeHero(slot.key);
              const selected = hero?.media;
              const type = selected ? (isVideoMedia(selected) ? "video" : "image") : slot.fallbackType;

              return (
                <Card key={slot.key} className="overflow-hidden rounded-2xl">
                  <div className="relative aspect-video overflow-hidden bg-space-900">
                    <MediaPreview
                      media={selected}
                      fallback={slot.fallbackUrl}
                      fallbackType={slot.fallbackType}
                    />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                      <Badge tone={selected ? "success" : "neutral"}>
                        {selected ? t("admin.images.custom") : t("admin.images.default")}
                      </Badge>
                      <Badge tone="neutral">
                        {type === "video" ? <Video size={12} className="me-1" /> : <ImageIcon size={12} className="me-1" />}
                        {t(`admin.images.${type}`)}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-space-900">{t(`admin.images.pages.${slot.labelKey}`)}</h3>
                    <p className="mt-1 text-xs text-space-800/50">
                      {slot.acceptsVideo ? t("admin.images.imageOrVideo") : t("admin.images.imageOnly")}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => setSelectingHero(slot)}>
                        {selected ? t("admin.images.changeMedia") : t("admin.images.chooseMedia")}
                      </Button>
                      {selected && (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<RotateCcw size={14} />}
                          loading={heroMutation.isPending && heroMutation.variables?.page === slot.key}
                          onClick={() => heroMutation.mutate({ page: slot.key, mediaId: null })}
                        >
                          {t("admin.images.useDefault")}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10 border-t border-space-800/10 pt-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-space-900">{t("admin.images.allMedia")}</h2>
            <p className="mt-1 text-sm text-space-800/55">{t("admin.images.allMediaHelp")}</p>
          </div>
          <div className="flex rounded-full border border-space-800/10 bg-white p-1">
            {(["all", "image", "video"] as MediaFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  filter === item ? "bg-space-900 text-white" : "text-space-800/60 hover:text-space-900"
                )}
              >
                {t(`admin.images.filters.${item}`)}
              </button>
            ))}
          </div>
        </div>

        {imagesQuery.isLoading && <LoadingState />}
        {imagesQuery.isError && <ErrorState onRetry={() => imagesQuery.refetch()} />}
        {uploadMutation.isPending && (
          <p className="mb-4 flex items-center gap-2 text-sm text-space-800/50">
            <Upload size={14} className="animate-bounce" /> {t("admin.images.uploadingMedia")}
          </p>
        )}
        {!imagesQuery.isLoading && !imagesQuery.isError && filteredMedia.length === 0 && (
          <EmptyState label={t("admin.images.empty")} icon={<ImageOff size={28} />} />
        )}

        {!imagesQuery.isLoading && !imagesQuery.isError && filteredMedia.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {filteredMedia.map((item) => (
              <Card key={item.id} className="group relative overflow-hidden rounded-2xl">
                <div className="relative aspect-square bg-space-900/5">
                  <MediaPreview media={item} />
                  {isVideoMedia(item) && (
                    <span className="absolute inset-0 flex items-center justify-center text-white drop-shadow-lg">
                      <span className="rounded-full bg-space-950/55 p-2.5"><Play size={18} fill="currentColor" /></span>
                    </span>
                  )}
                  {activeHeroMediaIds.has(item.id) && (
                    <span className="absolute bottom-2 start-2"><Badge tone="success">{t("admin.images.heroActive")}</Badge></span>
                  )}
                </div>
                <button
                  onClick={() => setDeleteTarget(item)}
                  className="absolute top-2 rtl:left-2 ltr:right-2 rounded-lg bg-space-950/60 p-1.5 text-white opacity-100 transition-opacity hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                  aria-label={t("common.delete")}
                >
                  <Trash2 size={14} />
                </button>
                <div className="flex items-center gap-2 px-2.5 py-2">
                  {isVideoMedia(item) ? <Video size={13} className="shrink-0 text-green-600" /> : <ImageIcon size={13} className="shrink-0 text-green-600" />}
                  <p className="min-w-0 truncate text-[11px] text-space-800/55">{item.filename}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={!!selectingHero}
        onClose={() => setSelectingHero(null)}
        title={selectingHero ? t("admin.images.chooseFor", { page: t(`admin.images.pages.${selectingHero.labelKey}`) }) : t("admin.images.chooseMedia")}
        maxWidth="max-w-4xl"
      >
        {selectingHero && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-space-800/4 p-4">
              <p className="text-sm text-space-800/65">
                {selectingHero.acceptsVideo ? t("admin.images.homePickerHelp") : t("admin.images.imagePickerHelp")}
              </p>
              <Button size="sm" icon={<Upload size={14} />} onClick={() => fileInputRef.current?.click()}>
                {t("admin.images.uploadMedia")}
              </Button>
            </div>

            {compatibleMedia.length === 0 ? (
              <EmptyState label={t("admin.images.noCompatibleMedia")} icon={<ImageOff size={28} />} />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {compatibleMedia.map((item) => {
                  const active = activeHero(selectingHero.key)?.mediaId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={heroMutation.isPending}
                      onClick={() => heroMutation.mutate({ page: selectingHero.key, mediaId: item.id })}
                      className={cn(
                        "group overflow-hidden rounded-xl border-2 bg-white text-start transition-colors disabled:opacity-60",
                        active ? "border-green-500" : "border-transparent hover:border-space-800/20"
                      )}
                    >
                      <div className="relative aspect-video overflow-hidden bg-space-900/5">
                        <MediaPreview media={item} />
                        {active && (
                          <span className="absolute end-2 top-2 rounded-full bg-green-500 p-1.5 text-white"><Check size={13} /></span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 p-2.5">
                        {isVideoMedia(item) ? <Video size={13} className="shrink-0 text-green-600" /> : <ImageIcon size={13} className="shrink-0 text-green-600" />}
                        <span className="min-w-0 truncate text-xs font-medium text-space-800">{item.filename}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};

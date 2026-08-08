import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImageIcon, Upload, X } from "lucide-react";
import { imagesApi } from "@/api/images.api";
import { assetUrl } from "@/api/axios";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/utils/cn";

interface ImagePickerProps {
  value?: number | null;
  onChange: (imageId: number | null) => void;
}

export const ImagePicker = ({ value, onChange }: ImagePickerProps) => {
  const { t } = useTranslation();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [browsing, setBrowsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: images } = useQuery({ queryKey: ["images"], queryFn: imagesApi.list, enabled: browsing });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => imagesApi.upload(file),
    onSuccess: (image) => {
      queryClient.invalidateQueries({ queryKey: ["images"] });
      onChange(image.id);
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const imageMedia = images?.filter((item) =>
    item.fileType?.startsWith("image/") ?? /\.(jpe?g|png|webp)$/i.test(item.filename)
  );
  const selected = imageMedia?.find((img) => img.id === value);

  return (
    <div>
      <label className="text-sm font-semibold text-space-800">{t("admin.form.image")}</label>

      <div className="mt-1.5 flex items-center gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-space-800/12 bg-space-800/4">
          {selected ? (
            <img
              src={assetUrl(selected.url)!}
              alt={selected.filename}
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon size={22} className="text-space-800/25" />
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBrowsing((v) => !v)}
              className="rounded-full border border-space-800/15 px-3.5 py-1.5 text-xs font-semibold text-space-800 hover:bg-space-800/5"
            >
              {t("admin.form.chooseImage")}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 px-3.5 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
            >
              <Upload size={13} />
              {uploadMutation.isPending ? t("common.uploading") : t("common.upload")}
            </button>
            {value !== null && value !== undefined && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <X size={13} />
                {t("admin.form.removeImage")}
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadMutation.mutate(file);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {browsing && (
        <div className="mt-3 grid max-h-48 grid-cols-5 gap-2 overflow-y-auto rounded-xl border border-space-800/8 p-3 sm:grid-cols-6">
          {imageMedia?.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                onChange(img.id);
                setBrowsing(false);
              }}
              className={cn(
                "aspect-square overflow-hidden rounded-lg border-2",
                value === img.id ? "border-green-500" : "border-transparent hover:border-space-800/20"
              )}
            >
              <img
                src={assetUrl(img.url)!}
                alt={img.filename}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
          {imageMedia?.length === 0 && (
            <p className="col-span-full py-4 text-center text-xs text-space-800/40">{t("admin.images.empty")}</p>
          )}
        </div>
      )}
    </div>
  );
};

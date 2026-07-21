import { useTranslation } from "react-i18next";
import { Button } from "./Button";

export const Spinner = ({ className = "h-6 w-6" }: { className?: string }) => (
  <span
    className={`inline-block animate-spin rounded-full border-2 border-outline-variant border-t-green-500 ${className}`}
  />
);

export const LoadingState = ({ label }: { label?: string }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-on-surface-variant">
      <Spinner />
      <p className="text-sm">{label ?? t("common.loading")}</p>
    </div>
  );
};

export const ErrorState = ({ message, onRetry }: { message?: string; onRetry?: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-100 bg-red-50/60 py-16 text-center">
      <p className="text-sm font-medium text-red-700">{message ?? t("common.error")}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t("common.retry")}
        </Button>
      )}
    </div>
  );
};

export const EmptyState = ({ label, icon }: { label?: string; icon?: React.ReactNode }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-outline-variant py-16 text-center text-on-surface-variant/70">
      {icon}
      <p className="text-sm">{label ?? t("common.empty")}</p>
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="animate-pulse rounded-3xl bg-surface-container-lowest p-5 shadow-card">
    <div className="mb-4 h-40 w-full rounded-2xl bg-outline-variant/25" />
    <div className="mb-2 h-4 w-2/3 rounded bg-outline-variant/30" />
    <div className="h-3 w-full rounded bg-outline-variant/20" />
    <div className="mt-1.5 h-3 w-5/6 rounded bg-outline-variant/20" />
  </div>
);

export const SkeletonGrid = ({ count = 3 }: { count?: number }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);

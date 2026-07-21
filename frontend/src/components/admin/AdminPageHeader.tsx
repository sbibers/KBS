import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

export const AdminPageHeader = ({
  title,
  onAdd,
  addLabel,
  children,
}: {
  title: string;
  onAdd?: () => void;
  addLabel?: string;
  children?: ReactNode;
}) => {
  const { t } = useTranslation();
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-extrabold text-space-900">{title}</h1>
      <div className="flex items-center gap-3">
        {children}
        {onAdd && (
          <Button size="sm" onClick={onAdd} icon={<Plus size={16} />}>
            {addLabel ?? t("admin.table.addNew")}
          </Button>
        )}
      </div>
    </div>
  );
};

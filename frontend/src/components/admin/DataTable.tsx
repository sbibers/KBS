import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";

export interface Column<T> {
  header: string;
  key: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T extends { id: number }> {
  columns: Column<T>[];
  rows: T[];
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  renderExtraActions?: (row: T) => ReactNode;
  emptyLabel?: string;
}

export function DataTable<T extends { id: number }>({
  columns,
  rows,
  onEdit,
  onDelete,
  renderExtraActions,
  emptyLabel,
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const hasActions = !!(onEdit || onDelete || renderExtraActions);

  if (rows.length === 0) {
    return <EmptyState label={emptyLabel ?? t("admin.table.noRecords")} />;
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-start text-sm">
          <thead>
            <tr className="border-b border-space-800/8 bg-space-800/3 text-start">
              {columns.map((col) => (
                <th key={col.key} className="px-5 py-3.5 text-start font-semibold text-space-800/60">
                  {col.header}
                </th>
              ))}
              {hasActions && (
                <th className="px-5 py-3.5 text-end font-semibold text-space-800/60">{t("common.actions")}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-space-800/6 last:border-0 hover:bg-space-800/2">
                {columns.map((col) => (
                  <td key={col.key} className={`px-5 py-3.5 align-middle text-space-900 ${col.className ?? ""}`}>
                    {col.render(row)}
                  </td>
                ))}
                {hasActions && (
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {renderExtraActions?.(row)}
                      {onEdit && (
                        <button
                          onClick={() => onEdit(row)}
                          className="rounded-lg p-2 text-space-800/50 hover:bg-green-50 hover:text-green-600"
                          aria-label={t("common.edit")}
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(row)}
                          className="rounded-lg p-2 text-space-800/50 hover:bg-red-50 hover:text-red-600"
                          aria-label={t("common.delete")}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

'use client';

import { useState, useEffect } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import LoadingOverlay from "./LoadingOverlay";

export interface Column<T> {
  key: keyof T;
  label: string;
  align?: "left" | "right" | "center";
  /** Evita que el contenido se parta en varias líneas (fechas, rangos). */
  nowrap?: boolean;
  render?: (value: any, row: T, index?: number) => React.ReactNode;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  acciones?: (row: T) => React.ReactNode;
  accionesLabel?: string;
  emptyText?: string;
  rowsPerPage?: number;
}

const alineacion = (align?: Column<unknown>["align"]) =>
  align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

export const Table = <T,>({
  data,
  columns,
  loading = false,
  acciones,
  accionesLabel = "Acciones",
  emptyText = "No hay datos disponibles.",
  rowsPerPage = 10,
}: TableProps<T>) => {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(data.length / rowsPerPage));
  const paginatedData = data.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));

  // Si la página actual queda fuera de rango tras cambiar los datos, ajustar
  useEffect(() => {
    if (page > totalPages) {
      setPage(Math.max(1, totalPages));
    }
  }, [data.length, page, totalPages]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-card">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">
          <LoadingOverlay text="Cargando..." />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="cifras min-w-full text-sm">
          <thead className="border-b border-stone-200 bg-stone-50">
            <tr>
              {acciones && (
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-stone-500">
                  {accionesLabel}
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-xs font-medium text-stone-500 ${alineacion(col.align)}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {paginatedData.length === 0 && !loading ? (
              <tr>
                <td
                  colSpan={columns.length + (acciones ? 1 : 0)}
                  className="px-4 py-12 text-center text-sm text-stone-500"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr key={idx} className="transition-colors hover:bg-primary-50/60">
                  {acciones && (
                    <td className="whitespace-nowrap px-4 py-2.5">{acciones(row)}</td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={`px-4 py-2.5 align-middle text-stone-700 ${alineacion(col.align)} ${
                        col.nowrap || col.align === "right" ? "whitespace-nowrap" : ""
                      }`}
                    >
                      {col.render
                        ? col.render(row[col.key], row, (page - 1) * rowsPerPage + idx)
                        : String(row[col.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación y total de registros */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-stone-200 px-4 py-3">
          <span className="text-xs text-stone-500">
            <span className="font-medium text-stone-700">{data.length}</span> registros
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              aria-label="Página anterior"
            >
              <LuChevronLeft className="h-4 w-4" />
            </button>
            <span className="select-none px-2 text-xs text-stone-600">
              Página <span className="font-medium text-stone-900">{page}</span> de{" "}
              <span className="font-medium text-stone-900">{totalPages}</span>
            </span>
            <button
              onClick={handleNext}
              disabled={page === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              aria-label="Página siguiente"
            >
              <LuChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

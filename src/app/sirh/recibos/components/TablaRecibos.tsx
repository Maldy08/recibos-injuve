'use client';

import usePdf from "@/app/hooks/usePdf";
import { useState } from "react";
import { LuFileText, LuLoader2 } from "react-icons/lu";
import { Table, Column } from "@/app/sirh/shared/Table";
import { FichaEmpleado } from "./FichaEmpleado";

interface Recibo {
    empleado: number;
    periodo: number;
    fechaPago: string;
    percepciones: string;
    deducciones: string;
    neto: string;
}

interface Props {
    empleado: number;
    nombre: string;
    rfc: string;
    curp: string;
    tipo: number;
    recibos: Recibo[];
    anioInicial: string;
}

const moneda = (v: string) => Number(v).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

const columns: Column<Recibo>[] = [
    { key: "periodo", label: "Periodo", render: (v: number) => <span className="font-medium text-stone-900">{v}</span> },
    { key: "fechaPago", label: "Fecha de pago", nowrap: true },
    { key: "percepciones", label: "Percepciones", align: "right", render: moneda },
    { key: "deducciones", label: "Deducciones", align: "right", render: moneda },
    { key: "neto", label: "Neto", align: "right", render: (v: string) => <span className="font-semibold text-stone-900">{moneda(v)}</span> },
];

export const TablaRecibos = ({
    empleado,
    nombre,
    rfc,
    curp,
    tipo,
    recibos,
    anioInicial
}: Props) => {
    const [generandoPeriodo, setGenerandoPeriodo] = useState<number | null>(null);
    const { abrirPDF } = usePdf();

    const openPdfHandler = async (empleado: number, periodo: number) => {
        setGenerandoPeriodo(periodo);
        try {
            await abrirPDF(empleado, periodo, tipo);
        } catch (err) {
            console.error("Error generating PDF:", err);
        } finally {
            setGenerandoPeriodo(null);
        }
    };

    const botonPdf = (row: Recibo) => {
        const estaCargando = generandoPeriodo === row.periodo;
        return (
            <button
                onClick={() => openPdfHandler(row.empleado, row.periodo)}
                className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-primary-700 transition-colors hover:border-primary-200 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Descargar PDF del periodo ${row.periodo}`}
                disabled={generandoPeriodo !== null}
            >
                {estaCargando ? (
                    <LuLoader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                    <LuFileText className="h-3.5 w-3.5" />
                )}
                {estaCargando ? "Generando…" : "PDF"}
            </button>
        );
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Mis recibos</h1>
                <p className="text-sm text-stone-500">
                    Ejercicio <span className="cifras font-medium text-stone-700">{anioInicial}</span>
                    {" · "}
                    <span className="cifras">{recibos.length}</span> {recibos.length === 1 ? "recibo" : "recibos"}
                </p>
            </header>

            <FichaEmpleado empleado={{ nombre, numero: empleado, rfc, curp }} />

            {/* Móvil: lista compacta con el neto visible sin desplazamiento horizontal */}
            <ul className="cifras divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-card sm:hidden">
                {recibos.length === 0 && (
                    <li className="px-4 py-10 text-center text-sm text-stone-500">
                        No hay recibos registrados en {anioInicial}.
                    </li>
                )}
                {recibos.map((row) => (
                    <li key={row.periodo} className="px-4 py-3.5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-stone-900">Periodo {row.periodo}</p>
                                <p className="mt-0.5 text-xs text-stone-500">{row.fechaPago}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-stone-500">Neto</p>
                                <p className="text-base font-semibold text-stone-900">{moneda(row.neto)}</p>
                            </div>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-3">
                            <p className="text-xs text-stone-500">
                                Perc. <span className="text-stone-700">{moneda(row.percepciones)}</span>
                                <span className="px-1.5 text-stone-300">·</span>
                                Ded. <span className="text-stone-700">{moneda(row.deducciones)}</span>
                            </p>
                            {botonPdf(row)}
                        </div>
                    </li>
                ))}
            </ul>

            <div className="hidden sm:block">
                <Table
                    data={recibos}
                    columns={columns}
                    loading={false}
                    emptyText={`No hay recibos registrados en ${anioInicial}.`}
                    accionesLabel="Recibo"
                    acciones={botonPdf}
                />
            </div>
        </div>
    );
};

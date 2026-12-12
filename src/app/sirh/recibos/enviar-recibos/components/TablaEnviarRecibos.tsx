'use client';
import { useEffect, useState } from "react";
import { Table, Column } from "@/app/sirh/shared/Table";
import { RiFileExcel2Fill } from "react-icons/ri";
import { LuMail, LuCheckCircle2, LuXCircle, LuAlertTriangle, LuDownload, LuX, LuLoader2, LuSend } from "react-icons/lu";
import { toast } from "@/app/lib/toast";

interface ResumenRecibo {
  PERIODO: number;
  FECHAPAGO: string;
  PERCEPCIONES: number;
  DEDUCCIONES: number;
  NETO: number;
}

interface Props {
  resumen: ResumenRecibo[];
}

interface ErrorEmpleado {
  empleado: number;
  correo: string;
  error: string;
  fecha: string;
}

const moneda = (v: number) => v.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

const columns: Column<ResumenRecibo>[] = [
  { key: "PERIODO", label: "Periodo", render: (v: number) => <span className="font-medium text-stone-900">{v}</span> },
  { key: "FECHAPAGO", label: "Fecha de pago", nowrap: true },
  { key: "PERCEPCIONES", label: "Percepciones", align: "right", render: moneda },
  { key: "DEDUCCIONES", label: "Deducciones", align: "right", render: moneda },
  { key: "NETO", label: "Neto", align: "right", render: (v: number) => <span className="font-semibold text-stone-900">{moneda(v)}</span> },
];

export default function TablaEnviarRecibos({ resumen }: Props) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [progressTotal, setProgressTotal] = useState<number | null>(null);
  const [enviados, setEnviados] = useState<number>(0);
  const [fallidos, setFallidos] = useState<number>(0);
  const [bitacoraErrores, setBitacoraErrores] = useState<ErrorEmpleado[]>([]);
  const [mostrarBitacora, setMostrarBitacora] = useState(false);
  const [porConfirmar, setPorConfirmar] = useState<ResumenRecibo | null>(null);

  // Función para descargar la bitácora de errores como CSV
  const descargarBitacoraCSV = () => {
    if (bitacoraErrores.length === 0) return;

    const headers = ['Empleado', 'Correo', 'Error', 'Fecha'];
    const rows = bitacoraErrores.map(e => [
      e.empleado,
      e.correo,
      e.error.replace(/,/g, ';'), // Escapar comas
      new Date(e.fecha).toLocaleString('es-MX')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `bitacora_errores_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const sendEmailHandler = (periodo: number, tipo: number) => {
    setLoading(true);
    setProgress(0);
    setProgressTotal(null);
    setEnviados(0);
    setFallidos(0);
    setBitacoraErrores([]);
    setMostrarBitacora(false);

    // Construye la URL con los parámetros (SSE solo acepta GET)
    const url = `${process.env.NEXT_PUBLIC_API_URL}send-email/enviar-recibos?periodo=${periodo}&tipo=${tipo}`;
    const eventSource = new EventSource(url);
    
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      // Actualizar progreso y contadores
      if (data.progreso !== undefined && data.total !== undefined) {
        setProgress(data.progreso);
        setProgressTotal(data.total);
        
        // Actualizar contadores de enviados y fallidos
        if (data.enviados !== undefined) setEnviados(data.enviados);
        if (data.fallidos !== undefined) setFallidos(data.fallidos);
      }

      // Capturar errores individuales en tiempo real (opcional)
      if (data.errorEmpleado) {
        console.log('Error en empleado:', data.errorEmpleado);
        // Puedes mostrar una notificación toast aquí si lo deseas
      }

      // CRÍTICO: Detectar finalización y cerrar conexión
      if (data.finalizado) {
        eventSource.close();
        setLoading(false);
        
        // Procesar mensaje final
        if (data.mensaje) {
          // Si hay errores, guardar la bitácora
          if (data.resumen && data.resumen.bitacoraErrores && data.resumen.bitacoraErrores.length > 0) {
            // Abrir directamente la bitácora con el detalle de los errores
            setBitacoraErrores(data.resumen.bitacoraErrores);
            setMostrarBitacora(true);
            toast.error(data.mensaje, 8000);
          } else {
            // Proceso exitoso sin errores
            toast.success(data.mensaje, 8000);
            // Resetear estados
            setProgress(null);
            setProgressTotal(null);
            setEnviados(0);
            setFallidos(0);
          }
        }
        
        // Error crítico
        if (data.error) {
          toast.error(data.error, 8000);
          setProgress(null);
          setProgressTotal(null);
          setEnviados(0);
          setFallidos(0);
        }
      }
    };

    eventSource.onerror = () => {
      toast.error("Se perdió la conexión con el servidor durante el envío. Revisa la bitácora del API antes de reintentar para no duplicar correos.", 10000);
      setLoading(false);
      setProgress(null);
      setProgressTotal(null);
      setEnviados(0);
      setFallidos(0);
      eventSource.close();
    };
  };

  const cerrarBitacora = () => {
    setMostrarBitacora(false);
    setProgress(null);
    setProgressTotal(null);
    setEnviados(0);
    setFallidos(0);
    setBitacoraErrores([]);
  };

  // Escape cierra la confirmación
  useEffect(() => {
    if (!porConfirmar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPorConfirmar(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [porConfirmar]);

  const confirmarEnvio = () => {
    if (!porConfirmar) return;
    const periodo = porConfirmar.PERIODO;
    setPorConfirmar(null);
    sendEmailHandler(periodo, 1);
  };

  const pct = progressTotal ? Math.round(((progress ?? 0) / progressTotal) * 100) : 0;

  return (
    <div className="relative">
      {/* Confirmación antes de enviar */}
      {porConfirmar && (
        <div
          className="animate-openmodal fixed inset-0 z-50 flex items-center justify-center bg-primary-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmar-titulo"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-overlay">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                <LuSend className="h-5 w-5" />
              </span>
              <div>
                <h2 id="confirmar-titulo" className="text-lg font-semibold text-stone-900">
                  ¿Enviar los recibos del periodo {porConfirmar.PERIODO}?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  Se enviará por correo el recibo de este periodo a cada empleado. Una vez iniciado, los correos enviados no se pueden retirar.
                </p>
              </div>
            </div>

            <dl className="cifras mt-5 flex flex-wrap gap-x-8 gap-y-3 rounded-lg bg-stone-50 px-4 py-3 text-sm">
              <div>
                <dt className="text-xs text-stone-500">Fecha de pago</dt>
                <dd className="mt-0.5 whitespace-nowrap font-medium text-stone-900">{porConfirmar.FECHAPAGO}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Neto del periodo</dt>
                <dd className="mt-0.5 font-medium text-stone-900">{moneda(porConfirmar.NETO)}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => setPorConfirmar(null)}
                autoFocus
                className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEnvio}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-800"
              >
                <LuMail className="h-4 w-4" />
                Enviar recibos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Progreso del envío */}
      {loading && progressTotal !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enviando recibos"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-overlay">
            <div className="flex items-center gap-3">
              <LuLoader2 className="h-5 w-5 animate-spin text-primary-700" />
              <span className="text-base font-semibold text-stone-900">Enviando recibos…</span>
              <span className="cifras ml-auto text-sm text-stone-500">{pct}%</span>
            </div>

            <div
              className="mt-4 h-2 w-full overflow-hidden rounded-full bg-stone-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={progressTotal}
              aria-valuenow={progress ?? 0}
            >
              <div
                className="h-full rounded-full bg-primary-700 transition-[width] duration-300 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>

            <dl className="cifras mt-5 grid grid-cols-3 gap-3 border-t border-stone-100 pt-4 text-sm">
              <div>
                <dt className="text-xs text-stone-500">Procesados</dt>
                <dd className="mt-0.5 font-semibold text-stone-900">{progress} / {progressTotal}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-xs text-stone-500">
                  <LuCheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Enviados
                </dt>
                <dd className="mt-0.5 font-semibold text-emerald-700">{enviados}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-xs text-stone-500">
                  <LuXCircle className="h-3.5 w-3.5 text-red-600" /> Fallidos
                </dt>
                <dd className="mt-0.5 font-semibold text-red-700">{fallidos}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-stone-500">No cierres esta ventana hasta que termine el envío.</p>
          </div>
        </div>
      )}

      {/* Bitácora de errores */}
      {mostrarBitacora && bitacoraErrores.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bitacora-titulo"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-overlay">
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-5">
              <div className="flex items-start gap-3">
                <LuAlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
                <div>
                  <h2 id="bitacora-titulo" className="text-lg font-semibold text-stone-900">
                    Bitácora de errores
                  </h2>
                  <p className="text-sm text-stone-500">
                    {bitacoraErrores.length} empleado(s) con errores en el envío
                  </p>
                </div>
              </div>
              <button
                onClick={cerrarBitacora}
                className="rounded-md p-1.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
                aria-label="Cerrar bitácora"
              >
                <LuX className="h-5 w-5" />
              </button>
            </div>

            <ul className="flex-1 divide-y divide-stone-100 overflow-y-auto px-6">
              {bitacoraErrores.map((error, idx) => (
                <li key={idx} className="flex items-start gap-3 py-3">
                  <LuXCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="cifras font-medium text-stone-900">Empleado #{error.empleado}</span>
                      <span className="px-1.5 text-stone-300">·</span>
                      <span className="break-all text-stone-600">{error.correo}</span>
                    </p>
                    <p className="mt-0.5 text-sm text-red-700">{error.error}</p>
                    <p className="cifras mt-0.5 text-xs text-stone-400">
                      {new Date(error.fecha).toLocaleString('es-MX')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between gap-3 rounded-b-2xl border-t border-stone-200 bg-stone-50 px-6 py-4">
              <button
                onClick={descargarBitacoraCSV}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
              >
                <LuDownload className="h-4 w-4" />
                Descargar CSV
              </button>
              <button
                onClick={cerrarBitacora}
                className="rounded-lg bg-primary-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-800"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <Table
        data={resumen}
        columns={columns}
        loading={loading && progressTotal === null}
        emptyText="No hay periodos disponibles para enviar."
        accionesLabel="Envío"
        acciones={(row) => (
          <button
            onClick={() => setPorConfirmar(row)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary-700 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Enviar por correo los recibos del periodo ${row.PERIODO}`}
          >
            <LuMail className="h-3.5 w-3.5" />
            Enviar
          </button>
        )}
      />
    </div>
  );
}

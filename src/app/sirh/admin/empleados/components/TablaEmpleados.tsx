'use client';

import { useState, useEffect, useRef } from "react";
import { ImSpinner2 } from "react-icons/im";
import { FaRegFilePdf, FaEdit } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { LuStickyNote } from "react-icons/lu";
import { HiOutlineUpload } from "react-icons/hi";
import usePdf from "@/app/hooks/usePdf";
import useSendMail from "@/app/hooks/useSendMail";
import { Table, Column } from "@/app/sirh/shared/Table";

interface Empleado {
  EMPLEADO: number;
  NOMBRE: string;
  APPAT: string;
  APMAT: string;
  RFC: string;
  CURP: string;
  EMAIL: string;
}

interface Periodo {
  periodo: number;
  empleado: number;
  fechaPago: string;
  percepciones: string;
  prestaciones: string;
  deducciones: string;
  neto: string;
}

const columns: Column<Empleado>[] = [
  { 
    key: "EMPLEADO", 
    label: "#", 
    align: "center",
    render: (v, row, index) => (
      <span className="inline-flex items-center justify-center w-8 h-8 bg-[#6e1e2a] text-white rounded-full text-xs font-semibold">
        {(index || 0) + 1}
      </span>
    )
  },
  { key: "EMPLEADO", label: "Empleado" },
  { key: "NOMBRE", label: "Nombre", render: (v, row) => `${row.NOMBRE} ${row.APPAT} ${row.APMAT}` },
  { key: "RFC", label: "RFC" },
  { key: "CURP", label: "CURP" },
  { key: "EMAIL", label: "Correo" },
];

export const TablaEmpleados = ({ tipo: tipoProp = 1 }: { tipo?: number }) => {
  const [busqueda, setBusqueda] = useState<string>("");
  const [sortKey, setSortKey] = useState<keyof Empleado>("EMPLEADO");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState<Empleado | null>(null);
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [loadingPeriodos, setLoadingPeriodos] = useState<boolean>(false);
  const [tipo, setTipo] = useState<number>(tipoProp);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loadingEmpleados, setLoadingEmpleados] = useState<boolean>(false);
  const [empleadoEditar, setEmpleadoEditar] = useState<Empleado | null>(null);
  const [loadingEdit, setLoadingEdit] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { abrirPDF } = usePdf();
  const { sendMail } = useSendMail();

  // Fetch empleados cada vez que cambia el tipo

  const fetchEmpleados = async (tipo: number) => {
    setLoadingEmpleados(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}empleados/${tipo}`, { cache: "no-store" });
      const data = await res.json();
      setEmpleados(Array.isArray(data) ? data : []);
    } catch {
      setEmpleados([]);
    } finally {
      setLoadingEmpleados(false);
    }
  };

  useEffect(() => {
    fetchEmpleados(tipo);
    setEmpleadoSeleccionado(null);
    setPeriodos([]);
  }, [tipo]);

  const ordenar = (campo: keyof Empleado) => {
    if (campo === sortKey) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(campo);
      setSortOrder("asc");
    }
  };

  const termino = busqueda.trim().toLowerCase();
  const esNumeroEmpleado = /^\d+$/.test(termino);

  const empleadosFiltrados = empleados
    .filter((emp) => {
      if (!termino) return true;
      // Búsqueda numérica = número de empleado. Si se buscara también en RFC/CURP,
      // "941" coincidiría con cualquiera nacido en 1994-1 (p. ej. RFC XXXX941203).
      if (esNumeroEmpleado) return String(emp.EMPLEADO).startsWith(termino);
      const texto = [emp.EMPLEADO, emp.NOMBRE, emp.APPAT, emp.APMAT, emp.RFC, emp.CURP, emp.EMAIL]
        .map((v) => v ?? "")
        .join(" ")
        .toLowerCase();
      return texto.includes(termino);
    })
    .sort((a, b) => {
      const valorA = a[sortKey];
      const valorB = b[sortKey];
      if (typeof valorA === "number" && typeof valorB === "number") {
        return sortOrder === "asc" ? valorA - valorB : valorB - valorA;
      } else {
        return sortOrder === "asc"
          ? String(valorA).localeCompare(String(valorB))
          : String(valorB).localeCompare(String(valorA));
      }
    });

  const abrirModalPeriodos = async (emp: Empleado) => {
    setEmpleadoSeleccionado(emp);
    setLoadingPeriodos(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}nomina/recibos/${emp.EMPLEADO}/${tipo}`);
      const data = await res.json();
      setPeriodos(Array.isArray(data) ? data : []);
    } catch (error) {
      setPeriodos([]);
    } finally {
      setLoadingPeriodos(false);
    }
  };

  const openPdfHandler = async (empleado: number, periodo: number) => {
    setLoadingPeriodos(true);
    await abrirPDF(empleado, periodo, tipo);
    setLoadingPeriodos(false);
  };

  const sendEmailHandler = async (empleado: number, periodo: number, correo: string) => {
    setLoadingPeriodos(true);
    try {
      await sendMail(empleado, periodo, correo, tipo);
      // El hook useSendMail ya maneja los mensajes de éxito/error
    } catch (error) {
      // El hook ya maneja los errores, solo logueamos aquí
      console.error("Error inesperado:", error);
    } finally {
      setLoadingPeriodos(false);
    }
  };

  // Subir empleados
  const handleSubirEmpleados = () => {
    fileInputRef.current?.click();
  };

  const handleArchivoSeleccionado = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("archivo", file);

    setLoadingEmpleados(true);
    try {
      // Selecciona el endpoint según el tipo
      const endpoint =
        tipo === 1
          ? `${process.env.NEXT_PUBLIC_API_URL}upload/mnom01`
          : `${process.env.NEXT_PUBLIC_API_URL}upload/mnom01h`;

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Error al subir el archivo");
      alert("Archivo subido correctamente");
      fetchEmpleados(tipo); // Refrescar la lista de empleados
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}empleados/${tipo}`, { cache: "no-store" });
      const data = await res.json();
      setEmpleados(Array.isArray(data) ? data : []);
    } catch (error) {
      alert("No se pudo subir el archivo");
      console.error(error);
    } finally {
      setLoadingEmpleados(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Abrir modal de edición
  const abrirModalEdicion = (emp: Empleado) => {
    setEmpleadoEditar(emp);
  };

  // Actualizar empleado
  const handleActualizarEmpleado = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!empleadoEditar) return;

    setLoadingEdit(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}empleados/${tipo}/${empleadoEditar.EMPLEADO}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(empleadoEditar),
      });
      
      if (!response.ok) throw new Error("Error al actualizar el empleado");
      
      alert("Empleado actualizado correctamente");
      setEmpleadoEditar(null);
      fetchEmpleados(tipo); // Refrescar la lista
    } catch (error) {
      alert("No se pudo actualizar el empleado");
      console.error(error);
    } finally {
      setLoadingEdit(false);
    }
  };

  // Manejar cambios en el formulario de edición
  const handleCampoChange = (campo: keyof Empleado, valor: string | number) => {
    if (empleadoEditar) {
      setEmpleadoEditar({ ...empleadoEditar, [campo]: valor });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex justify-between items-center mt-6 mb-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Buscar empleado..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[#6e1e2a]"
          />
          <select
            value={tipo}
            onChange={e => setTipo(Number(e.target.value))}
            className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[#6e1e2a] bg-white"
          >
            <option value={1}>Nómina</option>
            <option value={2}>Honorarios</option>
          </select>
        </div>
        <div>
          <button
            className="text-xs flex items-center gap-2 bg-gradient-to-r from-[#6e1e2a] to-[#a8324a] hover:from-[#5b1823] hover:to-[#a8324a] text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-[#a8324a] focus:outline-none"
            onClick={handleSubirEmpleados}
            type="button"
          >
            <HiOutlineUpload className="w-5 h-5" />
            <span>Subir empleados</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleArchivoSeleccionado}
            accept=".csv,.xlsx,.xls"
          />
        </div>
      </div>

      <Table
        data={empleadosFiltrados}
        columns={columns}
        loading={loadingEmpleados}
        acciones={(emp) => (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => abrirModalEdicion(emp)}
              className="text-white bg-[#a8324a] hover:bg-[#8b2a3e] rounded-lg flex items-center justify-center p-2 text-xs"
              title="Editar empleado"
            >
              <FaEdit />
              <span className="ml-2">Editar</span>
            </button>
            <button
              onClick={() => abrirModalPeriodos(emp)}
              className="text-white bg-primary-900 hover:bg-primary-800 rounded-lg flex items-center justify-center p-2 text-xs"
            >
              <LuStickyNote />
              <span className="ml-2">Periodos</span>
            </button>
          </div>
        )}
      />

      {/* Modal de Periodos */}
      {empleadoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black/70 to-black/60 backdrop-blur-sm p-2 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[95vh] flex flex-col relative">
            {/* Header del modal */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex-1">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#6e1e2a] truncate">
                  Periodos de {empleadoSeleccionado.NOMBRE} {empleadoSeleccionado.APPAT}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  RFC: {empleadoSeleccionado.RFC} | Email: {empleadoSeleccionado.EMAIL}
                </p>
              </div>
              <button
                onClick={() => { setEmpleadoSeleccionado(null); setPeriodos([]); }}
                className="ml-4 bg-gray-100 hover:bg-gray-300 text-gray-800 rounded-full p-2 transition-colors flex-shrink-0"
                aria-label="Cerrar modal"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {loadingPeriodos ? (
                <div className="flex justify-center items-center h-full min-h-[200px] p-4 sm:p-6">
                  <div className="text-center">
                    <ImSpinner2 className="animate-spin text-4xl sm:text-5xl text-[#6e1e2a] mx-auto mb-4" />
                    <p className="text-gray-600">Cargando periodos...</p>
                  </div>
                </div>
              ) : (
                <>
                  {periodos.length > 0 ? (
                    <div className="p-4 sm:p-6">
                      {/* Vista para pantallas grandes */}
                      <div className="hidden lg:block">
                        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200">
                          <table className="min-w-full divide-y divide-gray-300 text-sm">
                            <thead className="bg-[#6e1e2a] text-white sticky top-0 z-10">
                              <tr>
                                <th className="px-4 py-3 text-left font-medium uppercase tracking-wider">Periodo</th>
                                <th className="px-4 py-3 text-left font-medium uppercase tracking-wider">Fecha Pago</th>
                                <th className="px-4 py-3 text-right font-medium uppercase tracking-wider">Percepciones</th>
                                <th className="px-4 py-3 text-right font-medium uppercase tracking-wider">Prestaciones</th>
                                <th className="px-4 py-3 text-right font-medium uppercase tracking-wider">Deducciones</th>
                                <th className="px-4 py-3 text-right font-medium uppercase tracking-wider">Neto</th>
                                <th className="px-4 py-3 text-center font-medium uppercase tracking-wider">Acciones</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {periodos.map((p) => (
                                <tr key={p.periodo} className="hover:bg-gray-50 transition-colors">
                                  <td className="px-4 py-3 font-medium text-gray-900">{p.periodo}</td>
                                  <td className="px-4 py-3 text-gray-700">{p.fechaPago}</td>
                                  <td className="px-4 py-3 text-right font-medium text-green-600">
                                    ${parseFloat(p.percepciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3 text-right font-medium text-blue-600">
                                    ${parseFloat(p.prestaciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3 text-right font-medium text-red-600">
                                    ${parseFloat(p.deducciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                                    ${parseFloat(p.neto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        onClick={() => { sendEmailHandler(p.empleado, p.periodo, empleadoSeleccionado.EMAIL) }}
                                        className="bg-[#6e1e2a] hover:bg-[#5b1823] text-white p-2 rounded-full transition-colors"
                                        title="Enviar por correo"
                                      >
                                        <MdOutlineEmail className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => { openPdfHandler(p.empleado, p.periodo) }}
                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors"
                                        title="Descargar PDF"
                                      >
                                        <FaRegFilePdf className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Vista para pantallas medianas y pequeñas (cards) */}
                      <div className="lg:hidden space-y-4">
                        {periodos.map((p) => (
                          <div key={p.periodo} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <span className="bg-[#6e1e2a] text-white px-3 py-1 rounded-full text-sm font-bold">
                                  Periodo {p.periodo}
                                </span>
                                <span className="text-sm text-gray-600">{p.fechaPago}</span>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => { sendEmailHandler(p.empleado, p.periodo, empleadoSeleccionado.EMAIL) }}
                                  className="bg-[#6e1e2a] hover:bg-[#5b1823] text-white p-2 rounded-full transition-colors"
                                  title="Enviar por correo"
                                >
                                  <MdOutlineEmail className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => { openPdfHandler(p.empleado, p.periodo) }}
                                  className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors"
                                  title="Descargar PDF"
                                >
                                  <FaRegFilePdf className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              <div className="bg-green-50 p-3 rounded-lg">
                                <p className="text-green-800 font-medium mb-1">Percepciones</p>
                                <p className="text-green-600 font-bold">
                                  ${parseFloat(p.percepciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                </p>
                              </div>
                              <div className="bg-blue-50 p-3 rounded-lg">
                                <p className="text-blue-800 font-medium mb-1">Prestaciones</p>
                                <p className="text-blue-600 font-bold">
                                  ${parseFloat(p.prestaciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                </p>
                              </div>
                              <div className="bg-red-50 p-3 rounded-lg">
                                <p className="text-red-800 font-medium mb-1">Deducciones</p>
                                <p className="text-red-600 font-bold">
                                  ${parseFloat(p.deducciones).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                </p>
                              </div>
                              <div className="bg-gray-50 p-3 rounded-lg border-2 border-gray-300">
                                <p className="text-gray-800 font-medium mb-1">Neto</p>
                                <p className="text-gray-900 font-bold text-lg">
                                  ${parseFloat(p.neto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full min-h-[200px] p-4 sm:p-6">
                      <div className="text-center">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-gray-500 text-lg font-medium">No se encontraron periodos</p>
                        <p className="text-gray-400 text-sm mt-1">Este empleado no tiene periodos registrados</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edición */}
      {empleadoEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black/70 to-black/60 backdrop-blur-sm p-2 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col relative">
            {/* Header del modal */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex-1">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#6e1e2a]">
                  Editar Empleado
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  #{empleadoEditar.EMPLEADO} - {empleadoEditar.NOMBRE} {empleadoEditar.APPAT}
                </p>
              </div>
              <button
                onClick={() => setEmpleadoEditar(null)}
                className="ml-4 bg-gray-100 hover:bg-gray-300 text-gray-800 rounded-full p-2 transition-colors flex-shrink-0"
                aria-label="Cerrar modal"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6">
              <form onSubmit={handleActualizarEmpleado} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nombre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={empleadoEditar.NOMBRE}
                      onChange={(e) => handleCampoChange("NOMBRE", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      required
                    />
                  </div>

                  {/* Apellido Paterno */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Apellido Paterno
                    </label>
                    <input
                      type="text"
                      value={empleadoEditar.APPAT}
                      onChange={(e) => handleCampoChange("APPAT", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      required
                    />
                  </div>

                  {/* Apellido Materno */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Apellido Materno
                    </label>
                    <input
                      type="text"
                      value={empleadoEditar.APMAT}
                      onChange={(e) => handleCampoChange("APMAT", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      required
                    />
                  </div>

                  {/* RFC */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      RFC
                    </label>
                    <input
                      type="text"
                      value={empleadoEditar.RFC}
                      onChange={(e) => handleCampoChange("RFC", e.target.value.toUpperCase())}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      maxLength={13}
                      required
                    />
                  </div>

                  {/* CURP */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CURP
                    </label>
                    <input
                      type="text"
                      value={empleadoEditar.CURP}
                      onChange={(e) => handleCampoChange("CURP", e.target.value.toUpperCase())}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      maxLength={18}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={empleadoEditar.EMAIL}
                      onChange={(e) => handleCampoChange("EMAIL", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6e1e2a]"
                      required
                    />
                  </div>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setEmpleadoEditar(null)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loadingEdit}
                    className="px-4 py-2 bg-[#6e1e2a] hover:bg-[#5b1823] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loadingEdit && <ImSpinner2 className="animate-spin" />}
                    {loadingEdit ? "Guardando..." : "Guardar Cambios"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
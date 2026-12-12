'use client';

import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

const maskValue = (val: string) => {
  if (!val) return "";
  if (val.length <= 4) return "****";
  return val.substring(0, 4) + "•".repeat(val.length - 4);
};

function DatoProtegido({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <dt className="text-xs font-medium text-stone-500">{etiqueta}</dt>
      <dd className="mt-1 flex items-center gap-1.5">
        <span className="cifras font-mono text-sm tracking-wide text-stone-900">
          {visible ? valor : maskValue(valor)}
        </span>
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          title={visible ? `Ocultar ${etiqueta}` : `Mostrar ${etiqueta}`}
          aria-label={visible ? `Ocultar ${etiqueta}` : `Mostrar ${etiqueta}`}
          aria-pressed={visible}
        >
          {visible ? <LuEyeOff className="h-4 w-4" /> : <LuEye className="h-4 w-4" />}
        </button>
      </dd>
    </div>
  );
}

export const FichaEmpleado = ({ empleado }: {
  empleado: {
    nombre: string;
    numero: number;
    rfc: string;
    curp: string;
  };
}) => {
  return (
    <section
      aria-label="Datos del empleado"
      className="w-full rounded-xl border border-stone-200 bg-white px-5 py-4 shadow-card"
    >
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-[minmax(0,2fr)_auto_auto_auto]">
        <div className="col-span-2 min-w-0 md:col-span-1">
          <dt className="text-xs font-medium text-stone-500">Empleado</dt>
          <dd className="mt-1 truncate text-sm font-medium capitalize text-stone-900">
            {empleado.nombre.toLowerCase()}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-stone-500">Número</dt>
          <dd className="cifras mt-1 text-sm text-stone-900">{empleado.numero}</dd>
        </div>
        <DatoProtegido etiqueta="RFC" valor={empleado.rfc} />
        <DatoProtegido etiqueta="CURP" valor={empleado.curp} />
      </dl>
    </section>
  );
};

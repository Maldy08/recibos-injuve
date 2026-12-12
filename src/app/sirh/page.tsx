import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import Link from "next/link";
import type { ComponentType } from "react";
import {
  LuUsers,
  LuReceipt,
  LuCalendarDays,
  LuBellRing,
  LuArrowRight,
  LuCheckCircle,
  LuTrendingUp,
  LuClock,
} from "react-icons/lu";

export const metadata = {
  title: 'INJUVE - Sistema Integral de Recursos Humanos',
  description: 'Panel Principal - Sistema de Recursos Humanos INJUVE',
};

interface Acceso {
  href: string;
  titulo: string;
  descripcion: string;
  icon: ComponentType<{ className?: string }>;
  soloAdmin?: boolean;
}

const ACCESOS: Acceso[] = [
  { href: "/sirh/recibos", titulo: "Mis recibos", descripcion: "Consultar recibos de nómina", icon: LuReceipt },
  { href: "/sirh/admin/empleados", titulo: "Empleados", descripcion: "Gestionar empleados", icon: LuUsers, soloAdmin: true },
  { href: "/sirh/admin/periodos", titulo: "Periodos", descripcion: "Administrar periodos", icon: LuCalendarDays, soloAdmin: true },
  { href: "/sirh/admin/bss", titulo: "BSS", descripcion: "Gestión de BSS", icon: LuBellRing, soloAdmin: true },
];

const NOVEDADES = [
  { icon: LuCheckCircle, titulo: "Sistema actualizado", texto: "Nueva interfaz responsiva implementada" },
  { icon: LuTrendingUp, titulo: "Mejoras de rendimiento", texto: "Carga más rápida de recibos y datos" },
  { icon: LuClock, titulo: "Próximamente", texto: "Notificaciones automáticas por email" },
];

const AYUDA = [
  {
    pregunta: "¿Cómo consultar mis recibos?",
    respuesta: "Ve a la sección “Recibos” → “Mis recibos” para consultar y descargar tus recibos de nómina.",
  },
  {
    pregunta: "Formatos disponibles",
    respuesta: "Puedes descargar tus recibos en formato PDF o recibirlos por correo electrónico.",
  },
  {
    pregunta: "Soporte técnico",
    respuesta: "Si tienes problemas, contacta al área de sistemas de INJUVE.",
  },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.admin === 1;
  const userName = (session?.user?.name || 'Usuario').toLowerCase();

  const fecha = new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const currentDate = fecha.charAt(0).toUpperCase() + fecha.slice(1);

  const accesos = ACCESOS.filter((a) => !a.soloAdmin || isAdmin);

  return (
    <div className="space-y-10">
      {/* Bienvenida */}
      <section className="superficie-oscura rounded-2xl bg-primary-700 px-6 py-7 text-white shadow-raised sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight lg:text-[28px]">
              ¡Bienvenido(a), <span className="capitalize">{userName}</span>!
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-primary-100">
              {isAdmin
                ? "Panel del Administrador de Recursos Humanos. Gestiona el personal, los recibos y controla los periodos vigentes."
                : "Consulta tus recibos de nómina, descarga tus comprobantes en PDF y mantente al día con tu información laboral."}
            </p>
          </div>
          <p className="flex-shrink-0 text-sm text-primary-200 md:text-right">{currentDate}</p>
        </div>
      </section>

      {/* Accesos rápidos */}
      <section aria-labelledby="accesos">
        <h2 id="accesos" className="mb-4 text-lg font-semibold text-stone-900">Accesos rápidos</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {accesos.map(({ href, titulo, descripcion, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-card transition-all duration-150 hover:border-primary-200 hover:shadow-raised"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700 transition-colors group-hover:bg-primary-100">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-stone-900">{titulo}</span>
                <span className="block text-sm text-stone-500">{descripcion}</span>
              </span>
              <LuArrowRight className="h-4 w-4 flex-shrink-0 text-stone-300 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-primary-700" />
            </Link>
          ))}
        </div>
      </section>

      {/* Información */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section aria-labelledby="novedades" className="rounded-xl border border-stone-200 bg-white p-6 shadow-card lg:col-span-2">
          <h2 id="novedades" className="text-base font-semibold text-stone-900">Novedades del sistema</h2>
          <ul className="mt-4 divide-y divide-stone-100">
            {NOVEDADES.map(({ icon: Icon, titulo, texto }) => (
              <li key={titulo} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <Icon className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 text-primary-600" />
                <div>
                  <p className="text-sm font-medium text-stone-900">{titulo}</p>
                  <p className="text-sm text-stone-500">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ayuda" className="rounded-xl border border-stone-200 bg-white p-6 shadow-card lg:col-span-3">
          <h2 id="ayuda" className="text-base font-semibold text-stone-900">Información útil</h2>
          <dl className="mt-4 divide-y divide-stone-100">
            {AYUDA.map(({ pregunta, respuesta }) => (
              <div key={pregunta} className="py-3 first:pt-0 last:pb-0">
                <dt className="text-sm font-medium text-stone-900">{pregunta}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-stone-600">{respuesta}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}

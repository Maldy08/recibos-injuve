"use client";

import { useState, useEffect, type ComponentType } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LuReceipt,
  LuBellRing,
  LuUsers,
  LuCalendarDays,
  LuBriefcase,
  LuLayers,
  LuFolderOpen,
  LuUserCog,
  LuDatabase,
  LuChevronDown,
  LuHome,
} from "react-icons/lu";
import { IoMenuOutline, IoCloseOutline } from "react-icons/io5";

interface SidebarProps {
  isAdmin?: boolean;
}

type Icono = ComponentType<{ className?: string }>;

const RUTAS_CATALOGOS = [
  "/sirh/admin/empleados",
  "/sirh/admin/puestos",
  "/sirh/admin/categorias",
  "/sirh/admin/usuarios",
  "/sirh/admin/catalogos",
];

const baseItem =
  "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150";
const itemInactivo = "text-white/70 hover:bg-white/[0.06] hover:text-white";
const itemActivo = "bg-white/10 text-white font-medium";

function NavLink({
  href,
  icon: Icon,
  label,
  activo,
  onNavigate,
  sub = false,
}: {
  href: string;
  icon?: Icono;
  label: string;
  activo: boolean;
  onNavigate: () => void;
  sub?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={activo ? "page" : undefined}
      className={`${baseItem} ${sub ? "py-2" : ""} ${activo ? itemActivo : itemInactivo}`}
    >
      {Icon && (
        <Icon
          className={`h-[18px] w-[18px] flex-shrink-0 transition-colors ${
            activo ? "text-secondary-300" : "text-white/50 group-hover:text-white/80"
          }`}
        />
      )}
      <span className="truncate">{label}</span>
    </Link>
  );
}

function NavGroup({
  icon: Icon,
  label,
  abierto,
  activo,
  onToggle,
  children,
}: {
  icon: Icono;
  label: string;
  abierto: boolean;
  activo: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={abierto}
        className={`${baseItem} justify-between ${activo ? "text-white font-medium" : itemInactivo}`}
      >
        <span className="flex items-center gap-3">
          <Icon
            className={`h-[18px] w-[18px] flex-shrink-0 ${
              activo ? "text-secondary-300" : "text-white/50 group-hover:text-white/80"
            }`}
          />
          {label}
        </span>
        <LuChevronDown
          className={`h-4 w-4 text-white/40 transition-transform duration-200 ${abierto ? "rotate-180" : ""}`}
        />
      </button>
      {abierto && (
        <div className="ml-[21px] mt-1 space-y-0.5 border-l border-white/10 pl-3">{children}</div>
      )}
    </div>
  );
}

export const Sidebar = ({ isAdmin }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [catalogosSubmenuOpen, setCatalogosSubmenuOpen] = useState(false);
  const pathname = usePathname();

  const enRecibos = pathname.includes("/sirh/recibos");
  const enCatalogos = RUTAS_CATALOGOS.some((ruta) => pathname.includes(ruta));

  // Auto-abrir submenús según la ruta actual
  useEffect(() => {
    if (enRecibos) setSubmenuOpen(true);
    if (enCatalogos) setCatalogosSubmenuOpen(true);
  }, [enRecibos, enCatalogos]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Cerrar sidebar al hacer clic en un enlace (solo móvil)
  const handleLinkClick = () => {
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Overlay para móviles */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-primary-950/60 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Botón hamburguesa */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="superficie-oscura fixed left-3 top-3 z-50 rounded-lg p-2 text-white transition-colors duration-150 hover:bg-white/10 lg:hidden"
          aria-label="Abrir menú"
        >
          <IoMenuOutline className="h-6 w-6" />
        </button>
      )}

      <aside
        className={`superficie-oscura fixed left-0 top-0 z-40 h-full w-64 transform bg-primary-950 text-white transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0 shadow-overlay" : "-translate-x-full"
        } lg:relative lg:translate-x-0`}
        aria-label="Menú principal"
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-5">
            <Link href="/sirh" onClick={handleLinkClick} aria-label="Ir al inicio">
              <Image
                src="/assets/logo.png"
                alt="Gobierno de Baja California · Instituto de la Juventud"
                width={196}
                height={49}
                priority
                className="h-auto w-[196px] object-contain"
              />
            </Link>
            {isOpen && (
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white lg:hidden"
                aria-label="Cerrar menú"
              >
                <IoCloseOutline className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Navegación */}
          <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
            <div className="space-y-0.5">
              <NavLink
                href="/sirh"
                icon={LuHome}
                label="Inicio"
                activo={pathname === "/sirh"}
                onNavigate={handleLinkClick}
              />
              <NavGroup
                icon={LuReceipt}
                label="Recibos"
                abierto={submenuOpen}
                activo={enRecibos}
                onToggle={() => setSubmenuOpen(!submenuOpen)}
              >
                <NavLink
                  sub
                  href="/sirh/recibos"
                  label="Mis recibos"
                  activo={pathname === "/sirh/recibos"}
                  onNavigate={handleLinkClick}
                />
              </NavGroup>
            </div>

            {isAdmin && (
              <div>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/40">
                  Administración
                </p>
                <div className="space-y-0.5">
                  <NavGroup
                    icon={LuFolderOpen}
                    label="Catálogos"
                    abierto={catalogosSubmenuOpen}
                    activo={enCatalogos}
                    onToggle={() => setCatalogosSubmenuOpen(!catalogosSubmenuOpen)}
                  >
                    <NavLink sub href="/sirh/admin/empleados" icon={LuUsers} label="Empleados" activo={pathname === "/sirh/admin/empleados"} onNavigate={handleLinkClick} />
                    <NavLink sub href="/sirh/admin/puestos" icon={LuBriefcase} label="Puestos" activo={pathname === "/sirh/admin/puestos"} onNavigate={handleLinkClick} />
                    <NavLink sub href="/sirh/admin/categorias" icon={LuLayers} label="Categorías" activo={pathname === "/sirh/admin/categorias"} onNavigate={handleLinkClick} />
                    <NavLink sub href="/sirh/admin/catalogos" icon={LuFolderOpen} label="Catálogos de nómina" activo={pathname === "/sirh/admin/catalogos"} onNavigate={handleLinkClick} />
                    <NavLink sub href="/sirh/admin/usuarios" icon={LuUserCog} label="Usuarios" activo={pathname === "/sirh/admin/usuarios"} onNavigate={handleLinkClick} />
                  </NavGroup>
                  <NavLink href="/sirh/admin/bss" icon={LuBellRing} label="BSS" activo={pathname === "/sirh/admin/bss"} onNavigate={handleLinkClick} />
                  <NavLink href="/sirh/admin/periodos" icon={LuCalendarDays} label="Periodos" activo={pathname === "/sirh/admin/periodos"} onNavigate={handleLinkClick} />
                  <NavLink href="/sirh/admin/respaldos" icon={LuDatabase} label="Respaldos" activo={pathname === "/sirh/admin/respaldos"} onNavigate={handleLinkClick} />
                </div>
              </div>
            )}
          </nav>

          {/* Pie */}
          <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-white/[0.45]">
            <span>© {new Date().getFullYear()} INJUVE BC</span>
            <span className="cifras">v2.0.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};

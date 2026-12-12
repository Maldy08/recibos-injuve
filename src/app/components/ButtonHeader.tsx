'use client';

import { useState, useRef, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { LuChevronDown, LuLogOut } from 'react-icons/lu';

interface ButtonHeaderProps {
  user: string;
}

const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

export const ButtonHeader = ({ user }: ButtonHeaderProps) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cierra el menú con clic fuera o con Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div className="relative flex-shrink-0" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-lg py-1.5 pl-1.5 pr-2.5 text-sm text-white transition-colors duration-150 hover:bg-white/10"
      >
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/[0.15] text-xs font-semibold tracking-wide">
          {iniciales(user)}
        </span>
        <span className="hidden max-w-[220px] truncate font-medium capitalize sm:inline">
          {user.toLowerCase()}
        </span>
        <LuChevronDown
          className={`h-4 w-4 flex-shrink-0 text-white/60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-openmodal absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-800 shadow-overlay"
        >
          <div className="border-b border-stone-100 px-4 py-3">
            <p className="text-xs text-stone-500">Sesión iniciada como</p>
            <p className="truncate text-sm font-medium capitalize text-stone-900">{user.toLowerCase()}</p>
          </div>
          <button
            role="menuitem"
            onClick={() => signOut({ callbackUrl: '/logout' })}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-primary-700 transition-colors duration-150 hover:bg-primary-50"
          >
            <LuLogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

import Image from "next/image";
import Link from "next/link";

export default function LogoutPage() {
  return (
    <main className="superficie-oscura flex min-h-[100dvh] flex-col items-center justify-center bg-primary-950 px-5 py-10">
      <Image
        src="/assets/logo.png"
        alt="Gobierno de Baja California · Instituto de la Juventud"
        width={280}
        height={61}
        priority
        className="mb-10 h-auto w-[280px]"
      />
      <div className="w-full max-w-[400px] rounded-2xl bg-white p-8 text-center shadow-overlay">
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">Sesión cerrada</h1>
        <p className="mt-2 text-sm text-stone-500">Has cerrado sesión exitosamente.</p>
        <Link
          href="/login"
          className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}

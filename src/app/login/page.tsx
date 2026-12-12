import Image from "next/image"
import { FormLogin } from "./FormLogin";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";


export const metadata = {
  title: 'INJUVE - Sistema Integral de Recursos Humanos',
  description: 'Inicio de sesión para el Sistema Integral de Recursos Humanos',
  keywords: ['INJUVE', 'Recursos Humanos', 'Inicio de sesión', 'Sistema Integral'],
};


export default async function LoginPage() {

    const session = await getServerSession(authOptions);
    if( session ) {
      redirect('/sirh/recibos')
    }

    const sistema = process.env.NOMBRE_SISTEMA;

    return (
        <main className="superficie-oscura flex min-h-[100dvh] flex-col bg-primary-950">
            <div className="flex flex-1 flex-col items-center justify-center px-5 py-10">
                <Image
                    src="/assets/logo.png"
                    alt="Gobierno de Baja California · Instituto de la Juventud"
                    width={360}
                    height={78}
                    priority
                    className="mb-10 h-auto w-[280px] sm:w-[360px]"
                />
                <FormLogin titulo={ sistema || 'Sistema Integral de Recursos Humanos' } />
            </div>
            <p className="px-5 pb-6 text-center text-xs text-white/40">
                Instituto de la Juventud del Estado de Baja California
            </p>
        </main>
    );
}

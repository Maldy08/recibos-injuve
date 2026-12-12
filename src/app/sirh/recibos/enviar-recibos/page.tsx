
import TablaEnviarRecibos from "./components/TablaEnviarRecibos";

interface ResumenRecibo {
    PERIODO: number;
    FECHAPAGO: string;
    PERCEPCIONES: number;
    DEDUCCIONES: number;
    NETO: number;
}

export const metadata = {
  title: 'INJUVE - Sistema Integral de Recursos Humanos -  Enviar Recibos de Nómina',
  keywords: ['INJUVE', 'Recibos de Nómina', 'Enviar Recibos', 'Sistema Integral de Recursos Humanos'],
  description: 'Enviar Recibos de Nómina',
};

export default async function EnviarRecibosPage() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}nomina/resumen/1`, {
        cache: "no-store",
    });
    const data = await res.json();
    const resumen: ResumenRecibo[] = Array.isArray(data) ? data : [data];

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Enviar recibos de nómina</h1>
                <p className="mt-1 max-w-2xl text-sm text-stone-500">
                    Elige un periodo para enviar por correo el recibo a cada empleado. Antes de enviar se te pedirá confirmar.
                </p>
            </header>

            <TablaEnviarRecibos resumen={resumen} />
        </div>
    );
}
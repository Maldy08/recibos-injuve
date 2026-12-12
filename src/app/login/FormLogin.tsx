'use client';

import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import { LuAlertCircle, LuEye, LuEyeOff, LuLoader2, LuX } from "react-icons/lu";

interface Props {
    titulo: string;
}

const inputClass =
    "block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-[15px] text-stone-900 " +
    "placeholder:text-stone-400 transition-colors " +
    "focus:border-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-100";

export const FormLogin = ({ titulo }: Props) => {

    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formValues, setFormValues] = useState({
        usuario: "",
        password: ""
    });
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);
    const [verPassword, setVerPassword] = useState(false);

    const searchParams = useSearchParams();
    const rawCallback = searchParams.get("callbackUrl");
    const callbackUrl = rawCallback && rawCallback !== "undefined" ? rawCallback : "/sirh";

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            setOpen(false);

            const res = await signIn("credentials", {
                redirect: false,
                usuario: formValues.usuario,
                password: formValues.password,
                callbackUrl
            });

            setLoading(false);

            if (res?.ok && res.url) {
                router.push(res.url);
                router.refresh();
            } else {
                setFormValues((prev) => ({ ...prev, password: "" }));
                setError("Usuario o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.");
                setOpen(true)
            }
        } catch (error: any) {
            setLoading(false);
            setError("No fue posible conectar con el servidor. Inténtalo de nuevo en unos minutos.");
            setOpen(true);
            console.error(error)
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormValues({ ...formValues, [name]: value });
    };

    return (
        <div className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-overlay sm:p-8">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">
                {titulo}
            </h1>
            <p className="mt-1 text-sm text-stone-500">Inicia sesión para consultar tus recibos.</p>

            {open && (
                <div
                    className="animate-openmodal mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                    role="alert"
                >
                    <LuAlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span className="flex-1">{error}</span>
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="-m-1 rounded p-1 text-red-500 transition-colors hover:text-red-800"
                        aria-label="Cerrar alerta"
                    >
                        <LuX className="h-4 w-4" />
                    </button>
                </div>
            )}

            <form className="mt-6 space-y-5" onSubmit={onSubmit}>
                <div>
                    <label htmlFor="usuario" className="mb-1.5 block text-sm font-medium text-stone-700">Usuario</label>
                    <input
                        value={formValues.usuario}
                        onChange={handleChange}
                        type="text"
                        name="usuario"
                        id="usuario"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        className={inputClass}
                        placeholder="Ingresa tu usuario"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-stone-700">Contraseña</label>
                    <div className="relative">
                        <input
                            value={formValues.password}
                            onChange={handleChange}
                            type={verPassword ? "text" : "password"}
                            name="password"
                            id="password"
                            autoComplete="current-password"
                            className={`${inputClass} pr-11`}
                            placeholder="Ingresa tu contraseña"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setVerPassword(!verPassword)}
                            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-stone-400 transition-colors hover:text-stone-700"
                            aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            aria-pressed={verPassword}
                        >
                            {verPassword ? <LuEyeOff className="h-4 w-4" /> : <LuEye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <button
                    disabled={loading}
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-card transition-colors hover:bg-primary-800 active:bg-primary-900 disabled:cursor-wait disabled:opacity-70"
                >
                    {loading && <LuLoader2 className="h-4 w-4 animate-spin" />}
                    {loading ? "Verificando…" : "Iniciar sesión"}
                </button>
            </form>
        </div>
    );
}

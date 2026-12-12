import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { ButtonHeader } from ".";

export const Header = async () => {
  const session = await getServerSession(authOptions);
  const user = [session?.user?.name, session?.user?.appat, session?.user?.apmat]
    .filter(Boolean)
    .join(" ");

  return (
    <header className="superficie-oscura fixed left-0 top-0 z-20 h-16 w-full border-b border-black/10 bg-primary-700 lg:left-64 lg:w-[calc(100%-16rem)]">
      <div className="flex h-full items-center justify-between gap-3 pl-16 pr-4 lg:px-8">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-tight text-white">
            <span className="sm:hidden">SIRH</span>
            <span className="hidden sm:inline">Sistema Integral de Recursos Humanos</span>
          </p>
          <p className="hidden truncate text-xs leading-tight text-primary-200 md:block">
            Instituto de la Juventud del Estado de Baja California
          </p>
        </div>

        <ButtonHeader user={user || "Usuario"} />
      </div>
    </header>
  );
};

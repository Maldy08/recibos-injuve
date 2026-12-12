import { LuLoader2 } from "react-icons/lu";

export default function Loading() {
  return (
    <div className="flex h-64 items-center justify-center gap-2.5 text-sm text-stone-500" role="status">
      <LuLoader2 className="h-5 w-5 animate-spin text-primary-700" />
      Cargando información…
    </div>
  );
}

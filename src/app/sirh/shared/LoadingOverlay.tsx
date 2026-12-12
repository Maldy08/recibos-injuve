import { LuLoader2 } from "react-icons/lu";

interface LoadingOverlayProps {
  text?: string;
}

export default function LoadingOverlay({ text = "Cargando..." }: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/40 p-4" role="status">
      <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-overlay">
        <LuLoader2 className="h-5 w-5 animate-spin text-primary-700" />
        <span className="text-sm font-medium text-stone-800">{text}</span>
      </div>
    </div>
  );
}

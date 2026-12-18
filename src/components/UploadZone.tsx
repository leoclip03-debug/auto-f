import { UploadCloud } from 'lucide-react';

interface EmptyStateProps {
  onUploadClick: () => void;
  fileName: string | null;
}

export default function UploadZone({ onUploadClick, fileName }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="animate-float-slow flex h-24 w-24 items-center justify-center rounded-3xl border border-neon-purple/40 bg-night-800 shadow-neon">
        <UploadCloud className="h-11 w-11 text-neon-violet" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          {fileName ? '¡Video cargado!' : 'Sube tu video'}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
          {fileName
            ? 'Pulsa reproducir y elige efectos en el panel izquierdo para verlos en vivo.'
            : 'Selecciona un archivo MP4 o WebM desde tu computadora para aplicar efectos automáticos en tiempo real.'}
        </p>
      </div>
      <button
        onClick={onUploadClick}
        className="rounded-xl bg-gradient-to-r from-neon-purple to-neon-blue px-8 py-3.5 font-display text-base font-semibold text-white shadow-neon transition hover:scale-[1.03] hover:shadow-neon"
      >
        Subir archivo de video
      </button>
      <p className="text-xs text-gray-600">Formatos aceptados: MP4, WebM · Todo en tu navegador</p>
    </div>
  );
}

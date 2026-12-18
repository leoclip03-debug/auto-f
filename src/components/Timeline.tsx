import { Film, Sparkles, Video, Trash2 } from 'lucide-react';
import { FILTERS, OVERLAYS, type FilterId, type OverlayId } from '../fx/definitions';
import { vfxColor, vfxLabel, type VfxMark } from '../fx/vfx';

interface TimelineProps {
  hasVideo: boolean;
  videoName: string;
  duration: number;
  currentTime: number;
  activeFilter: FilterId;
  activeOverlay: OverlayId;
  vfxMarks: VfxMark[];
  onClearVfx: () => void;
  onSelectVfxMark: (id: number) => void;
  selectedVfxMarkId: number | null;
}

function effectLabel(id: FilterId | OverlayId): string {
  return [...FILTERS, ...OVERLAYS].find((d) => d.id === id)?.label ?? id;
}

export default function Timeline({
  hasVideo,
  videoName,
  duration,
  currentTime,
  activeFilter,
  activeOverlay,
  vfxMarks,
  onClearVfx,
  onSelectVfxMark,
  selectedVfxMarkId,
}: TimelineProps) {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const playheadLeft = `${progress}%`;

  return (
    <div className="border-t border-night-700 bg-night-900/80 px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
          <Video className="h-3.5 w-3.5 text-neon-blue" /> Línea de tiempo
        </h3>
        <div className="flex items-center gap-3">
          {vfxMarks.length > 0 && (
            <button
              onClick={onClearVfx}
              className="flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-950/40 px-2.5 py-1 text-[11px] font-medium text-red-300 transition hover:border-red-400 hover:text-red-200"
            >
              <Trash2 className="h-3 w-3" />
              Limpiar marcas VFX ({vfxMarks.length})
            </button>
          )}
          {hasVideo && (
            <span className="font-mono text-[11px] text-gray-500">
              {videoName.length > 28 ? `…${videoName.slice(-26)}` : videoName}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        {/* Pista de video */}
        <div className="relative h-10 overflow-hidden rounded-md border border-night-600 bg-night-800">
          {hasVideo ? (
            <div className="flex h-full items-center gap-2 overflow-hidden bg-gradient-to-r from-night-700 via-night-600 to-night-700 px-3">
              <Film className="h-4 w-4 flex-shrink-0 text-neon-cyan" />
              <span className="text-xs font-medium text-gray-200">Pista de video</span>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-600">
              Sube un video para comenzar
            </div>
          )}
          {hasVideo && (
            <div
              className="absolute inset-y-0 left-0 bg-neon-purple/25"
              style={{ width: playheadLeft }}
            />
          )}
          {hasVideo && (
            <div
              className="absolute inset-y-0 w-0.5 bg-neon-violet shadow-neon-sm"
              style={{ left: playheadLeft }}
            />
          )}
        </div>

        {/* Pista de efecto activo */}
        <div className="relative h-8 overflow-hidden rounded-md border border-night-600 bg-night-850">
          {hasVideo ? (
            <div className="flex h-full items-center gap-2 px-3">
              <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-neon-pink" />
              <span className="truncate text-xs text-gray-300">
                Efecto: {effectLabel(activeFilter)}
                {(activeFilter !== 'none' || activeOverlay !== 'none') && ' + '}
                {activeOverlay !== 'none' && effectLabel(activeOverlay)}
              </span>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-[11px] text-gray-600">
              Sin efectos
            </div>
          )}
        </div>

        {/* Pista VFX */}
        <div className="relative h-8 overflow-hidden rounded-md border border-night-600 bg-night-850">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-500">
            VFX
          </span>
          {duration > 0 &&
            vfxMarks.map((m) => {
              const left = `${Math.min(100, (m.time / duration) * 100)}%`;
              const selected = m.id === selectedVfxMarkId;
              return (
                <button
                  key={m.id}
                  title={`${vfxLabel(m.vfx)} @ ${m.time.toFixed(2)}s — clic para seleccionar, Supr para borrar`}
                  onClick={() => onSelectVfxMark(m.id)}
                  className={`absolute top-1 h-6 w-3 -translate-x-1/2 rounded-sm transition ${
                    selected ? 'ring-2 ring-white' : 'hover:scale-y-110'
                  }`}
                  style={{ left, backgroundColor: vfxColor(m.vfx) }}
                />
              );
            })}
          {vfxMarks.length === 0 && (
            <span className="absolute left-12 top-1/2 -translate-y-1/2 text-[11px] text-gray-600">
              {hasVideo
                ? 'Selecciona un efecto VFX y haz clic en el video para marcarlo aquí'
                : 'Sin marcas VFX'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

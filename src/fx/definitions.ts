export interface FilterDef {
  id: string;
  label: string;
  hint: string;
}

export interface OverlayDef {
  id: string;
  label: string;
  hint: string;
}

export const FILTERS: FilterDef[] = [
  { id: 'none', label: 'Normal', hint: 'Sin filtro' },
  { id: 'cinematic', label: 'Cine Dramático', hint: 'Contraste frío de cine' },
  { id: 'cyberpunk', label: 'Cyberpunk Neón', hint: 'Magentas y cianes eléctricos' },
  { id: 'noir', label: 'Blanco y Negro Intenso', hint: 'Alto contraste monocromo' },
  { id: 'vhs', label: 'Retro VHS', hint: 'Analógico con distorsión' },
];

export const OVERLAYS: OverlayDef[] = [
  { id: 'none', label: 'Ninguno', hint: 'Sin efecto animado' },
  { id: 'sparkles', label: 'Destellos', hint: 'Partículas brillantes flotando' },
  { id: 'matrix', label: 'Lluvia Matrix', hint: 'Lluvia digital de caracteres' },
  { id: 'shake', label: 'Temblor de Cámara', hint: 'Sacudida al ritmo' },
  { id: 'zoom', label: 'Zoom Dinámico', hint: 'Zoom suave que respira' },
];

export type FilterId = (typeof FILTERS)[number]['id'];
export type OverlayId = (typeof OVERLAYS)[number]['id'];

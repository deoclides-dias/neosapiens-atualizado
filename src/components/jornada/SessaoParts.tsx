// src/components/jornada/SessaoParts.tsx
// Peças usadas nas sessões guiadas e na Visita ao Palácio:
// a escala de 0 a 10 e o cartão com o Palácio que a pessoa escreveu no Dia 7.

import { Castle, DoorClosed } from 'lucide-react';
import { PalacioNota, PORTAS } from '../../lib/jornada';

export function Scale({ value, onChange, low, high }: { value: number | null; onChange: (n: number) => void; low: string; high: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            style={value === n ? { background: '#7c3aed', color: '#fff', borderColor: '#7c3aed' } : undefined}
            className={`h-11 rounded-lg text-sm font-semibold border transition-colors ${
              value === n ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-800 border-gray-200 hover:border-purple-300'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>0 · {low}</span>
        <span>{high} · 10</span>
      </div>
    </div>
  );
}

export function PalacioCard({ nota, titulo }: { nota: PalacioNota; titulo: string }) {
  const portas = PORTAS.filter((p) => nota.portas[p.key]);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <div className="flex items-center gap-2">
        <Castle className="w-5 h-5 text-indigo-700" aria-hidden="true" />
        <h3 className="m-0 text-sm font-bold text-gray-900">{titulo}</h3>
      </div>
      {nota.texto && <p className="m-0 text-[15px] leading-relaxed text-gray-800 whitespace-pre-line">{nota.texto}</p>}
      {portas.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
          {portas.map((p) => (
            <li key={p.key} className="flex items-start gap-2 text-sm text-gray-800">
              <DoorClosed className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{p.nome}:</strong> {nota.portas[p.key]}
              </span>
            </li>
          ))}
        </ul>
      )}
      {nota.sala && (
        <p className="m-0 text-sm text-indigo-900">
          <strong>A primeira sala de guardar:</strong> {nota.sala}
        </p>
      )}
    </div>
  );
}

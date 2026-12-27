import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Product } from '../types/pos';
import { sortFavoritesFirst } from '../utils/posLogic';

/** 4 filas de 5 columnas (la rejilla más ancha del POS). */
const MAX_FEATURED = 20;

interface FeaturedProductsModalProps {
  products: Product[];
  onSave: (orderedIds: string[]) => void;
  onClose: () => void;
}

export function FeaturedProductsModal({ products, onSave, onClose }: FeaturedProductsModalProps) {
  const sellable = products.filter((p) => !p.hideInPos);
  const [ids, setIds] = useState<string[]>(() =>
    sortFavoritesFirst(sellable).filter((p) => p.isFavorite).map((p) => p.id)
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selected = ids.flatMap((id) => sellable.find((p) => p.id === id) ?? []);
  const q = search.trim().toLowerCase();
  const others = sellable.filter(
    (p) => !ids.includes(p.id) && (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
  );

  const move = (index: number, step: number) => {
    const next = selected.map((p) => p.id);
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setIds(next);
  };

  const iconButton = 'p-1.5 rounded-md bg-[#F1EFEA] hover:bg-[#E7E4DC] disabled:opacity-30 cursor-pointer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="featured-title"
      className="fixed inset-0 z-50 bg-[#18181B]/50 flex items-center justify-center p-3"
    >
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-3.5 border-b border-[#E5E2DC] flex items-center justify-between gap-3">
          <h2 id="featured-title" className="text-base font-bold text-[#18181B]">
            Primeros productos del POS ({selected.length}/{MAX_FEATURED})
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className={iconButton}>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-3 space-y-4">
          {selected.length === 0 ? (
            <p className="text-sm text-[#57534E]">Agrega productos desde la lista de abajo.</p>
          ) : (
            <ol className="space-y-1.5">
              {selected.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2 text-sm">
                  <span className="w-6 text-right font-bold tabular-nums">{i + 1}.</span>
                  <span className="flex-1 min-w-0 truncate">{p.name}</span>
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Subir ${p.name}`} className={iconButton}>
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button type="button" disabled={i === selected.length - 1} onClick={() => move(i, 1)} aria-label={`Bajar ${p.name}`} className={iconButton}>
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => setIds(ids.filter((id) => id !== p.id))} aria-label={`Quitar ${p.name}`} className={iconButton}>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="border-t border-[#E5E2DC] pt-3 space-y-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto para agregar"
              aria-label="Buscar producto para agregar"
              className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#C2410C]"
            />
            {selected.length >= MAX_FEATURED ? (
              <p className="text-xs text-[#57534E]">Lista completa. Quita uno para agregar otro.</p>
            ) : (
              others.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIds([...selected.map((s) => s.id), p.id])}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-[#FFF3EC] cursor-pointer"
                >
                  + {p.name}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#E5E2DC] flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold bg-[#F1EFEA] rounded-lg cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave(selected.map((p) => p.id))}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg cursor-pointer"
          >
            Guardar orden
          </button>
        </div>
      </div>
    </div>
  );
}

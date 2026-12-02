import { useEffect, useRef } from 'react';
import { Printer, X } from 'lucide-react';
import { ARCHETYPE_GUIDES, CHECKLIST_3_SECONDS, GOLDEN_RULES } from '../data/reference';

interface CheatSheetDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CheatSheetDialog({ open, onClose }: CheatSheetDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    dialog.addEventListener('close', handleClose);

    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  return (
    <dialog ref={dialogRef} aria-labelledby="cheat-sheet-title" {...({ closedby: 'any' } as Record<string, string>)}>
      <div style={{ padding: '1.25rem 1.4rem', overflowY: 'auto', maxHeight: 'calc(100dvh - 2.5rem)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h1 id="cheat-sheet-title" style={{ margin: 0, fontSize: '1.2rem' }}>
              Anexo A: Hoja Resumen “Build Order Diamante” (Tu Mesa)
            </h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Sin ciegas forzadas · Tope S/ 0.10–0.30 · Pilas asimétricas (S/ 4–10 vs S/ 50–100+).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }} className="no-print">
            <button type="button" className="icon-btn" onClick={() => window.print()}>
              <Printer size={15} />
              Imprimir
            </button>
            <button type="button" className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Cerrar hoja resumen" autoFocus>
              <X size={16} />
              Cerrar
            </button>
          </div>
        </div>

        <section style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '0.95rem', color: 'var(--accent-gold)', marginBottom: '0.5rem' }}>
            Las 5 Reglas de Oro Adaptadas a tu Mesa
          </h2>
          <div style={{ display: 'grid', gap: '0.45rem' }}>
            {GOLDEN_RULES.map((rule) => (
              <div
                key={rule.num}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '0.55rem 0.75rem',
                  fontSize: '0.85rem',
                }}
              >
                <strong>
                  {rule.num}. {rule.title}:
                </strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>{rule.summary}</span>
              </div>
            ))}
          </div>
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.9rem', marginBottom: '1rem' }}>
          <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.85rem' }}>
            <h2 style={{ fontSize: '0.92rem', color: 'var(--accent-diamond)', marginTop: 0 }}>
              Matemática y Pilas (3 Segundos)
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.3rem' }}>
              <li><strong>Con efectivo detrás:</strong> Outs × 2 · <strong>All-in Flop (cortos):</strong> Outs × 4</li>
              <li><strong>1/3 pozo:</strong> necesitas 20% · <strong>1/2 pozo:</strong> 25%</li>
              <li><strong>3/4 pozo:</strong> necesitas 30% · <strong>1 pozo:</strong> 33%</li>
              <li><strong>vs. 1 o varios S/ 4–10:</strong> cartas altas, 0 faroles</li>
              <li><strong>vs. S/ 50–100+:</strong> busca sets/nuts, cuida tu caja</li>
            </ul>
          </section>

          <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.85rem' }}>
            <h2 style={{ fontSize: '0.92rem', color: 'var(--accent-emerald)', marginTop: 0 }}>
              Ajuste por Tipo de Amigo
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.35rem' }}>
              {ARCHETYPE_GUIDES.map((a) => (
                <li key={a.name}>
                  <strong style={{ color: 'var(--text-primary)' }}>{a.name}:</strong> {a.exploit}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.35)', borderRadius: '10px', padding: '0.85rem' }}>
          <h2 style={{ fontSize: '0.92rem', color: '#fca5a5', marginTop: 0 }}>
            Checklist de 3 Segundos Antes de Poner Efectivo
          </h2>
          <ol style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.84rem', display: 'grid', gap: '0.35rem' }}>
            {CHECKLIST_3_SECONDS.map((item) => (
              <li key={item.step}>
                <strong>{item.question}</strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>{item.detail}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </dialog>
  );
}

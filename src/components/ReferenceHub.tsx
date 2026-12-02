import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import {
  ARCHETYPE_GUIDES,
  CHECKLIST_3_SECONDS,
  GLOSSARY,
  GOLDEN_RULES,
  STUDY_PLAN,
} from '../data/reference';

export function ReferenceHub() {
  const [subTab, setSubTab] = useState<'summary' | 'glossary' | 'plan'>('summary');
  const [query, setQuery] = useState('');

  const filteredGlossary = GLOSSARY.filter((entry) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.term.toLowerCase().includes(q) || entry.definition.toLowerCase().includes(q)
    );
  });

  return (
    <section className="panel" aria-labelledby="ref-title">
      <div className="panel-header">
        <div>
          <h1 id="ref-title" className="panel-title">
            <BookOpen size={20} color="var(--accent-diamond)" />
            Manual Diamante (Edición Soles y Pilas Asimétricas)
          </h1>
          <p className="panel-subtitle">
            Sin ciegas forzadas · Tope S/ 0.10–0.30 · Pilas cortas (S/ 4–10) vs. profundas (S/ 50–100+).
          </p>
        </div>
      </div>

      <div className="segmented" role="tablist" style={{ marginBottom: '1rem' }}>
        <button type="button" className={`seg-btn ${subTab === 'summary' ? 'active' : ''}`} onClick={() => setSubTab('summary')}>
          Anexo A: Hoja Resumen
        </button>
        <button type="button" className={`seg-btn ${subTab === 'glossary' ? 'active' : ''}`} onClick={() => setSubTab('glossary')}>
          Anexo B: Glosario A–Z ({GLOSSARY.length})
        </button>
        <button type="button" className={`seg-btn ${subTab === 'plan' ? 'active' : ''}`} onClick={() => setSubTab('plan')}>
          Plan de Estudio (10–15h)
        </button>
      </div>

      {subTab === 'summary' && (
        <div style={{ display: 'grid', gap: '1.1rem' }}>
          <div>
            <h2 style={{ fontSize: '1rem', color: 'var(--accent-gold)', marginTop: 0 }}>
              Las 5 Reglas de Oro Adaptadas a tu Mesa
            </h2>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {GOLDEN_RULES.map((r) => (
                <div
                  key={r.num}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    padding: '0.75rem 0.9rem',
                    fontSize: '0.88rem',
                  }}
                >
                  <strong>
                    {r.num}. {r.title}:
                  </strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{r.summary}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1rem', color: 'var(--accent-emerald)' }}>
              Los 4 Tipos de Amigos (Arquetipos)
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.75rem' }}>
              {ARCHETYPE_GUIDES.map((a) => (
                <article
                  key={a.name}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    padding: '0.85rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{a.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--accent-diamond)', marginBottom: '0.45rem' }}>
                    {a.subtitle}
                  </div>
                  <p style={{ margin: '0 0 0.4rem', color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Cómo reconocerlo:</strong> {a.recognize}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: '#6ee7b7' }}>Cómo ganarle fichas:</strong> {a.exploit}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '10px',
              padding: '0.9rem',
            }}
          >
            <h2 style={{ fontSize: '0.96rem', color: '#fca5a5', marginTop: 0 }}>
              Checklist de 3 Segundos Antes de Poner Efectivo
            </h2>
            <ol style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.86rem' }}>
              {CHECKLIST_3_SECONDS.map((c) => (
                <li key={c.step}>
                  <strong>{c.question}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{c.detail}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {subTab === 'glossary' && (
        <div>
          <div style={{ position: 'relative', maxWidth: '420px', marginBottom: '1rem' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar término (ej. Side Pot, Costo Hundido, Stack Efectivo...)"
              aria-label="Buscar en el glosario"
              style={{
                width: '100%',
                padding: '0.55rem 0.8rem 0.55rem 2.2rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-input)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '0.65rem' }}>
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '10px',
                  padding: '0.75rem 0.9rem',
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--accent-diamond)', marginBottom: '0.2rem', fontSize: '0.92rem' }}>
                  {item.term}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {item.definition}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'plan' && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {STUDY_PLAN.map((step) => (
            <div
              key={step.hours}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span className="tag diamond">{step.hours}</span>
                <strong>{step.focus}</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

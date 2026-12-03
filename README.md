# Diamante Poker — Entrenador de Cash Game

Plataforma web estática de entrenamiento para partidas de **Cash Game con amigos (3 a 8 jugadores)** basada en la *Edición Revisada y Aclarada* del manual **"De Casual a 'Diamante' en No-Limit Hold'em"**.

**Demo en vivo (GitHub Pages):** https://aguerta.github.io/diamante-poker/

---

## Reglas del Formato Real (Sin Ciegas + Pilas Asimétricas)

A diferencia de las tablas genéricas de casino o internet, toda la plataforma está calibrada a tus reglas reales:
- **Sin ciegas forzadas:** todos ven sus cartas antes de apostar; botar basura es gratis y no existe el "robo de ciegas".
- **Tope Preflop en Soles:** apertura inicial entre **S/ 0.10** (mínimo) y **S/ 0.30** (máximo).
- **Orden Horario (3 a 8 jugadores):** `1.º`, `2.º`, `3.º–6.º`, `Penúltimo` y `Último ("Súper-Botón")`.
- **Pilas Asimétricas:** adaptación constante entre pilas cortas (**S/ 4–10**) y pilas profundas (**S/ 50–100+**), *Stack Efectivo*, *Regla del 15×* y *Pozo Secundario (Side Pot)*.

---

## Módulos y Banco de 2,400 Ejercicios

- **Módulo 1 — Macro Preflop (`#preflop`):** Entrenamiento de apertura (`S/ 0.30` vs `S/ 0.10` vs `Fold`), respuestas a `S/ 0.10` y `S/ 0.30`, trampa del *Costo Hundido*, y mapa de orden horario de 3 a 8 jugadores con selector de pilas (`Profundas` vs `Cortos`).
- **Módulo 2 — Pilas Asimétricas y Mate 3s (`#math`):** **600 ejercicios** (200 de Pilas/Side Pot, 200 de Outs `×2` vs `×4` y 200 de Pot Odds en Soles sin spoilers) con temporizador opcional de **3 segundos**.
- **Módulos 3–6 — Mesa Post-Flop (`#postflop`):** Mesa ovalada interactiva con los **6 Casos en Soles** del manual, pozos *Multiway* (4–6 personas), *Asiento Sándwich*, *Proyectos a las Nuts vs. Dominados*, *Efecto Bola de Nieve* (`75–100%`), *Donk-Bet*, *Valor Fino* (`30–40%`), *Regla de Oro 5* (pasivo vs. maníaco) y control del *Tilt*.
- **Cuadrículas 13×13 (`#ranges`):** Las 3 cuadrículas adaptadas (`Inicio`, `Medio`, `Final / Súper-BTN`) y mapa interactivo de 3 a 8 jugadores.
- **Centro de Examen (`#quiz`):**
  - **Banco de Práctica (2,400 ejercicios):** **200 ejercicios únicos por cada una de las 12 sub-competencias**, filtrable por bloque (`A`, `B`, `C`), por sub-competencia o por `Fallados`.
  - **Simulacro Aleatorio:** exámenes de `15`, `30` o `50` preguntas con meta Diamante del 80%.
  - **Quiz Oficial (15 Preguntas):** el examen exacto de la Sección 6.2 del manual con su solucionario comentado.
- **Manual y Progreso (`#reference`, `#stats`):** *Hoja Resumen* imprimible (`?`), glosario A–Z buscable, mapa de debilidades por habilidad y persistencia local en `localStorage` (sin registro).

---

## Atajos de Teclado

| Atajo | Acción |
| :--- | :--- |
| `R` / `L` / `C` / `F` | Abrir `S/ 0.30` / Entrar `S/ 0.10` / Pagar / Fold (Preflop) |
| `1` – `4` | Elegir opción 1–4 (Mate 3s, Post-Flop y Banco de Examen) |
| `Space` | Siguiente ejercicio / mano |
| `G` | Mostrar u ocultar la cuadrícula 13×13 en Preflop |
| `?` | Abrir la Hoja Resumen (Anexo A) desde cualquier pantalla |

---

## Desarrollo Local y Despliegue en GitHub Pages

```bash
npm install
npm run dev      # Servidor local con Vite
npm run build    # Compila dist/ para producción (base: './')
```

El repositorio incluye [.github/workflows/deploy.yml](.github/workflows/deploy.yml), que compila y despliega `dist/` automáticamente en **GitHub Pages** en cada `push` a `main`.

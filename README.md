# Ruhestandsplaner Pro

Ein umfassender Ruhestandsrechner basierend auf der **3-Topf-Strategie** mit Monte-Carlo-Simulation zur realistischen Einschaetzung der Entnahmephase.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

### Entnahmephase (Withdrawal Phase)
- **Monte-Carlo-Simulation** mit 1.000 Iterationen fuer realistische Szenarien
- **3-Topf-Strategie**: Liquiditaet, Anleihen, Aktien
- **Perzentil-Visualisierung**: 10., 25., 50., 75., 90. Perzentil
- **Interaktive Charts** mit Recharts
- **Flexible Parameter**: Kapital, monatliche Entnahme, Inflation, Renditen

### Ansparphase (Accumulation Phase)
- Berechnung des Vermoegensaufbaus bis zum Ruhestand
- Flexible Eingaben ab 0 EUR
- Anspardauer ab 2 Jahren
- Visualisierung des Kapitalwachstums

### Topf-Optimierung (Bucket Optimization)
- **Automatische Optimierung** der Asset-Allokation
- **Farbcodierte Ergebnisse** nach Erfolgsquote
- **Scatter-Chart** fuer visuelle Analyse
- Maximierung der Erfolgswahrscheinlichkeit

### Historisches Backtesting
- Test der Strategie mit echten historischen Daten
- Vergleich verschiedener Zeitraeume
- Validierung der Monte-Carlo-Ergebnisse

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Sprache**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI
- **Charts**: Recharts
- **Animationen**: Framer Motion

## Installation

```bash
# Repository klonen
git clone https://github.com/YOUR_USERNAME/ruhestandsplaner-pro.git
cd ruhestandsplaner-pro

# Abhaengigkeiten installieren
npm install
# oder
bun install

# Entwicklungsserver starten
npm run dev
# oder
bun dev
```

Oeffne [http://localhost:3000](http://localhost:3000) im Browser.

## Deployment

### Vercel (Empfohlen)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/ruhestandsplaner-pro)

1. Repository mit GitHub verbinden
2. "Import" klicken
3. Automatisches Deployment

### Netlify

```bash
npm run build
# Output: .next/
```

Netlify-Konfiguration ist bereits in `netlify.toml` enthalten.

### Docker

```bash
# Image bauen
docker build -t ruhestandsplaner .

# Container starten
docker run -p 3000:3000 ruhestandsplaner
```

## Projektstruktur

```
src/
├── app/
│   ├── layout.tsx      # Root Layout
│   ├── page.tsx        # Hauptseite
│   └── globals.css     # Globale Styles
├── components/
│   ├── ui/             # shadcn/ui Komponenten
│   ├── withdrawal-calculator.tsx
│   ├── accumulation-phase.tsx
│   ├── optimization-panel.tsx
│   ├── historical-backtest.tsx
│   └── percentile-chart.tsx
└── lib/
    └── utils.ts        # Hilfsfunktionen
```

## Konfiguration

Die wichtigsten Parameter koennen in der UI angepasst werden:

| Parameter | Beschreibung | Standardwert |
|-----------|--------------|--------------|
| Startkapital | Vermoegen zu Beginn | 500.000 EUR |
| Monatliche Entnahme | Gewuenschte Auszahlung | 2.000 EUR |
| Inflation | Jaehrliche Inflationsrate | 2% |
| Aktienrendite | Erwartete Rendite Aktien | 7% |
| Anleihenrendite | Erwartete Rendite Anleihen | 3% |
| Liquiditaetsrendite | Rendite Tagesgeld | 1% |

## Wissenschaftlicher Hintergrund

Die 3-Topf-Strategie basiert auf dem Konzept der zeitlichen Diversifikation:

1. **Liquiditaetstopf** (1-2 Jahre): Tagesgeld fuer kurzfristigen Bedarf
2. **Anleihentopf** (3-5 Jahre): Stabilere Rendite, Puffer bei Aktiencrash
3. **Aktientopf** (6+ Jahre): Langfristiges Wachstum

Die Monte-Carlo-Simulation verwendet:
- 1.000 zufaellige Szenarien
- Normalverteilte Renditen mit historischer Volatilitaet
- Jaehrliches Rebalancing

## Scripts

```bash
npm run dev       # Entwicklungsserver
npm run build     # Production Build
npm run start     # Production Server
npm run lint      # Linting mit Biome
npm run format    # Code formatieren
```

## Lizenz

MIT License - siehe [LICENSE](LICENSE)

## Autor

Erstellt mit Claude AI

---

**Hinweis**: Diese App dient nur zu Informationszwecken und stellt keine Finanzberatung dar. Konsultieren Sie einen Finanzberater fuer persoenliche Anlageentscheidungen.
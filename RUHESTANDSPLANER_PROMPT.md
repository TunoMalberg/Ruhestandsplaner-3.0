# Ruhestandsplaner Pro - Vollstandige App-Spezifikation

## Projektubersicht

Erstelle eine moderne Ruhestandsplanungs-Webanwendung mit der **3-Topfe-Strategie** (Bucket Strategy) und **Monte Carlo Simulation**. Die App ermoglicht individuelle Ruhestandsplanung mit wissenschaftlich fundierten Berechnungen.

---

## Technologie-Stack

- **Framework:** Next.js 14+ (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **UI-Komponenten:** shadcn/ui (Card, Input, Slider, Tabs, Button, Label, Badge, Alert, Tooltip, Progress, Separator)
- **Animationen:** Framer Motion
- **Charts:** Recharts
- **State Management:** React useState/useCallback
- **Datenspeicherung:** LocalStorage (fur Benutzerprofile)

---

## Design-System

### Farbschema (Dunkles Theme)
- **Hintergrund:** `slate-950` bis `slate-900` (Gradient)
- **Karten:** `slate-900/60` mit `backdrop-blur-sm`
- **Borders:** `slate-700/50`
- **Text:** `slate-100` (Titel), `slate-300` (Labels), `slate-400` (Beschreibungen), `slate-500` (Hints)

### Akzentfarben
- **Primar (Erfolg):** Emerald/Teal Gradient (`emerald-500` bis `teal-600`)
- **Topf 1 (Liquiditat):** `emerald-500` / `#22c55e`
- **Topf 2 (Anleihen):** `blue-500` / `#3b82f6`
- **Topf 3 (Aktien):** `purple-500` / `#8b5cf6`
- **Warnung:** `amber-400`
- **Fehler:** `red-400`
- **Info:** `indigo-400`

### Visuelle Effekte
- Blur-Effekte fur Header und Karten
- Subtile Hintergrund-Glows (emerald, blue, purple)
- Smooth Animationen mit Framer Motion
- Hover-States und Transitions

---

## Kernfunktionalitat

### 1. Eingabeformular (InputForm)

#### Basis-Parameter
| Feld | Typ | Min | Max | Standard | Beschreibung |
|------|-----|-----|-----|----------|--------------|
| Gesamtkapital | Slider + Input | 50.000 EUR | 5.000.000 EUR | 500.000 EUR | Verfugbares Ruhestandskapital |
| Aktuelles Alter | Slider | 20 | 85 | 65 | Alter bei Ruhestandsbeginn |
| Lebenserwartung | Slider | Alter + 5 | 105 | 95 | Geplante Lebenserwartung |
| Jahrliche Entnahme | Slider + Input | 6.000 EUR | 200.000 EUR | 24.000 EUR | Gewunschte jahrliche Entnahme |

#### Live-Berechnungen (Anzeige)
- **Entnahmequote:** `(Entnahme / Kapital) * 100` mit Farbcodierung:
  - Grun (<=3.5%): Sicher
  - Gelb (<=4.5%): Moderat
  - Rot (>4.5%): Erhohtes Risiko
- **Reichweite ohne Rendite:** `floor(Kapital / Entnahme)` Jahre

#### Berechnungsmodi
1. **Standard:** Benutzer gibt Kapital und Entnahme vor
2. **Optimale Rente berechnen:** Berechnet maximale Entnahme fur gegebenes Kapital bei Ziel-Erfolgsquote
3. **Benotigtes Kapital berechnen:** Berechnet notwendiges Kapital fur gewunschte Entnahme

Bei Modi 2 & 3: Slider fur **Ziel-Erfolgsquote** (80% - 99%, Standard: 95%)

#### Zwei-Phasen-Entnahme (Optional)
- **Aktivierbar:** Toggle-Switch
- **Phase 1:** Hohere Entnahme (z.B. fur Reisen in fruhem Ruhestand)
- **Phase 2:** Niedrigere Entnahme (ab bestimmtem Alter)
- **Ubergangsalter:** Slider (Alter + 5 bis Lebenserwartung - 5)
- **Phase 2 Entnahme:** Input-Feld

#### Erweiterte Einstellungen (Aufklappbar)

##### 3-Topfe Konfiguration
Fur jeden Topf (1-3):
| Feld | Standard Topf 1 | Standard Topf 2 | Standard Topf 3 |
|------|-----------------|-----------------|-----------------|
| Bezeichnung | Liquiditat | Anleihen | Aktien |
| Gewichtung % | 15% | 35% | 50% |
| Rendite % p.a. | 2% | 4% | 7% |
| Volatilitat % | 1% | 5% | 15% |

##### Inflationsanpassung
- **Toggle:** Entnahme mit Inflation erhohen
- **Inflationsrate:** Slider 0% - 5% (Standard: 2%)

##### Umschichtungsstrategie
- **Toggle:** Verluste vermeiden
- Bei aktiviert: Umschichtungen nur aus Gewinnen, keine Verlustrealisierung

---

### 2. Monte Carlo Simulation

#### Wissenschaftliche Basis
- **Methode:** Geometrische Brownsche Bewegung
- **Renditeverteilung:** Box-Muller Transformation fur Normalverteilung
- **Simulationen:** 1.000 Durchlaufe
- **Quellen:** Dimson, Marsh, Staunton (2002), Trinity Study, Harold Evensky Bucket-Approach

#### Simulation pro Jahr
1. Renditen fur jeden Topf generieren: `expectedReturn + volatility * z` (z = Normalverteilung)
2. Renditen auf Topfe anwenden (vor Entnahme)
3. Entnahme priorisiert aus Topf 1, dann 2, dann 3
4. Rebalancing-Empfehlung prufen
5. Bei aktivierter Verlustvermeidung: Kostenbasis tracken, nur Gewinne umschichten
6. Bei Inflation: Entnahme jahrlich erhohen
7. Bei Zwei-Phasen: Ab Ubergangsalter reduzierte Entnahme

#### Rebalancing-Logik
- **Dringend (rot):** Topf 1 < 1.5 Jahre Entnahme → Umschichten aus Topf 3 oder 2
- **Mittel (gelb):** Topf 1 < 2.5 Jahre → Umschichten aus Topf 3
- **Niedrig (grun):** Topf 2 < 3 Jahre → Umschichten aus Topf 3
- **Keine Aktion:** Alle Topfe ausreichend gefullt

#### Ergebnis-Aggregation
- **Erfolgsquote:** Prozent der Simulationen ohne Kapitalaufbrauch
- **Median Endvermogen**
- **Worst Case / Best Case**
- **Perzentile:** P10, P25, P50, P75, P90
- **Durchschnittliche Laufzeit**

---

### 3. Ergebnisanzeige

#### Monte Carlo Zusammenfassung (Karte)
- Erfolgsquote mit Farbcodierung (grun >= 90%, gelb >= 70%, rot < 70%)
- Durchschnittliche Reichweite
- Median Endvermogen
- Perzentil-Anzeige (P10-P90)

#### Optimale Rente Ergebnis (bei entsprechendem Modus)
- Prominente Karte mit grunem Hintergrund
- Berechnete optimale Entnahme oder benotigtes Kapital
- Erreichte Erfolgsquote
- Entnahmequote

#### Vermogensaufteilung (Donut-Chart)
- Visuelle Darstellung der 3 Topfe
- Legende mit Betragen
- Indikatoren fur aktive Optionen (Inflation, Verlustvermeidung, Zwei-Phasen)

#### Topf-Details (3 Karten)
Fur jeden Topf:
- Name und Farbe
- Betrag und Prozentanteil
- Erwartete Rendite
- Volatilitat
- Reichweite in Jahren

#### Ergebnis-Tabs
1. **Vermogensverlauf:** Line-Chart uber Zeit
   - Gestapelte Flachen fur jeden Topf
   - X-Achse: Jahr/Alter
   - Y-Achse: Vermogen in EUR

2. **Jahresdetails:** Tabelle
   - Jahr, Alter
   - Topf 1, 2, 3 Werte
   - Gesamtbetrag
   - Entnahme
   - Renditen pro Topf
   - Rebalancing-Aktion

3. **Wissenschaft:** Erklarung der Strategie
   - 3-Topfe-Strategie Erklarung
   - 4%-Regel
   - Sequence-of-Returns-Risk
   - Monte Carlo Simulation

---

### 4. Benutzerprofile (LocalStorage)

#### Funktionen
- Neuen Benutzer anlegen (Name)
- Benutzer wechseln
- Benutzer loschen
- Einstellungen automatisch speichern (500ms Debounce)

#### Gespeicherte Daten pro Benutzer
- Alle Basis-Parameter
- Alle Topf-Konfigurationen (inkl. Volatilitat)
- Inflation-Einstellungen
- Verlustvermeidung

---

### 5. Export-Funktionen

#### PDF-Export
- Zusammenfassung der Eingabedaten
- Monte Carlo Ergebnisse
- Vermogensaufteilung
- Haftungsausschluss

#### Drucken
- Optimiertes Print-Layout

---

## Dateisstruktur

```
src/
├── app/
│   ├── page.tsx          # Hauptseite
│   ├── layout.tsx        # Root Layout
│   ├── globals.css       # Tailwind + Custom Styles
│   └── ClientBody.tsx    # Client-Side Body Wrapper
├── components/
│   ├── ui/               # shadcn/ui Komponenten
│   ├── InputForm.tsx     # Eingabeformular
│   ├── BucketChart.tsx   # Donut-Chart
│   ├── BucketDetails.tsx # Topf-Detail-Karten
│   ├── SimulationTimeline.tsx  # Vermogensverlauf-Chart
│   ├── YearlyResultsTable.tsx  # Jahresergebnis-Tabelle
│   ├── MonteCarloSummary.tsx   # Ergebnis-Zusammenfassung
│   ├── StrategyExplanation.tsx # Strategie-Erklarung
│   ├── OptimalResult.tsx       # Optimale Rente Ergebnis
│   ├── ExportActions.tsx       # Export-Buttons
│   ├── UserContext.tsx         # Benutzer-Context Provider
│   └── UserMenu.tsx            # Benutzer-Dropdown
└── lib/
    ├── utils.ts                # Utility-Funktionen (cn)
    ├── retirement-calculator.ts # Berechnungslogik
    ├── monte-carlo.ts          # Monte Carlo Simulation
    └── user-storage.ts         # LocalStorage-Handling
```

---

## Berechnungsformeln

### Entnahmequote
```
withdrawalRate = (annualWithdrawal / totalCapital) * 100
```

### Reichweite ohne Rendite
```
yearsOfCoverage = floor(totalCapital / annualWithdrawal)
```

### Jahresrendite (Monte Carlo)
```
z = boxMullerTransform() // Normalverteilte Zufallszahl
annualReturn = expectedReturn + volatility * z
newBucketValue = bucketValue * (1 + annualReturn)
```

### Erfolgsquoten-Schatzung
```
baseRate = 4.0%
baseYears = 30
baseSuccess = 95%

ratePenalty = max(0, (withdrawalRate - baseRate) * 12)
yearsPenalty = max(0, (years - baseYears) * 0.5)
rateBonus = max(0, (baseRate - withdrawalRate) * 5)
yearsBonus = max(0, (baseYears - years) * 0.3)

successRate = min(99.9, max(5, baseSuccess - ratePenalty - yearsPenalty + rateBonus + yearsBonus))
```

### Verlustvermeidung
```
wouldRealizeLoss = currentValue < costBasis
maxGainSellAmount = max(0, currentValue - costBasis)
```

---

## Formatierung

### Wahrung (Deutsch)
```typescript
formatCurrency(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}
```

### Dezimaleingabe
- Akzeptiert Komma als Dezimaltrenner (deutsches Format)
- Konvertiert intern zu Punkt fur Berechnungen

---

## Responsives Design

- **Desktop (lg+):** 3-Spalten-Grid (1 Sidebar + 2 Content)
- **Tablet/Mobile:** Single-Column Stack
- Alle Komponenten responsiv

---

## Wissenschaftliche Grundlagen

### 3-Topfe-Strategie (Harold Evensky)
1. **Topf 1 - Liquiditat:** 2-3 Jahre Entnahmen in sicheren Anlagen (Tagesgeld/Festgeld)
2. **Topf 2 - Mittelfristig:** 4-7 Jahre in Anleihen/Rentenfonds
3. **Topf 3 - Langfristig:** Rest in Aktien/ETFs fur Wachstum

### Sequence-of-Returns-Risk
Die Reihenfolge der Renditen ist entscheidend - negative Renditen zu Beginn des Ruhestands sind besonders schadlich.

### 4%-Regel (Trinity Study)
Historisch hatten 4% jahrliche Entnahme eine ~95% Erfolgsquote uber 30 Jahre.

### Monte Carlo Simulation
Simuliert 1.000 mogliche Zukunftsszenarien mit zufalligen Renditen basierend auf historischen Verteilungen.

---

## Haftungsausschluss

"Diese Berechnung dient nur zu Informationszwecken und stellt keine Finanzberatung dar. Basierend auf der Trinity-Studie und Harold Evenskys Bucket-Strategie."

---

## Deployment

- **Build:** `next build`
- **Start:** `next start`
- **Plattform:** Vercel (empfohlen) oder jede Next.js-kompatible Plattform
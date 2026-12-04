---
date: 2026-12-04T13:15:58.375390+00:00
git_commit: b329c0231ba3cb55b79dd10b776005ace9231459
branch: main
story: ALS-008
topic: "Hörvorgänge und Hördauer des letzten Monats anzeigen"
tags: [plan, albums, domain, ui]
status: ready
---

# PLAN: ALS-008 — Letzten Monat anzeigen

Listenzeile, Detailseite und Summenzeile der Übersicht zeigen neben dem laufenden Monat
auch den letzten Kalendermonat. Das geschieht im selben Format wie heute, also nur die
Anzahl oder mit Spieldauer „Anzahl × Hördauer“. Ein neues Icon kennzeichnet den Wert:
der Kalender mit einem „-1“.

## Akzeptanzkriterien

- „Letzter Monat“ ist der Kalendermonat vor dem Monat von `now`, in Ortszeit. Im Januar
  2027 ist das der Dezember 2026, nicht der Dezember 2025.
- Die Listenzeile zeigt in dieser Reihenfolge: 📅 diesen Monat, 📅₋₁ letzten Monat,
  ◎ insgesamt.
  - Mit Spieldauer steht dort jeweils „Anzahl × Hördauer“, zum Beispiel
    `📅 3 × 2:07:39  📅₋₁ 1 × 0:42:33  ◎ 4 × 2:50:12`.
  - Ohne Spieldauer steht dort nur die Anzahl, zum Beispiel `📅 1  📅₋₁ 1  ◎ 2`.
  - Eine 0 wird angezeigt, wie beim laufenden Monat.
- Auf der Detailseite steht unter „📅 Diesen Monat …“ die Zeile
  „📅₋₁ Letzten Monat …“ im selben Format, danach „◎ Insgesamt …“.
- Der Vorlesetext der Listenzeile (`albumRowLabel`) lautet:
  - ohne Spieldauer: „Kind of Blue, Miles Davis. Diesen Monat 3 Mal, letzten Monat
    11 Mal, insgesamt 14 Mal gehört.“
  - mit Spieldauer: „Kind of Blue, Miles Davis. Diesen Monat 3 Mal, 2 Stunden,
    7 Minuten, 39 Sekunden. Letzten Monat 11 Mal, 7 Stunden, 48 Minuten, 3 Sekunden.
    Insgesamt 14 Mal, 9 Stunden, 55 Minuten, 42 Sekunden.“
- Die Summenzeile der Übersicht zeigt `📅 Summe  📅₋₁ Summe  ◎ Summe`.
  - Vorlesetext: „Hördauer diesen Monat …, letzten Monat …, insgesamt ….“
  - Ohne bekannte Spieldauer steht dreimal `0:00:00`.
- Unverändert bleiben:
  - die Ansagen nach „gehört“, „Rückgängig“ und „Hören gelöscht“ (`bothCounts`)
  - die Sortierung samt Buttons und Icons
  - der Hinweis „N Alben ohne Spieldauer“
- Das neue Icon `LastMonthIcon` ist das Kalender-Icon mit einem „-1“ aus Linien im
  Feld unter dem Querstrich.
  - Es hat dieselbe Strichstärke 2 und `currentColor`, damit es mit dem Farbschema
    invertiert.
  - Es ist `aria-hidden`, wie alle Icons.

## Wesentliche Entscheidungen und Abwägungen

1. **Domäne nach dem Muster von `thisMonth`.** Neu sind
   `listeningsLastMonth(album, now)` und `listeningDurationLastMonth(album, now)`,
   außerdem bekommt `ListeningDurations` das Feld `lastMonth`.
   - Warum: Das ist derselbe Schnitt wie beim laufenden Monat. Es bleibt rein und ohne
     Framework testbar (Skill `architecture`).
   - Auswirkung: Der Vormonat wird über `new Date(now.getFullYear(), now.getMonth() - 1, 1)`
     bestimmt. `Date` rechnet Monat −1 im Januar selbst ins Vorjahr um. Ein eigener
     Test sichert den Jahreswechsel ab.
2. **Reihenfolge Monat, Vormonat, gesamt.** Sie gilt überall: in der Zeile, auf der
   Detailseite, in der Summe und in den Vorlesetexten.
   - Warum: Entscheidung des Nutzers. Die beiden Monate stehen nebeneinander und lassen
     sich direkt vergleichen.
3. **Beschriftung „Letzten Monat“.**
   - Warum: Entscheidung des Nutzers. Sie passt sprachlich zu „Diesen Monat“.
4. **Die Ansagen und die Sortierung bleiben.**
   - Warum: Entscheidung des Nutzers. Ein neues Hören ändert den Vormonat nie, und die
     kurze Ansage bleibt kurz. Der Wunsch betrifft nur die Anzeige.
5. **Icon aus Linien statt aus SVG-Text.**
   - Warum: Entscheidung des Nutzers. Es sieht auf jedem Gerät gleich aus und passt zum
     Strichstil der Lucide-Icons.
   - Auswirkung: Das Minus wird als `M7 16h4` gezeichnet, die Eins als `M14 15l2-2v6`
     (y 13 bis 19). Beides liegt innerhalb des Feldes von y 10 bis 22 und hält zur
     Querlinie und zum unteren Rand Abstand.

## Ausgangslage

```
Domäne  src/albums/domain
  listening.ts:24-35          isInMonthOf(listening, now), listeningsThisMonth
  listeningDuration.ts:8-38   listeningDurationThisMonth, listeningDurationInTotal,
                              ListeningDurations { thisMonth, inTotal,
                              albumsWithoutPlayingTime }, listeningDurationsOfAll
  albumAnnouncements.ts:84-90 albumRowLabel
  albumAnnouncements.ts:92-94 listeningDurationsLabel

Oberfläche  src/albums/ui
  AlbumListRow.tsx:59-70          .albumStats: CalendarIcon ListeningCount
                                  RecordIcon ListeningCount
  AlbumDetailPage.tsx:74-89       .albumDetailStats: Diesen Monat / Insgesamt
  ListeningDurationsSummary.tsx   .listeningDurations: CalendarIcon .sum RecordIcon .sum
  CalendarIcon.tsx                Lucide-Kalender (Vorlage für das neue Icon)
```

Übersicht heute:

```
 Alben, 12                                  [+]
 📅 2:07:39  ◎ 4:10:52
 1 Album ohne Spieldauer
 [A–Z] [Monat] [Gesamt]
 ─────────────────────────────────────────────
 [Cover] Kind of Blue, Miles Davis
         📅 3 × 2:07:39  ◎ 4 × 2:50:12   [🔊]
 ─────────────────────────────────────────────
 [Cover] Revolver, The Beatles
         📅 1  ◎ 2                       [🔊]
```

Detailseite heute:

```
 Kind of Blue, Miles Davis
 [Cover]
 ⏱ Spieldauer 0:42:33
 📅 Diesen Monat 3 × 2:07:39
 ◎ Insgesamt 4 × 2:50:12
 Zuletzt gehört: Do., 12.11.2026, 14:20
```

## Zielbild

Übersicht. Auf schmalen Handys bricht `.albumStats` zwischen den Werten um, nie
innerhalb von „3 × 2:07:39“:

```
 Alben, 12                                  [+]
 📅 2:07:39  📅₋₁ 2:03:13  ◎ 4:10:52
 1 Album ohne Spieldauer
 [A–Z] [Monat] [Gesamt]
 ─────────────────────────────────────────────
 [Cover] Kind of Blue, Miles Davis
         📅 3 × 2:07:39  📅₋₁ 1 × 0:42:33   [🔊]
         ◎ 4 × 2:50:12
 ─────────────────────────────────────────────
 [Cover] Revolver, The Beatles
         📅 1  📅₋₁ 1  ◎ 2                [🔊]
```

Detailseite:

```
 Kind of Blue, Miles Davis
 [Cover]
 ⏱ Spieldauer 0:42:33
 📅 Diesen Monat 3 × 2:07:39
 📅₋₁ Letzten Monat 1 × 0:42:33
 ◎ Insgesamt 4 × 2:50:12
 Zuletzt gehört: Do., 12.11.2026, 14:20
```

Icon `LastMonthIcon` im Raster 24 × 24:

```
   ┃       ┃
 ┌─┸───────┸─┐
 │           │
 ├───────────┤     ← y 10
 │      ╱┃   │     ← Eins: M14 15 l2-2 v6
 │  ━━   ┃   │     ← Minus: M7 16 h4
 │       ┃   │
 └───────────┘     ← y 22
```

## Abstraktionen und Wiederverwendung

- `src/albums/domain`
  - `listening.ts`
    - `listeningsLastMonth(album, now)` (neu): nutzt das vorhandene `isInMonthOf` mit
      dem Vormonat
    - `monthBefore(now)` (privat, neu)
  - `listeningDuration.ts`
    - `listeningDurationLastMonth(album, now)` (neu): nutzt `timesPlayingTime`
    - `ListeningDurations` und `listeningDurationsOfAll` bekommen `lastMonth`
  - `albumAnnouncements.ts`
    - `albumRowLabel` nennt den letzten Monat
    - `listeningDurationsLabel` nennt den letzten Monat
    - `bothCounts` bleibt unverändert
- `src/albums/ui`
  - `LastMonthIcon.tsx` (neu): Rahmen und Pfade aus `CalendarIcon.tsx`, dazu die
    beiden Pfade für „-1“
  - `AlbumListRow.tsx`: drittes Paar Icon/`ListeningCount` zwischen Monat und gesamt
  - `AlbumDetailPage.tsx`: neue Zeile „Letzten Monat“ zwischen „Diesen Monat“ und
    „Insgesamt“
  - `ListeningDurationsSummary.tsx`: dritte `.sum` zwischen Monat und gesamt
  - `ListeningCount.tsx` und `Duration.tsx`: unverändert wiederverwendet
- `src/index.css`: keine Änderung. `.albumStats` und `.albumDetailStats` bringen
  Umbruch und Icongröße schon mit, und die Regeln für `.buttonIcon` greifen auch beim
  neuen Icon.

## Logging und Beobachtbarkeit

Keine Änderungen.

## Umsetzung

Testdaten: In `AlbumsArea.test.tsx` ist `now` der 15.11.2026, 12:00 Uhr.
`octoberListening` fällt auf den 28.10.2026, liegt also im letzten Monat.
`theWallTimed` hat 4840 Sekunden Spieldauer und wurde einmal im Oktober gehört.

### Phase 1: Letzter Monat je Album

Abhängigkeiten: keine

Listenzeile und Detailseite zeigen den letzten Monat mit dem neuen Icon. Der
Vorlesetext der Zeile nennt ihn.

**Aufgaben**:

- [ ] `src/albums/domain/listening.test.ts` zuerst (fehlschlagend), dann `listening.ts`:
  ```ts
  function monthBefore(now: Date): Date {
    return new Date(now.getFullYear(), now.getMonth() - 1, 1)
  }

  export function listeningsLastMonth(album: Album, now: Date): number {
    const lastMonth = monthBefore(now)
    return album.listenings.filter((listening) =>
      isInMonthOf(listening, lastMonth),
    ).length
  }
  ```
  - Fälle (`now` = 15.11.2026):
    - Gezählt werden `new Date(2026, 9, 1, 0, 0)` und `new Date(2026, 9, 31, 23, 59)`.
    - Nicht gezählt werden `new Date(2026, 10, 1, 0, 0)`, `new Date(2026, 8, 30, 23, 59)`
      und `new Date(2025, 9, 15)`. Ergebnis: 2.
  - Jahreswechsel: `now = new Date(2027, 0, 10)`. Gezählt wird
    `new Date(2026, 11, 31, 23, 59)`. Nicht gezählt werden `new Date(2025, 11, 15)`
    und `new Date(2027, 0, 1)`. Ergebnis: 1.
  - Ohne Hörvorgänge ist das Ergebnis 0.
- [ ] `src/albums/domain/listeningDuration.test.ts` zuerst, dann
  `listeningDurationLastMonth(album, now)` als
  `timesPlayingTime(album, listeningsLastMonth(album, now))`:
  - `listenedFourTimes` mit 2553 Sekunden ergibt 2553.
  - Ohne Spieldauer ergibt sich `null`.
  - Mit Spieldauer, aber ohne Hörvorgänge, ergibt sich 0.
- [ ] `src/albums/domain/albumAnnouncements.test.ts` zuerst, dann `albumRowLabel`.
  Mit `kindOfBlueListenedSince(3, 11)` liegen die 11 früheren Hörvorgänge am
  3.10.2026, also im letzten Monat:
  - ohne Spieldauer: `'Kind of Blue, Miles Davis. Diesen Monat 3 Mal, letzten Monat 11 Mal, insgesamt 14 Mal gehört.'`
  - mit 2553 Sekunden: `'Kind of Blue, Miles Davis. Diesen Monat 3 Mal, 2 Stunden, 7 Minuten, 39 Sekunden. Letzten Monat 11 Mal, 7 Stunden, 48 Minuten, 3 Sekunden. Insgesamt 14 Mal, 9 Stunden, 55 Minuten, 42 Sekunden.'`
  - ungehört mit Spieldauer: `'Kind of Blue, Miles Davis. Diesen Monat 0 Mal, 0 Sekunden. Letzten Monat 0 Mal, 0 Sekunden. Insgesamt 0 Mal, 0 Sekunden.'`
  - Die Bedingung für die Form ohne Dauer prüft zusätzlich
    `durationLastMonth === null`. Alle drei Dauern hängen an derselben Spieldauer und
    sind daher gemeinsam `null` oder nicht. Die Prüfung dient nur der Typverengung.
  - Die Tests für `listenedAnnouncement`, `listeningTakenBackAnnouncement` und
    `listeningDeletedAnnouncement` bleiben unverändert grün.
- [ ] `src/albums/ui/LastMonthIcon.tsx` anlegen: Kopie von `CalendarIcon.tsx` mit den
  zusätzlichen Pfaden `<path d="M7 16h4" />` und `<path d="M14 15l2-2v6" />`.
- [ ] `src/albums/ui/AlbumListRow.tsx`: In `.albumStats` zwischen dem Monat und
  `RecordIcon` einfügen:
  ```tsx
  <LastMonthIcon />
  <ListeningCount
    count={listeningsLastMonth(album, now)}
    duration={listeningDurationLastMonth(album, now)}
  />
  ```
- [ ] `src/albums/ui/AlbumDetailPage.tsx`: Zwischen „Diesen Monat“ und „Insgesamt“
  einfügen:
  ```tsx
  <p>
    <LastMonthIcon />
    Letzten Monat{' '}
    <ListeningCount
      count={listeningsLastMonth(album, now)}
      duration={listeningDurationLastMonth(album, now)}
    />
  </p>
  ```
- [ ] `src/albums/ui/AlbumsArea.test.tsx` anpassen und erweitern (zuerst die Tests):
  - `shows this month and total in the row` wird umbenannt in
    `shows this month, last month and total in the row`.
    - Name: `'Kind of Blue, Miles Davis. Diesen Monat 1 Mal, letzten Monat 1 Mal, insgesamt 2 Mal gehört.'`
    - `.albumStats`-Text: `'112'`
  - `keeps listenings after reopening`: `'… Diesen Monat 1 Mal, letzten Monat 0 Mal, insgesamt 1 Mal gehört.'`
  - `shows a saved cover in the list and on the details`: `'… Diesen Monat 0 Mal, letzten Monat 0 Mal, insgesamt 0 Mal gehört.'`
  - `shows counts with listening durations in the row`:
    - `listeningCounts`: `['3 × 2:07:39', '1 × 0:42:33', '4 × 2:50:12']`
    - Name: `'Kind of Blue, Miles Davis. Diesen Monat 3 Mal, 2 Stunden, 7 Minuten, 39 Sekunden. Letzten Monat 1 Mal, 42 Minuten, 33 Sekunden. Insgesamt 4 Mal, 2 Stunden, 50 Minuten, 12 Sekunden.'`
  - `shows counts with listening durations on the details`: `slice(0, 4)` ergibt
    `['Spieldauer 0:42:33', 'Diesen Monat 3 × 2:07:39', 'Letzten Monat 1 × 0:42:33', 'Insgesamt 4 × 2:50:12']`.
  - `updates the listening durations after a listening without announcing them`:
    - `listeningCounts`: `['4 × 2:50:12', '1 × 0:42:33', '5 × 3:32:45']`
    - Die Ansage bleibt `'Kind of Blue, Miles Davis gehört. Diesen Monat 4, insgesamt 5.'`
  - Neuer Test `shows last month without playing time on the details`: Mit
    `listenedOnThursdayAndInOctober` steht auf der Detailseite die Zeile
    `'Letzten Monat 1'`.
  - Die vorhandenen `accessibilityViolations`-Prüfungen für Liste und Detailseite
    laufen weiter ohne Befund.
- [ ] `src/App.test.tsx:374`: Der erwartete Name wird zu
  `'Kind of Blue, Miles Davis. Diesen Monat 1 Mal, letzten Monat 0 Mal, insgesamt 1 Mal gehört.'`.

**Automatisierte Verifikation**:

- [ ] `npm run test` läuft grün, darunter `listening.test.ts`,
  `listeningDuration.test.ts`, `albumAnnouncements.test.ts`, `AlbumsArea.test.tsx`
  und `App.test.tsx`.
- [ ] `npm run lint` läuft durch.
- [ ] `npm run build` läuft durch (`tsc -b` einschließlich `e2e/`).
- [ ] `npx playwright test` läuft grün. Die Abfragen per Präfix
  `"<Name>. Diesen Monat"` in `e2e/albums.spec.ts:11` und `e2e/backup.spec.ts:83`
  greifen weiter.

**Manuelle Verifikation**:

- [ ] Auf dem Handy (ca. 360 px) ist das „-1“ im Icon in Listenzeile und Detailseite
  erkennbar. Das gilt auch mit invertierten Farben.
- [ ] Eine Zeile mit großen Werten (z. B.
  `📅 12 × 14:11:00  📅₋₁ 30 × 35:27:30  ◎ 140 × 165:30:20`) bricht sauber zwischen
  den Werten um.
- [ ] TalkBack liest die Listenzeile mit „letzten Monat …“ vor.

### Phase 2: Letzter Monat in der Summenzeile

Abhängigkeiten: Phase 1

Die Summenzeile über den Sortier-Buttons zeigt die Hördauer des letzten Monats
zwischen Monat und gesamt.

**Aufgaben**:

- [ ] `src/albums/domain/listeningDuration.test.ts` zuerst, dann
  `ListeningDurations` und `listeningDurationsOfAll` um `lastMonth` ergänzen. Die
  Felder stehen in der Reihenfolge `thisMonth`, `lastMonth`, `inTotal`,
  `albumsWithoutPlayingTime`.
  - `adds up the albums with playing time and counts those without`: `lastMonth: 2553`
    (nur `kindOfBlue(2553, [november, october])` hat einen Hörvorgang im Oktober).
  - `is empty without albums`: `lastMonth: 0`.
- [ ] `src/albums/domain/albumAnnouncements.test.ts` zuerst, dann
  `listeningDurationsLabel`:
  - Eingabe: `{ thisMonth: 12015, lastMonth: 18760, inTotal: 147753, … }`. Die übrigen
    Werte bleiben wie im bestehenden Test.
  - Erwartet: `'Hördauer diesen Monat 3 Stunden, 20 Minuten, 15 Sekunden, letzten Monat 5 Stunden, 12 Minuten, 40 Sekunden, insgesamt 41 Stunden, 2 Minuten, 33 Sekunden.'`
- [ ] `src/albums/ui/ListeningDurationsSummary.tsx`: Zwischen Monat und `RecordIcon`
  einfügen:
  ```tsx
  <LastMonthIcon />
  <span className="sum">{clockDuration(durations.lastMonth)}</span>
  ```
- [ ] `src/albums/ui/AlbumsArea.test.tsx` anpassen (zuerst die Tests):
  - `sums up the listening durations and names albums without playing time`:
    - `shownSums()`: `['2:07:39', '2:03:13', '4:10:52']` (2553 + 4840 = 7393 Sekunden)
    - Vorlesetext: `'Hördauer diesen Monat 2 Stunden, 7 Minuten, 39 Sekunden, letzten Monat 2 Stunden, 3 Minuten, 13 Sekunden, insgesamt 4 Stunden, 10 Minuten, 52 Sekunden.'`
  - `shows zero sums when no album has a playing time`:
    `['0:00:00', '0:00:00', '0:00:00']`
  - `raises both sums by the playing time after a listening` wird umbenannt in
    `raises this month and total by the playing time after a listening`. Erwartet:
    `['2:50:12', '2:03:13', '4:53:25']`.
  - `has no accessibility violations on the list with sums and hint` läuft weiter ohne
    Befund.
- [ ] `e2e/albums.spec.ts` (`sums up the listening durations after a reload`): Die
  Summen werden zu `['1:20:00', '0:00:00', '1:20:00']`. Beide Hörvorgänge liegen im
  laufenden Monat.

**Automatisierte Verifikation**:

- [ ] `npm run test` läuft grün, darunter `listeningDuration.test.ts`,
  `albumAnnouncements.test.ts` und `AlbumsArea.test.tsx`.
- [ ] `npm run lint` läuft durch.
- [ ] `npm run build` läuft durch.
- [ ] `npx playwright test` läuft komplett grün.

**Manuelle Verifikation**:

- [ ] Auf dem Handy steht die Summenzeile mit drei Werten unter „Alben, N“. TalkBack
  liest sie als „Hördauer diesen Monat …, letzten Monat …, insgesamt …“ vor.

## Notizen zur Umsetzung

## Verweise

- Vorgängerplan mit dem Muster für Hördauer, Summenzeile und Vorlesetexte:
  `docs/agents/plans/2026-11-16-spieldauer-und-hoerdauer.md`
- Vorlage für das Icon: `src/albums/ui/CalendarIcon.tsx` (Lucide „calendar“, ISC),
  https://lucide.dev/icons/calendar

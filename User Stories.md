# User Stories für Holokratische Kreisdiagramm-App

## Epic: Kreisdiagramm-Verwaltung

### User Story 1: Kreis erstellen

**Als** Nutzer
 **möchte ich** einen neuen Kreis im Diagramm erstellen können
 **damit** ich die Struktur meiner Organisation abbilden kann

**Akzeptanzkriterien:**

- Es gibt eine Funktion zum Erstellen eines neuen Kreises
- Beim Erstellen kann ich einen Namen/Titel eingeben (Pflichtfeld)
- Ich kann optional eine Farbe auswählen (Farbauswahl-Dialog)
- Wenn keine Farbe gewählt wird, erhält der Kreis eine Standardfarbe
- Der neue Kreis wird visuell im Diagramm dargestellt
- Der Kreis kann als Hauptkreis (Wurzel) oder als Unterkreis eines existierenden Kreises erstellt werden

### User Story 2: Verschachtelte Kreise erstellen

**Als** Nutzer
 **möchte ich** innerhalb eines Kreises weitere Unterkreise anlegen können
 **damit** ich hierarchische Strukturen (Organisation → Abteilung → Team) darstellen kann

**Akzeptanzkriterien:**

- Ich kann einen existierenden Kreis auswählen und darin einen neuen Unterkreis erstellen
- Die Verschachtelungstiefe ist nicht begrenzt
- Unterkreise werden visuell innerhalb des übergeordneten Kreises dargestellt
- Die Größenverhältnisse passen sich automatisch an
- Die Hierarchie ist durch die visuelle Darstellung (Kreis in Kreis) erkennbar

### User Story 3: Kreis bearbeiten

**Als** Nutzer
 **möchte ich** bestehende Kreise bearbeiten können
 **damit** ich Anpassungen an der Organisationsstruktur vornehmen kann

**Akzeptanzkriterien:**

- Ich kann auf einen Kreis klicken, um ihn auszuwählen
- Ein Bearbeitungsmodus öffnet sich mit den aktuellen Werten
- Ich kann den Namen/Titel ändern
- Ich kann die Farbe ändern oder auf Standard zurücksetzen
- Änderungen werden sofort im Diagramm sichtbar
- Es gibt eine Abbrechen- und Speichern-Funktion

### User Story 4: Kreis löschen

**Als** Nutzer
 **möchte ich** Kreise löschen können
 **damit** ich nicht mehr benötigte Strukturelemente entfernen kann

**Akzeptanzkriterien:**

- Es gibt eine Löschen-Funktion für jeden Kreis
- Vor dem Löschen erscheint eine Sicherheitsabfrage
- Beim Löschen eines Kreises werden auch alle darin enthaltenen Unterkreise gelöscht
- Die Warnung weist auf die Anzahl der betroffenen Unterkreise hin
- Nach dem Löschen wird das Diagramm neu gerendert

## Epic: Datenmanagement

### User Story 5: Diagramm als JSON exportieren

**Als** Nutzer
 **möchte ich** mein Kreisdiagramm als JSON-Datei exportieren können
 **damit** ich die Daten sichern und mit anderen teilen kann

**Akzeptanzkriterien:**

- Es gibt eine Export-Funktion im Menü
- Beim Export wird eine JSON-Datei erstellt
- Die JSON-Datei enthält alle Kreise mit ihren Eigenschaften (Name, Farbe, Hierarchie)
- Die Dateistruktur ist lesbar und nachvollziehbar
- Der Nutzer kann den Speicherort und Dateinamen wählen
- Das JSON-Format ist valid und entspricht einem definierten Schema

**Beispiel JSON-Struktur:**

```json
{
  "name": "Organisation",
  "color": "#3498db",
  "children": [
    {
      "name": "Abteilung 1",
      "color": "#e74c3c",
      "children": [...]
    }
  ]
}
```

### User Story 6: JSON-Datei importieren

**Als** Nutzer
 **möchte ich** eine zuvor exportierte JSON-Datei importieren können
 **damit** ich gespeicherte Diagramme wiederherstellen kann

**Akzeptanzkriterien:**

- Es gibt eine Import-Funktion im Menü
- Der Nutzer kann eine JSON-Datei von seinem Gerät auswählen
- Die Datei wird validiert (korrektes Format und Struktur)
- Bei erfolgreicher Validierung wird das Diagramm geladen und dargestellt
- Bei ungültigem Format erscheint eine verständliche Fehlermeldung
- Der Import überschreibt das aktuelle Diagramm (mit vorheriger Warnung)
- Alle Eigenschaften (Namen, Farben, Hierarchie) werden korrekt wiederhergestellt

### User Story 7: Diagramm als SVG exportieren

**Als** Nutzer
 **möchte ich** das fertige Diagramm als SVG-Grafik exportieren können
 **damit** ich es an Kunden oder Kollegen versenden und in Präsentationen verwenden kann

**Akzeptanzkriterien:**

- Es gibt eine SVG-Export-Funktion im Menü
- Das exportierte SVG entspricht exakt der aktuellen Darstellung im Editor
- Alle Kreise mit ihren Farben und Beschriftungen sind enthalten
- Die SVG-Datei ist in gängigen Programmen (Browser, Grafikprogramme) darstellbar
- Die Qualität ist vektorskalierbar (keine Pixelierung)
- Der Nutzer kann Dateinamen und Speicherort wählen
- Optional: Auswahl der Bildgröße/Auflösung vor dem Export

## Epic: Benutzeroberfläche & Usability

### User Story 8: Intuitive Diagrammdarstellung

**Als** Nutzer
 **möchte ich** das Kreisdiagramm übersichtlich und klar dargestellt sehen
 **damit** ich die Organisationsstruktur auf einen Blick erfassen kann

**Akzeptanzkriterien:**

- Kreise werden konzentrisch dargestellt (Kreise in Kreisen)
- Die Größenverhältnisse sind proportional und ausgewogen
- Kreisbeschriftungen sind gut lesbar
- Farben sind deutlich voneinander abgrenzbar
- Bei vielen Unterkreisen gibt es eine automatische Layout-Optimierung
- Die Darstellung ist responsive und passt sich der Bildschirmgröße an

### User Story 9: Zoom und Navigation

**Als** Nutzer
 **möchte ich** in komplexen Diagrammen zoomen und navigieren können
 **damit** ich auch bei vielen Ebenen die Übersicht behalte

**Akzeptanzkriterien:**

- Ich kann mit Mausrad oder Gesten zoomen
- Ich kann das Diagramm verschieben (Pan)
- Es gibt Zoom-In und Zoom-Out Buttons
- Ein "Fit to Screen" Button zeigt das gesamte Diagramm
- Die Zoom-Stufe bleibt beim Bearbeiten erhalten
- Die Performance bleibt auch bei vielen Kreisen gut

### User Story 10: Neues Diagramm starten

**Als** Nutzer
 **möchte ich** ein neues, leeres Diagramm beginnen können
 **damit** ich eine neue Organisationsstruktur von Grund auf erstellen kann

**Akzeptanzkriterien:**

- Es gibt eine "Neues Diagramm" Funktion
- Bei ungespeicherten Änderungen erscheint eine Warnung
- Nach Bestätigung wird ein leeres Diagramm mit einem einzelnen Hauptkreis angelegt
- Der Hauptkreis hat einen Standardnamen (z.B. "Organisation")
- Ich kann direkt mit dem Aufbau der Struktur beginnen

------

**Technische Hinweise:**

- Standardfarbe könnte z.B. #95a5a6 (Grau) sein
- JSON-Schema sollte dokumentiert werden
- SVG-Export sollte Schriftarten einbetten oder Web-Safe-Fonts nutzen
// Programma di default del Winter Camp 2026.
// Lo staff può modificarlo dal sito (Area staff); questa versione resta come "originale".
//
// Campi di ogni attività:
//   start     "HH:MM" (obbligatorio, usato per calcolare attività corrente/prossima)
//   end       "HH:MM" (facoltativo: se manca, finisce quando inizia la successiva)
//   title     nome dell'attività
//   icon      facoltativa: caffe | posate | bibbia | fiamma | alba | persone | valigia | musica |
//             lampadina | stelline | luna | neve | punto  (se manca, viene scelta dal titolo)
//   color     facoltativo: blu | indaco | viola | rosa | rosso | arancio | giallo | verde | acqua | grigio
//   timeLabel testo mostrato al posto dell'orario (es. "Dopo cena")
//   approx    true se l'orario è indicativo
//   tbd       true se l'attività è ancora da definire
//   place, note  facoltativi
// Il coprifuoco (curfew) compare in fondo a ogni giornata tranne l'ultima.

export const PROGRAMMA_DEFAULT = {
  curfew: "00:00",
  days: [
    {
      date: "2026-12-28",
      name: "Lunedì",
      items: [
        { id: "lun-checkin", start: "08:30", end: "11:00", title: "Check-in" },
        { id: "lun-s1", start: "11:30", end: "13:00", title: "Sessione 1" },
        { id: "lun-pranzo", start: "13:00", end: "15:00", title: "Pranzo" },
        { id: "lun-libero", start: "15:00", end: "17:00", title: "Tempo libero" },
        { id: "lun-break", start: "18:00", end: "18:30", title: "Break", icon: "caffe", color: "grigio" },
        { id: "lun-s2", start: "18:30", end: "20:30", title: "Sessione 2" },
        { id: "lun-cena", start: "20:30", title: "Cena Galà" },
        { id: "lun-after", start: "22:00", title: "Chic Night" }
      ]
    },
    {
      date: "2026-12-29",
      name: "Martedì",
      items: [
        { id: "mar-colazione", start: "07:30", end: "08:30", title: "Colazione" },
        { id: "mar-onehour", start: "08:30", end: "09:30", title: "One hour" },
        { id: "mar-devo", start: "09:30", end: "10:00", title: "Devozionale" },
        { id: "mar-gruppi", start: "10:00", end: "11:00", title: "Gruppi a tavola" },
        { id: "mar-break1", start: "11:00", end: "11:30", title: "Break", icon: "caffe", color: "grigio" },
        { id: "mar-s3", start: "11:30", end: "13:00", title: "Sessione 3" },
        { id: "mar-pranzo", start: "13:00", end: "15:00", title: "Pranzo" },
        { id: "mar-libero", start: "15:00", end: "17:00", title: "Tempo libero" },
        { id: "mar-workshop", start: "17:00", end: "18:00", title: "Workshop" },
        { id: "mar-break2", start: "18:00", end: "18:30", title: "Break", icon: "caffe", color: "grigio" },
        { id: "mar-s4", start: "18:30", end: "20:30", title: "Sessione 4" },
        { id: "mar-cena", start: "20:30", title: "Cena" },
        { id: "mar-after", start: "22:00", title: "Pigiama party" }
      ]
    },
    {
      date: "2026-12-30",
      name: "Mercoledì",
      items: [
        { id: "mer-colazione", start: "07:30", end: "08:30", title: "Colazione" },
        { id: "mer-onehour", start: "08:30", end: "09:30", title: "One hour" },
        { id: "mer-checkout", start: "09:30", end: "10:00", title: "Check-out" },
        { id: "mer-gruppi", start: "10:00", end: "11:00", title: "Gruppi a tavola" },
        { id: "mer-break", start: "11:00", end: "11:30", title: "Break", icon: "caffe", color: "grigio" },
        { id: "mer-s5", start: "11:30", end: "13:00", title: "Sessione 5" },
        { id: "mer-pranzo", start: "13:00", end: "15:00", title: "Pranzo" },
        { id: "mer-goodbye", start: "15:00", title: "Goodbye fest" }
      ]
    }
  ]
};

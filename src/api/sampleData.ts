import type { RuleSituation } from '../types';

export function createSampleSituations(): RuleSituation[] {
  return [
    {
      id: 'sample-a-3-1',
      lus: 'A',
      hole: 3,
      title: 'Schelpenpad rechts naast de green',
      situation:
        'De bal ligt op of belemmering van stand door het verharde schelpenpad rechts achter de green. De speler wil weten of dit een vast obstakel is of integraal deel van de baan.',
      rule_applied:
        'Regel 16.1 (Abnormale baanomstandigheid — Vast obstakel). Speler krijgt een gratis ontwijkprocedure binnen 1 stoklengte vanaf het dichtstbijzijnde punt zonder enige belemmering, niet dichter bij de hole.',
      notes:
        'Let op: het dichtstbijzijnde punt zonder belemmering kan soms in de hoge rough liggen; speler kiest zelf of hij de ontwijkprocedure neemt of de bal speelt zoals hij ligt.',
      author: 'Regelcommissie',
      photos: [
        {
          id: 'sample-photo-a3-1',
          fileId: 'sample-photo-a3-1',
          url: './sample-photos/schelpenpad-a3.svg',
          caption: 'Situatieschets schelpenpad en ontwijkpunt',
        },
      ],
      created_at: '2026-04-12T09:30:00.000Z',
      updated_at: '2026-04-12T09:30:00.000Z',
    },
    {
      id: 'sample-a-algemeen-1',
      lus: 'A',
      hole: null,
      title: 'Jong aangeplante bomen met steunpalen',
      situation:
        'Langs meerdere holes van Lus A staan jonge bomen met steunpalen en boomkorven. Spelers vragen of alleen de paal of de hele boom ontweken mag worden.',
      rule_applied:
        'Plaatselijke Regel (Verboden Speelzone — Regel 2.4 / 16.1f). Jonge aanplant met steunpaal, draad of korf is een verboden speelzone: de speler MOET deze verplicht zonder straf ontwijken.',
      notes: 'Geldt voor alle holes op Lus A. Geen strafslag, ontwijken is verplicht.',
      author: 'Regelcommissie',
      photos: [],
      created_at: '2026-04-10T14:15:00.000Z',
      updated_at: '2026-04-10T14:15:00.000Z',
    },
    {
      id: 'sample-b-6-1',
      lus: 'B',
      hole: 6,
      title: 'Rode hindernis links langs het water — ingangspunt onduidelijk',
      situation:
        'Bal verdwijnt links in de bosschages langs het rode hindernisgebied. De rode palen staan iets verder naar binnen dan de rand van de bomen.',
      rule_applied:
        'Regel 17.1d (Rode hindernis). Eerst vaststellen of het zeker of vrijwel zeker is (95%) dat de bal in de hindernis ligt. Zo ja: met 1 strafslag keuze uit (1) slag en afstand, (2) achterwaarts op de lijn, of (3) zijwaarts binnen 2 stoklengtes vanaf het punt waar de bal de grens laatst kruiste.',
      notes:
        'Als het NIET vrijwel zeker is dat de bal in de hindernis ligt, moet de bal als verloren buiten de hindernis worden behandeld (Regel 18.2 — slag en afstand).',
      author: 'Jan de Vries',
      photos: [
        {
          id: 'sample-photo-b6-1',
          fileId: 'sample-photo-b6-1',
          url: './sample-photos/rode-hindernis-b6.svg',
          caption: 'Grens van de rode hindernis en ingangspunt',
        },
      ],
      created_at: '2026-05-03T11:20:00.000Z',
      updated_at: '2026-05-03T11:20:00.000Z',
    },
    {
      id: 'sample-c-8-1',
      lus: 'C',
      hole: 8,
      title: 'Buiten de baan (Out of Bounds) rechts langs het hek',
      situation:
        'De bal ligt net tegen het hek aan de rechterkant, maar de witte palen staan aan de binnenzijde van de greppel. Speler denkt dat de bal nog in de baan ligt omdat hij voor het hek ligt.',
      rule_applied:
        'Regel 18.2 (Bal buiten de baan). De grens wordt bepaald door de baanzijde van de witte palen op grondniveau, NIET door het hek erachter. Ligt de hele bal voorbij de lijn tussen de witte palen, dan is de bal Out of Bounds (1 strafslag, slag en afstand).',
      notes: 'Witte palen mogen nooit worden verplaatst (grensvoorwerpen, Regel 8.1a).',
      author: 'Regelcommissie',
      photos: [
        {
          id: 'sample-photo-c8-1',
          fileId: 'sample-photo-c8-1',
          url: './sample-photos/out-of-bounds-c8.svg',
          caption: 'Witte palen vóór het hek bepalen de baangrens',
        },
      ],
      created_at: '2026-05-18T16:45:00.000Z',
      updated_at: '2026-05-18T16:45:00.000Z',
    },
    {
      id: 'sample-par3-4-1',
      lus: 'PAR3',
      hole: 4,
      title: 'Tijdelijk water in de greenside bunker',
      situation:
        'Na zware regenval staat er een grote plas water in de bunker rechts van de green. De bal ligt volledig onder water in de bunker.',
      rule_applied:
        'Regel 16.1c (Abnormale baanomstandigheid in bunker). Optie 1 (gratis): droppen binnen 1 stoklengte vanaf het dichtstbijzijnde punt zonder belemmering (of punt van maximale ontwijking) IN de bunker. Optie 2 (1 strafslag): achterwaarts op de lijn buiten de bunker.',
      notes: 'Gratis buiten de bunker droppen is alleen toegestaan als de hele bunker als GUR is gemarkeerd door de commissie.',
      author: 'Pieter Bakker',
      photos: [
        {
          id: 'sample-photo-par3-4-1',
          fileId: 'sample-photo-par3-4-1',
          url: './sample-photos/water-bunker-par3-4.svg',
          caption: 'Tijdelijk water in de greenside bunker',
        },
        {
          id: 'sample-photo-par3-4-2',
          fileId: 'sample-photo-par3-4-2',
          url: './sample-photos/schelpenpad-a3.svg',
          caption: 'Tweede voorbeeldfoto om meerdere foto’s te testen',
        },
      ],
      created_at: '2026-06-01T08:10:00.000Z',
      updated_at: '2026-06-01T08:10:00.000Z',
    },
  ];
}

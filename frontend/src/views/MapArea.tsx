// Pełnoekranowa mapa + nakładki: kontrolki (Warstwy, Legenda), zgłoszenie, baner wskazywania punktu.
// W nawigacji zamiast nakładek - widok w trakcie trasy (NavigationView).
import { BarrierPopup } from '../components/BarrierPopup'
import { useState } from 'react'
import { useApp, useAppData } from '../app/context'
import { openReport, useMapClick } from '../app/mapActions'
import { MY_PLACE_PINS, MY_PLACES } from '../app/myPlaces'
import { fromPlace, fromSearchResult, type SelectedPlace } from '../app/selectedPlace'
import { useMapObjects } from '../app/useMapObjects'
import { useNavigation } from '../app/useNavigation'
import { useActiveRoute } from '../app/useRoute'
import { AlertIcon, PinIcon } from '../components/icons'
import { InstitutionPopup } from '../components/InstitutionPopup'
import { Legend } from '../components/Legend'
import { MapView, type MapPopup } from '../components/MapView'
import { placeKindLabel } from '../components/placeCategories'
import { showsOfficeAccess } from '../components/officeAccess'
import { PlacePopup } from '../components/PlacePopup'
import { ReportPopup } from '../components/ReportPopup'
import { LayersDrawer } from './LayersDrawer'
import { NavigationView } from './NavigationView'

const KRAKOW_CENTER: [number, number] = [50.063, 19.927]

function usePopup(): MapPopup | null {
  const [{ mapSelection, selectedBarrier }, dispatch] = useApp()
  const { institutions, barriers, refreshBarriers } = useAppData()
  const close = () => dispatch({ type: 'selectOnMap', selection: null })
  // „Zgłoś problem tutaj” w okienku: panel zgłoszenia z tym miejscem (#95)
  const report = (label: string, point: { lat: number; lon: number }) => () => {
    close()
    openReport(dispatch, { label, point })
  }

  if (mapSelection?.kind === 'institution') {
    const institution = institutions.find((i) => i.id === mapSelection.id)
    if (!institution?.location) return null
    const point = institution.location.point
    return {
      key: `institution:${institution.id}`,
      point: institution.location.point,
      render: () => (
        <InstitutionPopup
          key={institution.id}
          institution={institution}
          onClose={close}
          onReport={report(institution.name, point)}
        />
      ),
    }
  }
  if (mapSelection?.kind === 'search') {
    const result = mapSelection.result
    return {
      key: result.id,
      point: result.point,
      render: () => (
        <PlacePopup
          key={result.id}
          result={result}
          onClose={close}
          onReport={report(result.label, result.point)}
        />
      ),
    }
  }
  // Bariera kliknięta na mapie; zgłoszenie użytkownika dodatkowo z głosowaniem (#62)
  const clicked = mapSelection ? undefined : barriers.find((b) => b.id === selectedBarrier)
  if (clicked && !clicked.report) {
    return {
      key: clicked.id,
      point: clicked.location,
      render: () => <BarrierPopup key={clicked.id} barrier={clicked} />,
    }
  }
  const reported = clicked
  if (reported) {
    return {
      key: reported.id,
      point: reported.location,
      render: () => (
        <ReportPopup
          key={reported.id}
          barrier={reported}
          onClose={() => dispatch({ type: 'selectBarrier', id: null })}
          onVoted={refreshBarriers}
        />
      ),
    }
  }
  return null
}

export function MapArea() {
  const [state, dispatch] = useApp()
  const data = useAppData()
  const { active, variants } = useActiveRoute()
  const onMapClick = useMapClick()
  const popup = usePopup()
  const nav = useNavigation()
  // Przesunięcie mapy ręką w nawigacji wyłącza podążanie kamery - „Wyśrodkuj” je przywraca
  const [follow, setFollow] = useState(true)
  const navigating = nav.mode !== null
  const { pickTarget, layers, mapSelection, selectedBarrier } = state
  const pickLetter =
    pickTarget === 'origin'
      ? 'A'
      : pickTarget === 'destination'
        ? 'B'
        : typeof pickTarget === 'object' && pickTarget !== null
          ? String(pickTarget.waypoint + 1)
          : pickTarget
            ? '!'
            : null
  // Mapa i legenda pokazują tylko warstwy włączone chipami (#90)
  // Wyniki „Pokaż wszystkie” (np. „hotele”): na mapie tylko one - reszta warstw wraca po „Wyczyść”
  const showingResults = !!state.resultSet
  // Przy wyznaczonej trasie - tylko obiekty do 100 m od niej (przełącznik w panelu bocznym)
  const { visible } = useMapObjects()
  const showBarriers = !showingResults && (layers.barriers || layers.reports)
  // Zaznaczenie na mapie (okienko) + karta w panelu (plan §6)
  const select = (selection: SelectedPlace) => {
    dispatch({ type: 'selectOnMap', selection })
    dispatch({ type: 'openPanel', panel: { kind: 'place', place: selection } })
  }

  // Punkty „Moich Miejsc” widać, gdy otwarta jest ich lista albo karta
  const mine =
    mapSelection?.kind === 'mine' ? MY_PLACES.find((p) => p.id === mapSelection.id) : undefined
  const showMine = !!mine || (state.panel.kind === 'list' && state.panel.list === 'mine')

  return (
    <div className="map-wrap">
      <MapView
        rateOffices={showsOfficeAccess(state.profile)}
        center={KRAKOW_CENTER}
        zoom={14}
        places={visible.places}
        onPlaceClick={(place) => select(fromPlace(place, placeKindLabel(place)))}
        route={active}
        routeVariants={navigating ? [] : variants}
        selectedRoute={state.variant}
        origin={state.origin?.point ?? null}
        destination={state.destination?.point ?? null}
        waypoints={state.waypoints
          .filter((waypoint): waypoint is NonNullable<typeof waypoint> => waypoint !== null)
          .map((waypoint) => waypoint.point)}
        reportPoint={state.reportPoint?.point ?? null}
        selectedSegment={state.segment}
        pickLabel={pickLetter}
        onMapClick={onMapClick}
        onSegmentClick={(segment) => dispatch({ type: 'setSegment', segment })}
        onBoundsChange={(bbox) =>
          dispatch({ type: 'setMapView', bbox, center: state.mapCenter ?? centerOf(bbox) })
        }
        institutions={visible.institutions}
        selectedInstitution={mapSelection?.kind === 'institution' ? mapSelection.id : null}
        onInstitutionSelect={(id) => select({ kind: 'institution', id })}
        popup={navigating ? null : popup}
        onPopupClose={() => {
          dispatch({ type: 'selectOnMap', selection: null })
          // okienko bariery zamyka się razem z jej zaznaczeniem
          if (selectedBarrier) dispatch({ type: 'selectBarrier', id: null })
        }}
        searchPin={mapSelection?.kind === 'search' ? mapSelection.result.point : null}
        resultPins={state.resultSet?.results ?? (showMine ? MY_PLACE_PINS : undefined)}
        onResultPinClick={(result) =>
          select(
            result.id.startsWith('mine:')
              ? { kind: 'mine', id: result.id }
              : fromSearchResult(result),
          )
        }
        onViewChange={(center) =>
          state.mapBbox && dispatch({ type: 'setMapView', bbox: state.mapBbox, center })
        }
        barriers={visible.barriers}
        showBarriers={showBarriers}
        selectedBarrier={state.selectedBarrier}
        onBarrierSelect={(id) => dispatch({ type: 'selectBarrier', id })}
        dataGaps={showingResults ? null : data.dataGaps}
        focus={state.mapFocus}
        baseMap={state.baseMap}
        navigation={
          navigating && nav.fix
            ? { point: nav.fix.point, heading: nav.fix.heading ?? nav.progress?.heading ?? 0 }
            : null
        }
        follow={follow}
        onFollowChange={setFollow}
      />
      {navigating ? (
        <NavigationView
          nav={nav}
          follow={follow}
          onRecenter={() => setFollow(true)}
          onExit={() => {
            setFollow(true)
            dispatch({ type: 'stopNavigation' })
          }}
        />
      ) : (
        <MapOverlays />
      )}
    </div>
  )
}

/** Nakładki podglądu mapy - chowane w nawigacji */
function MapOverlays() {
  const [state, dispatch] = useApp()
  const { route, otherRoutes } = useActiveRoute()
  const { pickTarget, layers } = state
  const pickLetter =
    pickTarget === 'origin' ? 'A' : pickTarget === 'destination' ? 'B' : pickTarget ? '!' : null
  const { visible } = useMapObjects()
  return (
    <>
      <div className="map-controls">
        <LayersDrawer />
        <Legend
          showRoute={!!route}
          showBaseline={!!route?.baseline && !route.is_mock}
          showInstitutions={visible.institutions.length > 0}
          otherRoutes={otherRoutes}
          barrierTypes={[...new Set(visible.barriers.map((b) => b.type))]}
          showPlaces={visible.places.length > 0}
          showDataGaps={layers.gaps}
        />
      </div>
      <button
        type="button"
        className="map-report-button"
        // na telefonie rozwinięty dolny panel zakrywa mapę - przycisk chowa się, żeby nie zasłaniać panelu
        data-sheet-open={state.sidebarOpen}
        aria-pressed={pickTarget === 'report'}
        onClick={() => {
          if (pickTarget === 'report') {
            dispatch({ type: 'setPickTarget', target: null })
            return
          }
          // panel zgłoszenia + wskazywanie miejsca kliknięciem; z klawiatury: adres w panelu
          if (state.panel.kind !== 'report') openReport(dispatch, null)
          dispatch({ type: 'setPickTarget', target: 'report' })
        }}
      >
        <AlertIcon size={20} />
        <span>Zgłoś problem</span>
      </button>
      {pickLetter && (
        <div className="map-banner">
          <PinIcon size={18} />
          <span>
            {pickTarget === 'report' ? (
              'Kliknij na mapie, aby wskazać miejsce bariery'
            ) : (
              <>
                Kliknij na mapie, aby ustawić punkt <strong>{pickLetter}</strong>
              </>
            )}
          </span>
          <button
            type="button"
            className="banner-button"
            onClick={() => dispatch({ type: 'setPickTarget', target: null })}
          >
            Anuluj
          </button>
        </div>
      )}
      {state.routeLoading && (
        <div className="map-loading" aria-hidden="true">
          <span className="spinner" /> Szukam trasy…
        </div>
      )}
    </>
  )
}

function centerOf(bbox: string) {
  const [s, w, n, e] = bbox.split(',').map(Number)
  return { lat: (s + n) / 2, lon: (w + e) / 2 }
}

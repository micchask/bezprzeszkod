import type { Barrier } from '../api/client'
import { BARRIER_LABEL } from './barrierStyle'

interface Props {
  barrier: Barrier
}

/** Okienko bariery z danych (schody, bruk, nachylenie…) po kliknięciu na mapie. */
export function BarrierPopup({ barrier }: Props) {
  return (
    <div className="institution-popup">
      <p className="institution-kind">{BARRIER_LABEL[barrier.type]}</p>
      <h2 tabIndex={-1}>{barrier.description}</h2>
      {barrier.street && <p className="meta">{barrier.street}</p>}
      {!!barrier.length_m && (
        <p className="meta">Długość odcinka: {Math.round(barrier.length_m)} m</p>
      )}
      <p className="meta">Źródło danych: {barrier.source}</p>
    </div>
  )
}

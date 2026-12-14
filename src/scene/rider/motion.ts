import { journey } from '../../store/journey'
import { LENGTH } from '../path'
import { WHEEL_RADIUS } from '../../config/models'

/** Distance travelled (scene units) — wheels and pedals derive from it, so reverse spins backwards. */
export const travelled = () => journey.current * LENGTH
export const wheelAngle = () => -travelled() / WHEEL_RADIUS
export const crankAngle = () => -travelled() * 0.9

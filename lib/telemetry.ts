export const TELEMETRY_EVENT = 'osteon:telemetry'
export const CALLOUT_EVENT = 'osteon:callout'

export interface CameraTelemetry {
  az: number
  el: number
  zoom: number
}

export interface CalloutScreenPosition {
  x: number
  y: number
  visible: boolean
}

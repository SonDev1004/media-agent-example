/**
 * Supported camera brands and their types
 */
export type CameraType =
  | 'Dahua'
  | 'KBVision'
  | 'Hikvision'
  | 'Tiandy'
  | 'EZviz'
  | 'Vivotek'
  | 'UNV'
  | 'Avtech'
  | 'Axis'
  | 'Bosch'
  | 'Samsung'
  | 'Generic'

/**
 * Camera connection credentials
 */
export interface CameraCredentials {
  ip: string
  port: number
  username: string
  password: string
  channel?: number // Default: 1
  subtype?: number // 0 = main stream, 1 = sub stream
}

/**
 * Camera information with type and credentials
 */
export interface CameraInfo extends CameraCredentials {
  deviceType: CameraType
  serial?: string
}

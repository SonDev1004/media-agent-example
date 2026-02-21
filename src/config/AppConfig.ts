/**
 * Environment variable names
 */
const ENV_KEYS = {
  NODE_ENV: 'NODE_ENV',
  PORT: 'PORT',
  FFMPEG_PATH: 'FFMPEG_PATH',
  STREAM_ROOT_PATH: 'STREAM_ROOT_PATH',
  STREAM_DATA_PATH: 'STREAM_DATA_PATH',
  NODE_ID: 'NODE_ID',
  CONTROL_API_URL: 'CONTROL_API_URL',
  HEARTBEAT_INTERVAL_MS: 'HEARTBEAT_INTERVAL_MS',
  HLS_SEGMENT_DURATION: 'HLS_SEGMENT_DURATION',
  HLS_SEGMENTS_TO_RETAIN: 'HLS_SEGMENTS_TO_RETAIN',
  RECORDING_CHUNK_DURATION: 'RECORDING_CHUNK_DURATION',
  RECORDING_PATH: 'RECORDING_PATH'
} as const

/**
 * Get environment variable with default value
 */
function getEnv(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue
}

/**
 * Parse integer from environment variable
 */
function getEnvInt(key: string, defaultValue: number): number {
  const value = process.env[key]
  if (!value) return defaultValue

  const parsed = parseInt(value, 10)
  if (isNaN(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${key}: must be a positive integer (got: ${value})`)
  }
  return parsed
}

/**
 * Get environment type
 */
function getNodeEnv(): 'development' | 'production' | 'test' {
  const env = process.env.NODE_ENV
  if (env === 'production' || env === 'test') return env

  return 'development'
}

/**
 * Validation URL format
 */
function validateUrl(url: string, fieldName: string): void {
  try {
    new URL(url)
  } catch {
    throw new Error(`Invalid ${fieldName}: must be a valid URL (got: ${url})`)
  }
}

/**
 * Initialize and validate configuration
 */
function initConfig() {
  const nodeEnv = getNodeEnv()
  const controlApiUrl = getEnv(ENV_KEYS.CONTROL_API_URL, 'http://localhost:8080/api/heartbeat')

  // Validate URL
  validateUrl(controlApiUrl, ENV_KEYS.CONTROL_API_URL)

  return {
    /**
     * Current environment (development, production, test)
     */
    env: nodeEnv,

    /**
     * Check if running in production
     */
    isProduction: nodeEnv === 'production',

    /**
     * Check if running in development
     */
    isDevelopment: nodeEnv === 'development',

    /**
     * Check if running in test
     */
    isTest: nodeEnv === 'test',

    /**
     * Server configuration
     */
    server: {
      port: getEnvInt(ENV_KEYS.PORT, 3000)
    },

    /**
     * FFmpeg configuration
     */
    ffmpeg: {
      path: getEnv(ENV_KEYS.FFMPEG_PATH, '/usr/local/bin/ffmpeg')
    },

    /**
     * Stream configuration
     */
    stream: {
      rootPath: getEnv(ENV_KEYS.STREAM_ROOT_PATH, './streams'),
      dataPath: getEnv(ENV_KEYS.STREAM_DATA_PATH, './data/streams.json'),

      hls: {
        segmentDuration: getEnvInt(ENV_KEYS.HLS_SEGMENT_DURATION, 6),
        segmentsToRetain: getEnvInt(ENV_KEYS.HLS_SEGMENTS_TO_RETAIN, 10)
      },

      recording: {
        chunkDuration: getEnvInt(ENV_KEYS.RECORDING_CHUNK_DURATION, 180),
        path: getEnv(ENV_KEYS.RECORDING_PATH, './recordings')
      }
    },

    /**
     * Node Identity
     */
    node: {
      id: getEnv(ENV_KEYS.NODE_ID, 'media-node-1')
    },

    /**
     * Control server integration
     */
    control: {
      apiUrl: controlApiUrl,
      heartbeatIntervalMs: getEnvInt(ENV_KEYS.HEARTBEAT_INTERVAL_MS, 5000)
    }
  } as const
}

/**
 * Application configuration (singleton)
 */
export const AppConfig = initConfig()

/**
 * Type-safe config type
 */
export type AppConfigType = typeof AppConfig

/**
 * Print configuration (for debugging)
 */
export function printConfig(): void {
  console.log('📋 Application Configuration:')
  console.log(`  Environment: ${AppConfig.env}`)
  console.log(`  Port: ${AppConfig.server.port}`)
  console.log(`  Node ID: ${AppConfig.node.id}`)
  console.log(`  FFmpeg: ${AppConfig.ffmpeg.path}`)
  console.log(`  Stream Root: ${AppConfig.stream.rootPath}`)
  console.log(`  Control API: ${AppConfig.control.apiUrl}`)
}

// export const AppConfig = {
//     ffmpegPath: "/usr/local/bin/ffmpeg",
//     streamDataPath: "./data/streams.json",
//
//     // Heartbeat configuration - GỬI VỀ CONTROL SERVER (backend khác)
//     nodeId: process.env.NODE_ID || "media-1",
//     controlApiUrl: process.env.CONTROL_API || "http://localhost:8080/api/heartbeat", // ← Server backend khác
//     heartbeatIntervalMs: parseInt(process.env.HEARTBEAT_INTERVAL || "5000"),
//
//     // Stream configuration
//     streamRootPath: "./streams",
//
//     // Server configuration (media agent server)
//     port: parseInt(process.env.PORT || "3000"),
// }

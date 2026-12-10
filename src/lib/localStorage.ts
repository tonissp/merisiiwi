const gameStateKey = 'gameState'
const gameStatesKey = 'gameStates'

type StoredGameState = {
  guesses: string[][]
  solution: string
}

type StoredGameStates = { [dayIndex: string]: StoredGameState }

export const loadAllGameStatesFromLocalStorage = (): StoredGameStates => {
  const states = localStorage.getItem(gameStatesKey)
  return states ? (JSON.parse(states) as StoredGameStates) : {}
}

export const saveGameStateToLocalStorage = (
  dayIndex: number,
  gameState: StoredGameState
) => {
  const states = loadAllGameStatesFromLocalStorage()
  if (gameState.guesses.length === 0 && !states[dayIndex]) {
    return
  }
  states[dayIndex] = gameState
  localStorage.setItem(gameStatesKey, JSON.stringify(states))
}

export const loadGameStateFromLocalStorage = (
  dayIndex: number,
  solution: string
): StoredGameState | null => {
  const stored = loadAllGameStatesFromLocalStorage()[dayIndex]
  if (stored) {
    return stored.solution === solution ? stored : null
  }
  // Fall back to the legacy single-game save from before per-day saves existed
  const legacy = localStorage.getItem(gameStateKey)
  const legacyState = legacy ? (JSON.parse(legacy) as StoredGameState) : null
  return legacyState?.solution === solution ? legacyState : null
}

const gameStatKey = 'gameStats'

export type GameStats = {
  winDistribution: number[]
  gamesFailed: number
  currentStreak: number
  bestStreak: number
  totalGames: number
  successRate: number
}

export const saveStatsToLocalStorage = (gameStats: GameStats) => {
  localStorage.setItem(gameStatKey, JSON.stringify(gameStats))
}

export const loadStatsFromLocalStorage = () => {
  const stats = localStorage.getItem(gameStatKey)
  return stats ? (JSON.parse(stats) as GameStats) : null
}

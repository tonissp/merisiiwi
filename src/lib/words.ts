import { WORDS } from '../constants/wordlist'
import { VALIDGUESSES } from '../constants/validGuesses'
import { CONFIG } from '../constants/config'

export const isWordInWordList = (word: string) => {
  return WORDS.includes(word) || VALIDGUESSES.includes(word)
}

export const isWinningWord = (word: string, target: string = solution) => {
  return target === word
}

const msInDay = 86400000

const getEpochMs = () => new Date(CONFIG.startDate).valueOf()

export const getTodayIndex = () =>
  Math.floor((Date.now() - getEpochMs()) / msInDay)

export const getWordForIndex = (index: number) =>
  WORDS[((index % WORDS.length) + WORDS.length) % WORDS.length]

// Calendar date (local midnight) on which the given day index starts
export const getDateForIndex = (index: number) => {
  const start = new Date(CONFIG.startDate)
  return new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate() + index
  )
}

export const getIndexForDate = (date: Date) => {
  const start = getDateForIndex(0)
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((day.valueOf() - start.valueOf()) / msInDay)
}

export const getWordOfDay = () => {
  const index = getTodayIndex()
  const nextday = (index + 1) * msInDay + getEpochMs()

  return {
    solution: getWordForIndex(index),
    solutionIndex: index,
    tomorrow: nextday,
  }
}

export const { solution, solutionIndex, tomorrow } = getWordOfDay()

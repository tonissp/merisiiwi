import { InformationCircleIcon } from '@heroicons/react/outline'
import { ChartBarIcon } from '@heroicons/react/outline'
import { TranslateIcon } from '@heroicons/react/outline'
import { CalendarIcon } from '@heroicons/react/outline'
import { useState, useEffect, useRef } from 'react'
import { Alert } from './components/alerts/Alert'
import { Grid } from './components/grid/Grid'
import { Keyboard } from './components/keyboard/Keyboard'
import { AboutModal } from './components/modals/AboutModal'
import { InfoModal } from './components/modals/InfoModal'
import { StatsModal } from './components/modals/StatsModal'
import { TranslateModal } from './components/modals/TranslateModal'
import { CalendarModal } from './components/modals/CalendarModal'
import {
  isWordInWordList,
  isWinningWord,
  solutionIndex as todayIndex,
  getDateForIndex,
  getTodayIndex,
  getWordForIndex,
} from './lib/words'
import { addStatsForCompletedGame, loadStats } from './lib/stats'
import {
  loadGameStateFromLocalStorage,
  saveGameStateToLocalStorage,
} from './lib/localStorage'

import { CONFIG } from './constants/config'
import ReactGA from 'react-ga'
import '@bcgov/bc-sans/css/BCSans.css'
import './i18n'
import { withTranslation, WithTranslation } from 'react-i18next'

const ALERT_TIME_MS = 2000

const loadDay = (dayIndex: number) => {
  const daySolution = getWordForIndex(dayIndex)
  const guesses =
    loadGameStateFromLocalStorage(dayIndex, daySolution)?.guesses ?? []
  const won = guesses.map((guess) => guess.join('')).includes(daySolution)
  const lost = !won && guesses.length >= CONFIG.tries
  return { guesses, won, lost }
}

const App: React.FC<WithTranslation> = ({ t, i18n, tReady }) => {
  const [dayIndex, setDayIndex] = useState(todayIndex)
  const solution = getWordForIndex(dayIndex)
  const [initialDay] = useState(() => loadDay(todayIndex))
  const [currentGuess, setCurrentGuess] = useState<Array<string>>([])
  const [isGameWon, setIsGameWon] = useState(initialDay.won)
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false)
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false)
  const [isNotEnoughLetters, setIsNotEnoughLetters] = useState(false)
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false)
  const [isI18nModalOpen, setIsI18nModalOpen] = useState(false)
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false)
  const [isWordNotFoundAlertOpen, setIsWordNotFoundAlertOpen] = useState(false)
  const [isGameLost, setIsGameLost] = useState(initialDay.lost)
  const [successAlert, setSuccessAlert] = useState('')
  const [guesses, setGuesses] = useState<string[][]>(initialDay.guesses)
  const TRACKING_ID = CONFIG.googleAnalytics

  if (TRACKING_ID && process.env.NODE_ENV !== 'test') {
    ReactGA.initialize(TRACKING_ID)
    ReactGA.pageview(window.location.pathname)
  }
  const [stats, setStats] = useState(() => loadStats())

  useEffect(() => {
    saveGameStateToLocalStorage(dayIndex, { guesses, solution })
  }, [guesses, dayIndex, solution])

  const showGameEnd = (won: boolean) => {
    if (won) {
      const WIN_MESSAGES = t('winMessages', { returnObjects: true })
      setSuccessAlert(
        WIN_MESSAGES[Math.floor(Math.random() * WIN_MESSAGES.length)]
      )
    }
    setTimeout(() => {
      if (won) {
        setSuccessAlert('')
      }
      setIsStatsModalOpen(true)
    }, ALERT_TIME_MS)
  }

  const hasShownInitialGameEnd = useRef(false)
  useEffect(() => {
    if (!tReady || hasShownInitialGameEnd.current) {
      return
    }
    hasShownInitialGameEnd.current = true
    if (initialDay.won || initialDay.lost) {
      showGameEnd(initialDay.won)
    }
    // Only show the end-of-game popup for a game already finished on page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tReady])

  const selectDay = (index: number) => {
    const day = loadDay(index)
    setDayIndex(index)
    setGuesses(day.guesses)
    setIsGameWon(day.won)
    setIsGameLost(day.lost)
    setCurrentGuess([])
    setSuccessAlert('')
    setIsCalendarModalOpen(false)
    setIsStatsModalOpen(false)
  }

  const openCalendar = () => {
    setIsStatsModalOpen(false)
    setIsCalendarModalOpen(true)
  }

  const onChar = (value: string) => {
    if (
      currentGuess.length < solution.length &&
      guesses.length < CONFIG.tries &&
      !isGameWon
    ) {
      let newGuess = currentGuess.concat([value])
      setCurrentGuess(newGuess)
    }
  }

  const onDelete = () => {
    setCurrentGuess(currentGuess.slice(0, -1))
  }

  const onEnter = () => {
    if (isGameWon || isGameLost) {
      return
    }
    if (!(currentGuess.length === solution.length)) {
      setIsNotEnoughLetters(true)
      return setTimeout(() => {
        setIsNotEnoughLetters(false)
      }, ALERT_TIME_MS)
    }

    if (!isWordInWordList(currentGuess.join(''))) {
      setIsWordNotFoundAlertOpen(true)
      return setTimeout(() => {
        setIsWordNotFoundAlertOpen(false)
      }, ALERT_TIME_MS)
    }
    const winningWord = isWinningWord(currentGuess.join(''), solution)

    if (
      currentGuess.length === solution.length &&
      guesses.length < CONFIG.tries &&
      !isGameWon
    ) {
      setGuesses([...guesses, currentGuess])
      setCurrentGuess([])
      const affectsStreak = dayIndex === getTodayIndex()

      if (winningWord) {
        setStats(addStatsForCompletedGame(stats, guesses.length, affectsStreak))
        setIsGameWon(true)
        return showGameEnd(true)
      }

      if (guesses.length === CONFIG.tries - 1) {
        setStats(
          addStatsForCompletedGame(stats, guesses.length + 1, affectsStreak)
        )
        setIsGameLost(true)
        showGameEnd(false)
      }
    }
  }
  let translateElement = <div></div>
  if (CONFIG.availableLangs.length > 1) {
    translateElement = (
      <TranslateIcon
        className="h-6 w-6 cursor-pointer"
        onClick={() => setIsI18nModalOpen(true)}
      />
    )
  }

  const isPastDay = dayIndex !== todayIndex
  const dayLabel = new Intl.DateTimeFormat(i18n.language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(getDateForIndex(dayIndex))

  return (
    <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8">
      <div
        className={`flex w-80 mx-auto items-center ${
          isPastDay ? 'mb-2' : 'mb-8'
        }`}
      >
        <h1 className="text-xl grow font-bold">
          {t('gameName', { language: CONFIG.language })}
        </h1>
        {translateElement}
        <InformationCircleIcon
          className="h-6 w-6 cursor-pointer"
          onClick={() => setIsInfoModalOpen(true)}
        />
        <CalendarIcon
          className="h-6 w-6 cursor-pointer"
          aria-label={t('previousDays')}
          onClick={openCalendar}
        />
        <ChartBarIcon
          className="h-6 w-6 cursor-pointer"
          onClick={() => setIsStatsModalOpen(true)}
        />
      </div>
      {isPastDay && (
        <button
          type="button"
          className="block mx-auto mb-6 text-sm text-indigo-700 hover:underline"
          onClick={openCalendar}
        >
          {t('playingDay', { date: dayLabel })}
        </button>
      )}
      <Grid guesses={guesses} currentGuess={currentGuess} solution={solution} />
      <Keyboard
        onChar={onChar}
        onDelete={onDelete}
        onEnter={onEnter}
        guesses={guesses}
        solution={solution}
      />
      <TranslateModal
        isOpen={isI18nModalOpen}
        handleClose={() => setIsI18nModalOpen(false)}
      />
      <InfoModal
        isOpen={isInfoModalOpen}
        handleClose={() => setIsInfoModalOpen(false)}
      />
      <CalendarModal
        isOpen={isCalendarModalOpen}
        handleClose={() => setIsCalendarModalOpen(false)}
        selectedIndex={dayIndex}
        onSelectDay={selectDay}
      />
      <StatsModal
        isOpen={isStatsModalOpen}
        handleClose={() => setIsStatsModalOpen(false)}
        guesses={guesses}
        gameStats={stats}
        isGameLost={isGameLost}
        isGameWon={isGameWon}
        handleShare={() => {
          setSuccessAlert(t('gameCopied'))
          return setTimeout(() => setSuccessAlert(''), ALERT_TIME_MS)
        }}
        handleOpenCalendar={openCalendar}
        solution={solution}
        solutionIndex={dayIndex}
      />
      <AboutModal
        isOpen={isAboutModalOpen}
        handleClose={() => setIsAboutModalOpen(false)}
      />

      <button
        type="button"
        className="mx-auto mt-8 flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 select-none"
        onClick={() => setIsAboutModalOpen(true)}
      >
        {t('about')}
      </button>

      <Alert message={t('notEnoughLetters')} isOpen={isNotEnoughLetters} />
      <Alert message={t('wordNotFound')} isOpen={isWordNotFoundAlertOpen} />
      <Alert message={t('solution', { solution })} isOpen={isGameLost} />
      <Alert
        message={successAlert}
        isOpen={successAlert !== ''}
        variant="success"
      />
    </div>
  )
}

export default withTranslation()(App)

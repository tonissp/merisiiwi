import { useEffect, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/outline'
import classnames from 'classnames'
import { useTranslation } from 'react-i18next'
import { BaseModal } from './BaseModal'
import { CONFIG } from '../../constants/config'
import { loadAllGameStatesFromLocalStorage } from '../../lib/localStorage'
import {
  getDateForIndex,
  getIndexForDate,
  getTodayIndex,
  getWordForIndex,
} from '../../lib/words'

type Props = {
  isOpen: boolean
  handleClose: () => void
  selectedIndex: number
  onSelectDay: (dayIndex: number) => void
}

type DayStatus = 'won' | 'lost' | 'started' | 'unplayed'

const getDayStatus = (
  states: ReturnType<typeof loadAllGameStatesFromLocalStorage>,
  dayIndex: number
): DayStatus => {
  const state = states[dayIndex]
  const solution = getWordForIndex(dayIndex)
  if (!state || state.solution !== solution || state.guesses.length === 0) {
    return 'unplayed'
  }
  if (state.guesses.some((guess) => guess.join('') === solution)) {
    return 'won'
  }
  return state.guesses.length >= CONFIG.tries ? 'lost' : 'started'
}

const monthStart = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1)

export const CalendarModal = ({
  isOpen,
  handleClose,
  selectedIndex,
  onSelectDay,
}: Props) => {
  const { t, i18n } = useTranslation()
  const [month, setMonth] = useState(() =>
    monthStart(getDateForIndex(selectedIndex))
  )

  useEffect(() => {
    if (isOpen) {
      setMonth(monthStart(getDateForIndex(selectedIndex)))
    }
  }, [isOpen, selectedIndex])

  const todayIndex = getTodayIndex()
  const firstMonth = monthStart(getDateForIndex(0))
  const lastMonth = monthStart(getDateForIndex(todayIndex))
  const canGoBack = month > firstMonth
  const canGoForward = month < lastMonth
  const states = isOpen ? loadAllGameStatesFromLocalStorage() : {}

  // Weeks start on Monday
  const leadingBlanks = (month.getDay() + 6) % 7
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate()
  const cells: (Date | null)[] = [
    ...Array.from(Array(leadingBlanks)).map(() => null),
    ...Array.from(Array(daysInMonth)).map(
      (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)
    ),
  ]

  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'narrow',
  })
  // January 1, 2024 was a Monday
  const weekdays = Array.from(Array(7)).map((_, i) =>
    weekdayFormat.format(new Date(2024, 0, 1 + i))
  )
  const monthLabel = new Intl.DateTimeFormat(i18n.language, {
    month: 'long',
    year: 'numeric',
  }).format(month)

  const changeMonth = (delta: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))

  return (
    <BaseModal
      title={t('previousDays')}
      isOpen={isOpen}
      handleClose={handleClose}
    >
      <div className="flex items-center justify-between mt-4 mb-2">
        <button
          type="button"
          aria-label={t('previousMonth')}
          className="p-1 rounded hover:bg-gray-100 disabled:opacity-25 disabled:hover:bg-transparent"
          disabled={!canGoBack}
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <span className="font-medium capitalize">{monthLabel}</span>
        <button
          type="button"
          aria-label={t('nextMonth')}
          className="p-1 rounded hover:bg-gray-100 disabled:opacity-25 disabled:hover:bg-transparent"
          disabled={!canGoForward}
          onClick={() => changeMonth(1)}
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs text-gray-500 mb-1">
        {weekdays.map((day, i) => (
          <div key={i}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) {
            return <div key={i} />
          }
          const dayIndex = getIndexForDate(date)
          const isPlayable = dayIndex >= 0 && dayIndex <= todayIndex
          const status = isPlayable ? getDayStatus(states, dayIndex) : null
          const classes = classnames(
            'h-9 rounded text-sm font-medium border-2',
            {
              'text-gray-300 border-transparent cursor-not-allowed':
                !isPlayable,
              'bg-white border-slate-200 hover:bg-slate-100':
                status === 'unplayed',
              'bg-yellow-100 border-yellow-500 hover:bg-yellow-200':
                status === 'started',
              'bg-green-500 border-green-500 text-white hover:bg-green-600':
                status === 'won',
              'bg-slate-400 border-slate-400 text-white hover:bg-slate-500':
                status === 'lost',
              'ring-2 ring-offset-1 ring-indigo-500':
                dayIndex === selectedIndex,
              'underline font-bold': dayIndex === todayIndex,
            }
          )
          return (
            <button
              key={i}
              type="button"
              className={classes}
              disabled={!isPlayable}
              onClick={() => onSelectDay(dayIndex)}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      {selectedIndex !== todayIndex && (
        <button
          type="button"
          className="mt-4 w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
          onClick={() => onSelectDay(todayIndex)}
        >
          {t('backToToday')}
        </button>
      )}
    </BaseModal>
  )
}

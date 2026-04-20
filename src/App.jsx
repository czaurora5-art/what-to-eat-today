import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import foods from './data/foods.json'

const FILTERS = [
  {
    key: 'budget',
    label: '15元内',
    emoji: '💸',
    priceRange: '15元内',
    badgeClass: 'bg-[#FFB86C] text-[#5A2800]',
    cardClass: 'bg-[#FFF0D2]',
    buttonClass: 'bg-[#FFB86C]',
    textClass: 'text-[#5A2800]',
  },
  {
    key: 'mid',
    label: '15-30元',
    emoji: '✨',
    priceRange: '15-30元',
    badgeClass: 'bg-[#FFE45E] text-[#564200]',
    cardClass: 'bg-[#FFF9CC]',
    buttonClass: 'bg-[#FFE45E]',
    textClass: 'text-[#564200]',
  },
  {
    key: 'premium',
    label: '30元以上',
    emoji: '🌟',
    priceRange: '30元以上',
    badgeClass: 'bg-[#7EE0B5] text-[#114933]',
    cardClass: 'bg-[#DDF8EA]',
    buttonClass: 'bg-[#7EE0B5]',
    textClass: 'text-[#114933]',
  },
]

const ALL_FILTER = {
  key: 'all',
  label: '全库随机',
  emoji: '🎲',
  badgeClass: 'bg-[#FF5D8F] text-white',
  cardClass: 'bg-[#FFD5E3]',
  buttonClass: 'bg-[#FF5D8F]',
  textClass: 'text-white',
}

const FILTER_META = {
  all: ALL_FILTER,
  budget: FILTERS[0],
  mid: FILTERS[1],
  premium: FILTERS[2],
}

const SHUFFLE_DURATION = 1600
const SHUFFLE_INTERVAL = 90

const FOOD_POOLS = {
  all: foods,
  budget: foods.filter((item) => item.priceRange === '15元内'),
  mid: foods.filter((item) => item.priceRange === '15-30元'),
  premium: foods.filter((item) => item.priceRange === '30元以上'),
}

const HERO_EMOJIS = ['🍜', '🍔', '🍣', '🍕']

const pickRandomFood = (pool) => pool[Math.floor(Math.random() * pool.length)]

const buildPreviewList = (pool, currentFood) =>
  pool.filter((item) => item.name !== currentFood.name).slice(0, 5)

function HeaderCard({ selectedFilter, totalCount }) {
  const activeMeta = FILTER_META[selectedFilter] ?? ALL_FILTER

  return (
    <header className="flat-panel relative overflow-hidden rounded-[36px] bg-[#FFFDF7] p-5">
      <div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-[#FFE45E]" />
      <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-[#7EE0B5]" />
      <div className="absolute bottom-3 right-20 h-10 w-10 rounded-full bg-[#FFB7CB]" />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="max-w-[220px]">
          <div className="inline-flex rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-[#2D2357]">
            WHAT TO EAT
          </div>
          <h1 className="mt-3 text-[36px] font-black tracking-[-0.06em] text-[#2D2357]">
            抽顿饭吧
          </h1>
          <p className="mt-2 text-sm font-bold text-[#6D658F]">今天不用纠结。</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-xs font-black text-[#2D2357]">
              {totalCount} 道菜单
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${activeMeta.badgeClass}`}
            >
              {activeMeta.emoji} {activeMeta.label}
            </span>
          </div>
        </div>

        <div className="relative flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-[32px] border-2 border-[#2D2357] bg-[#FFF2D8]">
          {HERO_EMOJIS.map((emoji, index) => (
            <span
              key={emoji}
              className={`hero-chip hero-chip-${index + 1} absolute flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2D2357] bg-white text-lg`}
            >
              {emoji}
            </span>
          ))}
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#2D2357] bg-white text-3xl shadow-[0_6px_0_0_#2D2357]">
            {selectedFilter === 'all' ? '🍽️' : '✨'}
          </div>
        </div>
      </div>
    </header>
  )
}

function ResultCard({ currentFood, selectedFilter, isShuffling }) {
  const activeMeta = FILTER_META[selectedFilter] ?? ALL_FILTER
  const previewList = buildPreviewList(
    FOOD_POOLS[selectedFilter] ?? foods,
    currentFood,
  )

  return (
    <section className="flat-panel relative overflow-hidden rounded-[36px] bg-[#FFFDF7] p-4">
      <div className="absolute inset-x-7 top-7 h-[214px] rounded-[28px] border-2 border-[#2D2357] bg-[#FFE45E]" />
      <div className="absolute inset-x-3 top-3 h-[226px] rounded-[32px] border-2 border-[#2D2357] bg-[#7EE0B5]" />

      <article
        className={`relative z-10 rounded-[32px] border-2 border-[#2D2357] bg-[#FFF4DE] p-5 ${isShuffling ? 'shuffling-card' : 'result-pop'}`}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-[#2D2357]">
            TODAY PICK
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-black ${activeMeta.badgeClass}`}
          >
            {activeMeta.emoji} {activeMeta.label}
          </span>
        </div>

        <div className="mt-6 text-center">
          <div className={`text-[96px] leading-none ${isShuffling ? 'emoji-bounce' : ''}`}>
            {currentFood.emoji}
          </div>
          <div className="mt-4 text-[34px] font-black tracking-[-0.06em] text-[#2D2357]">
            {currentFood.name}
          </div>
          <div className="mt-3 inline-flex rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-xs font-black text-[#6D658F]">
            {isShuffling ? '正在洗牌中' : currentFood.priceRange}
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full border-2 border-[#2D2357] bg-white">
          <div
            className={`h-full rounded-full ${activeMeta.buttonClass} ${
              isShuffling ? 'shuffle-progress' : 'w-full'
            }`}
          />
        </div>
      </article>

      <div className="mt-4 flex flex-wrap gap-2">
        {previewList.map((item, index) => (
          <span
            key={item.name}
            className="floating-chip rounded-full border-2 border-[#2D2357] bg-white px-3 py-2 text-sm font-bold text-[#2D2357]"
            style={{ animationDelay: `${index * 0.14}s` }}
          >
            {item.emoji} {item.name}
          </span>
        ))}
      </div>
    </section>
  )
}

function FilterButton({ option, count, active, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`pressable w-full rounded-[26px] border-2 border-[#2D2357] px-4 py-4 text-left ${option.cardClass} ${
        active ? 'ring-4 ring-[#2D2357]/12' : ''
      } disabled:cursor-not-allowed disabled:opacity-60`}
      style={{
        boxShadow: active
          ? '0 8px 0 0 rgba(45, 35, 87, 0.16)'
          : '0 8px 0 0 rgba(45, 35, 87, 0.08)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#2D2357] text-lg font-black ${option.badgeClass}`}
          >
            {option.emoji}
          </span>
          <div>
            <div className="text-base font-black tracking-[-0.03em] text-[#2D2357]">
              {option.label}
            </div>
            <div className="text-xs font-bold text-[#6D658F]">按预算抽取</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-xs font-black text-[#2D2357]">
            {count}
          </span>
          <span className="text-lg font-black text-[#2D2357]">→</span>
        </div>
      </div>
    </button>
  )
}

function ResultModal({ result, selectedFilter, onClose, onReplay, isShuffling }) {
  if (!result) return null

  const activeMeta = FILTER_META[selectedFilter] ?? ALL_FILTER

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2D2357]/28 px-4 pb-4 pt-12 sm:items-center">
      <div className="result-pop relative w-full max-w-sm overflow-hidden rounded-[36px] border-2 border-[#2D2357] bg-[#FFF9EF] p-5">
        <div className="absolute -left-4 top-14 h-16 w-16 rounded-full bg-[#FFE45E]" />
        <div className="absolute right-4 top-4 h-12 w-12 rounded-full bg-[#7EE0B5]" />
        <div className="absolute bottom-16 right-12 h-10 w-10 rounded-full bg-[#FFB1C9]" />

        <button
          type="button"
          onClick={onClose}
          className="pressable absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2D2357] bg-white text-lg font-black text-[#2D2357]"
        >
          ×
        </button>

        <div className="rounded-[30px] border-2 border-[#2D2357] bg-white px-5 py-6 text-center shadow-[0_8px_0_0_rgba(45,35,87,0.08)]">
          <div className="inline-flex rounded-full border-2 border-[#2D2357] bg-[#FFF3D8] px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-[#2D2357]">
            LOCKED IN
          </div>
          <div className="mt-4 text-7xl">{result.emoji}</div>
          <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#2D2357]">
            {result.name}
          </div>
          <div
            className={`mt-4 inline-flex rounded-full px-3 py-2 text-sm font-black ${activeMeta.badgeClass}`}
          >
            {activeMeta.emoji} {result.priceRange}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onReplay}
            disabled={isShuffling}
            className="pressable rounded-[22px] border-2 border-[#2D2357] bg-[#FFE45E] px-4 py-4 text-base font-black text-[#2D2357] disabled:opacity-60"
          >
            再抽一次
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`pressable rounded-[22px] px-4 py-4 text-base font-black shadow-none ${activeMeta.buttonClass} ${activeMeta.textClass}`}
          >
            今天就它
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [displayFood, setDisplayFood] = useState(() => pickRandomFood(foods))
  const [resultFood, setResultFood] = useState(null)
  const [isShuffling, setIsShuffling] = useState(false)
  const intervalRef = useRef(null)
  const timeoutRef = useRef(null)

  const counts = useMemo(
    () => ({
      all: foods.length,
      budget: FOOD_POOLS.budget.length,
      mid: FOOD_POOLS.mid.length,
      premium: FOOD_POOLS.premium.length,
    }),
    [],
  )

  const clearTimers = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const startShuffle = useCallback(
    (filterKey) => {
      if (isShuffling) return

      const pool = FOOD_POOLS[filterKey]
      if (!pool?.length) return

      clearTimers()
      setSelectedFilter(filterKey)
      setResultFood(null)
      setIsShuffling(true)
      setDisplayFood(pickRandomFood(pool))

      intervalRef.current = window.setInterval(() => {
        setDisplayFood(pickRandomFood(pool))
      }, SHUFFLE_INTERVAL)

      timeoutRef.current = window.setTimeout(() => {
        clearTimers()
        const winner = pickRandomFood(pool)
        setDisplayFood(winner)
        setResultFood(winner)
        setIsShuffling(false)
      }, SHUFFLE_DURATION)
    },
    [clearTimers, isShuffling],
  )

  useEffect(() => clearTimers, [clearTimers])

  return (
    <main className="relative min-h-svh overflow-hidden px-4 pb-[calc(8.25rem+env(safe-area-inset-bottom))] pt-4">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <div className="ambient ambient-c" />
      <div className="ambient ambient-d" />
      <div className="grid-pattern" />

      <div className="relative mx-auto flex w-full max-w-[430px] flex-col gap-4">
        <HeaderCard selectedFilter={selectedFilter} totalCount={counts.all} />

        <ResultCard
          currentFood={displayFood}
          selectedFilter={selectedFilter}
          isShuffling={isShuffling}
        />

        <section className="flat-panel rounded-[32px] bg-[#FFFDF7] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black tracking-[-0.04em] text-[#2D2357]">
              预算
            </h2>
            <span className="rounded-full border-2 border-[#2D2357] bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#2D2357]">
              TAP
            </span>
          </div>

          <div className="grid gap-3">
            {FILTERS.map((option) => (
              <FilterButton
                key={option.key}
                option={option}
                count={counts[option.key]}
                active={selectedFilter === option.key}
                disabled={isShuffling}
                onClick={() => startShuffle(option.key)}
              />
            ))}
          </div>
        </section>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto mx-auto max-w-[430px] rounded-[32px] border-2 border-[#2D2357] bg-[#FFFDF7] p-3 shadow-[0_-6px_0_0_rgba(45,35,87,0.06)]">
          <button
            type="button"
            onClick={() => startShuffle('all')}
            disabled={isShuffling}
            className="pressable flex w-full items-center justify-between rounded-[26px] border-2 border-[#2D2357] bg-[#FF5D8F] px-5 py-5 text-left text-white disabled:cursor-not-allowed disabled:opacity-60"
            style={{ boxShadow: '0 10px 0 0 rgba(45, 35, 87, 0.12)' }}
          >
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.18em] text-white/80">
                LUCKY MODE
              </div>
              <div className="mt-1 text-[28px] font-black tracking-[-0.05em]">
                🎲 全库随机
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border-2 border-white/70 bg-white/12 px-4 py-3 text-sm font-black">
                {counts.all}
              </span>
              <span className="text-lg font-black">→</span>
            </div>
          </button>
        </div>
      </div>

      <ResultModal
        result={resultFood}
        selectedFilter={selectedFilter}
        onClose={() => setResultFood(null)}
        onReplay={() => startShuffle(selectedFilter)}
        isShuffling={isShuffling}
      />
    </main>
  )
}

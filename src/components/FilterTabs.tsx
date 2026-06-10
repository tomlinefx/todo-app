import type { FilterType } from '../types/todo'

const FILTER_TABS: { label: string; value: FilterType }[] = [
  { label: '全件', value: 'all' },
  { label: '未完了', value: 'active' },
  { label: '完了', value: 'completed' },
]

interface Props {
  filter: FilterType
  onFilterChange: (filter: FilterType) => void
}

export default function FilterTabs({ filter, onFilterChange }: Props) {
  return (
    <div>
      {FILTER_TABS.map(tab => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={filter === tab.value}
          onClick={() => onFilterChange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

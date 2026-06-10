import FilterTabs from './components/FilterTabs'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import { useTodos } from './hooks/useTodos'

export default function App() {
  const { filteredTodos, filter, addTodo, toggleTodo, deleteTodo, setFilter } = useTodos()

  return (
    <main>
      <h1>TODO</h1>
      <TodoInput onAdd={addTodo} />
      <FilterTabs filter={filter} onFilterChange={setFilter} />
      <TodoList todos={filteredTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </main>
  )
}

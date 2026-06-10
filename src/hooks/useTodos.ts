import { useEffect, useState } from 'react'
import type { FilterType, Todo } from '../types/todo'

const TODOS_STORAGE_KEY = 'todos'

function loadTodosFromStorage(): Todo[] {
  const raw = localStorage.getItem(TODOS_STORAGE_KEY)
  if (raw === null) return []
  return JSON.parse(raw) as Todo[]
}

function saveTodosToStorage(todos: Todo[]): void {
  localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos))
}

function applyFilter(todos: Todo[], filter: FilterType): Todo[] {
  if (filter === 'active') return todos.filter(t => !t.completed)
  if (filter === 'completed') return todos.filter(t => t.completed)
  return todos
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(() => loadTodosFromStorage())
  const [filter, setFilter] = useState<FilterType>('all')

  useEffect(() => {
    saveTodosToStorage(todos)
  }, [todos])

  const filteredTodos = applyFilter(todos, filter)

  function addTodo(text: string): void {
    const trimmed = text.trim()
    if (!trimmed) return
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
    }
    setTodos(prev => [...prev, newTodo])
  }

  function toggleTodo(id: string): void {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  function deleteTodo(id: string): void {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  return { filteredTodos, filter, addTodo, toggleTodo, deleteTodo, setFilter }
}

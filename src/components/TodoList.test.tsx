import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TodoList from './TodoList'
import type { Todo } from '../types/todo'

const createTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: 'test-id',
  text: 'Test task',
  completed: false,
  ...overrides,
})

describe('TodoList', () => {
  it('should render the same number of list items as the todos array', () => {
    // Given
    const todos = [
      createTodo({ id: '1', text: 'Task 1' }),
      createTodo({ id: '2', text: 'Task 2' }),
      createTodo({ id: '3', text: 'Task 3' }),
    ]

    // When
    render(<TodoList todos={todos} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getAllByRole('checkbox')).toHaveLength(3)
  })

  it('should display the text of each todo', () => {
    // Given
    const todos = [
      createTodo({ id: '1', text: 'Task 1' }),
      createTodo({ id: '2', text: 'Task 2' }),
    ]

    // When
    render(<TodoList todos={todos} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getByText('Task 1')).toBeInTheDocument()
    expect(screen.getByText('Task 2')).toBeInTheDocument()
  })

  it('should render no items when the todos array is empty', () => {
    // Given
    const todos: Todo[] = []

    // When
    render(<TodoList todos={todos} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  })

  it('should render a single todo correctly', () => {
    // Given: boundary value — one todo (minimum non-empty list)
    const todos = [createTodo({ id: '1', text: 'Only task' })]

    // When
    render(<TodoList todos={todos} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.getByText('Only task')).toBeInTheDocument()
  })
})

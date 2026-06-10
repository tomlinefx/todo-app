import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import TodoItem from './TodoItem'
import type { Todo } from '../types/todo'

const createTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: 'test-id',
  text: 'Test task',
  completed: false,
  ...overrides,
})

describe('TodoItem', () => {
  it('should display the todo text', () => {
    // Given
    const todo = createTodo({ text: 'Walk the dog' })

    // When
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getByText('Walk the dog')).toBeInTheDocument()
  })

  it('should call onToggle with the todo id when the checkbox is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onToggle = vi.fn()
    const todo = createTodo({ id: 'todo-abc' })
    render(<TodoItem todo={todo} onToggle={onToggle} onDelete={vi.fn()} />)

    // When
    await user.click(screen.getByRole('checkbox'))

    // Then
    expect(onToggle).toHaveBeenCalledWith('todo-abc')
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('should call onDelete with the todo id when the delete button is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onDelete = vi.fn()
    const todo = createTodo({ id: 'todo-abc' })
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={onDelete} />)

    // When
    await user.click(screen.getByRole('button', { name: '削除' }))

    // Then
    expect(onDelete).toHaveBeenCalledWith('todo-abc')
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('should show the checkbox as checked when the todo is completed', () => {
    // Given
    const todo = createTodo({ completed: true })

    // When
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('should show the checkbox as unchecked when the todo is not completed', () => {
    // Given
    const todo = createTodo({ completed: false })

    // When
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('should apply a line-through style to the text when the todo is completed', () => {
    // Given
    const todo = createTodo({ completed: true, text: 'Completed task' })

    // When
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then: completed items are visually distinguished with a strikethrough
    expect(screen.getByText('Completed task')).toHaveClass('line-through')
  })

  it('should not apply a line-through style when the todo is not completed', () => {
    // Given
    const todo = createTodo({ completed: false, text: 'Active task' })

    // When
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} />)

    // Then
    expect(screen.getByText('Active task')).not.toHaveClass('line-through')
  })
})

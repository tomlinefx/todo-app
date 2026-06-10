import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { useTodos } from './useTodos'

describe('useTodos', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('addTodo', () => {
    it('should add a todo when given valid text', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('Buy groceries')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].text).toBe('Buy groceries')
      expect(result.current.filteredTodos[0].completed).toBe(false)
    })

    it('should not add a todo when given an empty string', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should not add a todo when given a whitespace-only string', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('   ')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should trim surrounding whitespace from the todo text', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('  Buy groceries  ')
      })

      // Then
      expect(result.current.filteredTodos[0].text).toBe('Buy groceries')
    })

    it('should assign a unique id to each added todo', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('Task 1')
        result.current.addTodo('Task 2')
      })

      // Then
      const [first, second] = result.current.filteredTodos
      expect(first.id).toBeDefined()
      expect(second.id).toBeDefined()
      expect(first.id).not.toBe(second.id)
    })
  })

  describe('toggleTodo', () => {
    it('should mark an incomplete todo as complete', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Buy groceries')
      })
      const id = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.toggleTodo(id)
      })

      // Then
      expect(result.current.filteredTodos[0].completed).toBe(true)
    })

    it('should mark a completed todo as incomplete', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Buy groceries')
      })
      const id = result.current.filteredTodos[0].id
      act(() => {
        result.current.toggleTodo(id)
      })

      // When
      act(() => {
        result.current.toggleTodo(id)
      })

      // Then
      expect(result.current.filteredTodos[0].completed).toBe(false)
    })

    it('should only toggle the targeted todo, leaving others unchanged', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Task 1')
        result.current.addTodo('Task 2')
      })
      const firstId = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.toggleTodo(firstId)
      })

      // Then
      expect(result.current.filteredTodos[0].completed).toBe(true)
      expect(result.current.filteredTodos[1].completed).toBe(false)
    })
  })

  describe('deleteTodo', () => {
    it('should remove the targeted todo from the list', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Buy groceries')
      })
      const id = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.deleteTodo(id)
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should leave other todos intact when one is deleted', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Task 1')
        result.current.addTodo('Task 2')
      })
      const firstId = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.deleteTodo(firstId)
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].text).toBe('Task 2')
    })
  })

  describe('setFilter + filteredTodos', () => {
    it('should start with filter set to "all"', () => {
      // Given + When
      const { result } = renderHook(() => useTodos())

      // Then
      expect(result.current.filter).toBe('all')
    })

    it('should return all todos when filter is "all"', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Active task')
        result.current.addTodo('Completed task')
      })
      act(() => {
        result.current.toggleTodo(result.current.filteredTodos[1].id)
      })

      // When
      act(() => {
        result.current.setFilter('all')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(2)
    })

    it('should return only incomplete todos when filter is "active"', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Active task')
        result.current.addTodo('Completed task')
      })
      act(() => {
        result.current.toggleTodo(result.current.filteredTodos[1].id)
      })

      // When
      act(() => {
        result.current.setFilter('active')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].text).toBe('Active task')
    })

    it('should return only completed todos when filter is "completed"', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Active task')
        result.current.addTodo('Completed task')
      })
      act(() => {
        result.current.toggleTodo(result.current.filteredTodos[1].id)
      })

      // When
      act(() => {
        result.current.setFilter('completed')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].text).toBe('Completed task')
    })

    it('should show no todos when completed filter is active and all todos are incomplete', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Incomplete task')
      })

      // When
      act(() => {
        result.current.setFilter('completed')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should show no todos when active filter is active and all todos are complete', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Completed task')
      })
      act(() => {
        result.current.toggleTodo(result.current.filteredTodos[0].id)
      })

      // When
      act(() => {
        result.current.setFilter('active')
      })

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })
  })

  describe('localStorage persistence', () => {
    it('should save todos to localStorage when a todo is added', () => {
      // Given
      const { result } = renderHook(() => useTodos())

      // When
      act(() => {
        result.current.addTodo('Buy groceries')
      })

      // Then
      const rawStored = localStorage.getItem('todos')
      expect(rawStored).not.toBeNull()
      const stored = JSON.parse(rawStored!)
      expect(stored).toHaveLength(1)
      expect(stored[0].text).toBe('Buy groceries')
    })

    it('should restore todos from localStorage on mount', () => {
      // Given: existing todos saved in localStorage
      const existingTodos = [{ id: '1', text: 'Existing task', completed: false }]
      localStorage.setItem('todos', JSON.stringify(existingTodos))

      // When
      const { result } = renderHook(() => useTodos())

      // Then
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].text).toBe('Existing task')
    })

    it('should start with an empty list when localStorage has no saved todos', () => {
      // Given: localStorage is empty (cleared in beforeEach)

      // When
      const { result } = renderHook(() => useTodos())

      // Then
      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should update localStorage when a todo is deleted', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Task to delete')
      })
      const id = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.deleteTodo(id)
      })

      // Then
      const rawStored = localStorage.getItem('todos')
      expect(rawStored).not.toBeNull()
      const stored = JSON.parse(rawStored!)
      expect(stored).toHaveLength(0)
    })

    it('should update localStorage when a todo is toggled', () => {
      // Given
      const { result } = renderHook(() => useTodos())
      act(() => {
        result.current.addTodo('Task')
      })
      const id = result.current.filteredTodos[0].id

      // When
      act(() => {
        result.current.toggleTodo(id)
      })

      // Then
      const rawStored = localStorage.getItem('todos')
      expect(rawStored).not.toBeNull()
      const stored = JSON.parse(rawStored!)
      expect(stored[0].completed).toBe(true)
    })
  })
})

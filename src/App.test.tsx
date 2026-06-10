import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'
import App from './App'

describe('App (integration)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('adding todos', () => {
    it('should display a newly added todo in the list', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)

      // When
      await user.type(screen.getByRole('textbox'), 'Buy groceries')
      await user.keyboard('{Enter}')

      // Then
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    it('should not display a todo when only whitespace is submitted', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)

      // When
      await user.type(screen.getByRole('textbox'), '   ')
      await user.keyboard('{Enter}')

      // Then: no checkboxes means no todos were added
      expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
    })
  })

  describe('toggling todos', () => {
    it('should check the checkbox when a todo is completed', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Buy groceries')
      await user.keyboard('{Enter}')

      // When
      await user.click(screen.getByRole('checkbox'))

      // Then
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('should uncheck the checkbox when a completed todo is toggled back', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Buy groceries')
      await user.keyboard('{Enter}')
      await user.click(screen.getByRole('checkbox'))

      // When
      await user.click(screen.getByRole('checkbox'))

      // Then
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })
  })

  describe('deleting todos', () => {
    it('should remove a todo from the list when its delete button is clicked', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Buy groceries')
      await user.keyboard('{Enter}')

      // When
      await user.click(screen.getByRole('button', { name: '削除' }))

      // Then
      expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument()
    })
  })

  describe('filtering todos', () => {
    it('should hide completed todos when the 未完了 filter is selected', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Active task')
      await user.keyboard('{Enter}')
      await user.type(screen.getByRole('textbox'), 'Done task')
      await user.keyboard('{Enter}')
      // Complete the second todo
      const checkboxes = screen.getAllByRole('checkbox')
      await user.click(checkboxes[1])

      // When
      await user.click(screen.getByRole('button', { name: '未完了' }))

      // Then
      expect(screen.getByText('Active task')).toBeInTheDocument()
      expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    })

    it('should show only completed todos when the 完了 filter is selected', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Active task')
      await user.keyboard('{Enter}')
      await user.type(screen.getByRole('textbox'), 'Done task')
      await user.keyboard('{Enter}')
      // Complete the second todo
      const checkboxes = screen.getAllByRole('checkbox')
      await user.click(checkboxes[1])

      // When
      await user.click(screen.getByRole('button', { name: '完了' }))

      // Then
      expect(screen.queryByText('Active task')).not.toBeInTheDocument()
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })

    it('should show all todos when the 全件 filter is selected', async () => {
      // Given
      const user = userEvent.setup()
      render(<App />)
      await user.type(screen.getByRole('textbox'), 'Active task')
      await user.keyboard('{Enter}')
      await user.type(screen.getByRole('textbox'), 'Done task')
      await user.keyboard('{Enter}')
      await user.click(screen.getAllByRole('checkbox')[1])
      // Switch to a non-all filter first
      await user.click(screen.getByRole('button', { name: '未完了' }))

      // When
      await user.click(screen.getByRole('button', { name: '全件' }))

      // Then
      expect(screen.getByText('Active task')).toBeInTheDocument()
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })
  })

  describe('localStorage persistence', () => {
    it('should restore todos from localStorage after a remount', async () => {
      // Given: add todos and unmount
      const user = userEvent.setup()
      const { unmount } = render(<App />)
      await user.type(screen.getByRole('textbox'), 'Persisted task')
      await user.keyboard('{Enter}')
      unmount()

      // When: remount the app (simulates page reload)
      render(<App />)

      // Then
      expect(screen.getByText('Persisted task')).toBeInTheDocument()
    })
  })
})

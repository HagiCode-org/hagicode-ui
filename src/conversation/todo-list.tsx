import { memo, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useUiText } from '../ui-text.js'

export type TodoStatus = 'pending' | 'in_progress' | 'completed'

export interface TodoItem {
  /** What the list shows: the task in its running form. */
  activeForm: string
  status: TodoStatus
}

export interface TodoSummary {
  total: number
  completed: number
  runningTask: string | null
}

export interface TodoListProps {
  summary: TodoSummary
  tasks: TodoItem[]
  isExpanded: boolean
  onToggleExpand: () => void
  /**
   * `inline` is the single-column list. `card` is a bordered card for a side rail: its list capped in height and
   * scrolled inside the card, and a one-line summary when collapsed.
   */
  variant?: 'inline' | 'card'
}

// Status icon components
const PendingIcon = () => (
  <svg className="todo-task-icon todo-task-icon-pending" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
  </svg>
)

const InProgressIcon = () => (
  <svg className="todo-task-icon todo-task-icon-in-progress" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
  </svg>
)

const CompletedIcon = () => (
  <svg className="todo-task-icon todo-task-icon-completed" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
    <path d="M5 8L7 10L11 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TodoListItem = memo(function TodoListItem({ task, isRunning }: { task: TodoItem; isRunning: boolean }) {
  const t = useUiText()
  const renderIcon = () => {
    switch (task.status) {
      case 'pending':
        return <PendingIcon />
      case 'in_progress':
        return <InProgressIcon />
      case 'completed':
        return <CompletedIcon />
    }
  }

  return (
    <div
      className={`todo-task-item ${isRunning ? 'todo-task-item-running' : ''} todo-task-item-${task.status}`}
      role="listitem"
      aria-label={`${t(`chat.todoStatus.${task.status}`)}: ${task.activeForm}`}
    >
      <span className="todo-task-icon-wrapper">{renderIcon()}</span>
      <span className="todo-task-content">{task.activeForm}</span>
    </div>
  )
})

// Chevron icons for expand/collapse
const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronUpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** An agent's task list: progress and the running task in the header, the tasks under it. Styles in `todo-list.css`. */
export const TodoList = memo(function TodoList({ summary, tasks, isExpanded, onToggleExpand, variant = 'inline' }: TodoListProps) {
  const t = useUiText()
  const [isAnimating, setIsAnimating] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)

  // Handle keyboard interaction
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onToggleExpand()
    }
  }

  // Handle expand/collapse with animation
  const handleToggle = () => {
    setIsAnimating(true)
    onToggleExpand()
    // Reset animation state after transition completes
    setTimeout(() => setIsAnimating(false), 300)
  }

  // Auto-scroll to running task when expanded
  useEffect(() => {
    if (isExpanded && !isAnimating) {
      const runningTaskElement = contentRef.current?.querySelector('.todo-task-item-running')
      if (runningTaskElement) {
        runningTaskElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }
  }, [isExpanded, isAnimating])

  const { total, completed, runningTask } = summary
  const allCompleted = total > 0 && completed === total

  return (
    <div
      className={`todo-task-list ${isExpanded ? 'todo-task-list-expanded' : 'todo-task-list-collapsed'} ${
        isAnimating ? 'todo-task-list-animating' : ''
      } ${variant === 'card' ? 'todo-task-list--card' : ''}`}
      role="region"
      aria-label={t('chat.todoList.regionAriaLabel', {
        completed,
        total,
        runningTask: runningTask ?? '',
      })}
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="todo-task-header"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-expanded={isExpanded ? true : false}
        aria-label={t(isExpanded ? 'chat.todoList.collapse' : 'chat.todoList.expand')}
      >
        <div className="todo-task-header-left">
          <span className="todo-task-chevron">{isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}</span>
          <span className="todo-task-title">{t('chat.todoList.title')}</span>
          <span className="todo-task-count">
            ({completed}/{total})
            {allCompleted && (
              <span className="todo-task-complete-badge" aria-label={t('chat.todoList.completedAriaLabel')}>
                {' '}
                ✓
              </span>
            )}
          </span>
        </div>

        {runningTask && (
          <div className="todo-task-running-indicator" aria-live="polite">
            <span className="todo-task-running-label">{t('chat.todoList.runningLabel')}</span>
            <span className="todo-task-running-text">{runningTask}</span>
          </div>
        )}
      </div>

      {/* Task List */}
      <div ref={contentRef} className={`todo-task-content ${isExpanded ? 'todo-task-content-visible' : 'todo-task-content-hidden'}`} role="list">
        {tasks.length === 0 ? (
          <div className="todo-task-empty">{t('chat.todoList.empty')}</div>
        ) : (
          <div className="todo-task-list-inner">
            {tasks.map((task, index) => (
              <TodoListItem key={`${task.status}-${index}`} task={task} isRunning={task.status === 'in_progress'} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
})

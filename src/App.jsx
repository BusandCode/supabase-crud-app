import { useEffect, useState } from "react"
import "./App.css"
import supabase from "./supabase-client"

function TodoItem({ todo, onComplete, onDelete }) {
  return (
    <div className={`task-item ${todo.isCompleted ? "done" : ""}`}>
      <button
        className="check-btn"
        onClick={() => onComplete(todo.id, todo.isCompleted)}
        aria-label={todo.isCompleted ? "Mark incomplete" : "Mark complete"}
      >
        {todo.isCompleted && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6.5L5 9.5L10 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>
      <span className="task-name">{todo.name}</span>
      <button
        className="delete-btn"
        onClick={() => onDelete(todo.id)}
        aria-label="Delete task"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}

export default function App() {
  const [todoList, setTodoList] = useState([])
  const [newTodo, setNewTodo] = useState("")
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    setLoading(true)
    const { data, error } = await supabase.from("TodoList").select("*")
    if (error) {
      console.error("Error fetching todos:", error)
    } else {
      setTodoList(data)
    }
    setLoading(false)
  }

  const addTodo = async () => {
    const trimmed = newTodo.trim()
    if (!trimmed) return
    setAdding(true)
    const { data, error } = await supabase
      .from("TodoList")
      .insert([{ name: trimmed, isCompleted: false }])
      .select()
      .single()
    if (error) {
      console.error("Error adding todo:", error)
    } else {
      setTodoList((prev) => [...prev, data])
      setNewTodo("")
    }
    setAdding(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") addTodo()
  }

  const completeTask = async (id, isCompleted) => {
    const { error } = await supabase
      .from("TodoList")
      .update({ isCompleted: !isCompleted })
      .eq("id", id)
    if (error) {
      console.error("Error completing task:", error)
    } else {
      setTodoList((prev) =>
        prev.map((todo) => (todo.id === id ? { ...todo, isCompleted: !isCompleted } : todo))
      )
    }
  }

  const deleteTask = async (id) => {
    const { error } = await supabase.from("TodoList").delete().eq("id", id)
    if (error) {
      console.error("Error deleting task:", error)
    } else {
      setTodoList((prev) => prev.filter((todo) => todo.id !== id))
    }
  }

  const pending = todoList.filter((t) => !t.isCompleted)
  const completed = todoList.filter((t) => t.isCompleted)

  return (
    <div className="app">
      <div className="container">

        <header className="header">
          <div className="header-top">
            <div className="logo">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="8" fill="#6366F1"/>
                <path d="M8 14.5L12 18.5L20 10" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="logo-text">Taskly</span>
            </div>
            <div className="stats-pill">
              <span>{pending.length} remaining</span>
            </div>
          </div>
          <p className="header-sub">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </header>

        {todoList.length > 0 && (
          <div className="progress-section">
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${(completed.length / todoList.length) * 100}%` }}
              />
            </div>
            <span className="progress-label">{completed.length}/{todoList.length} done</span>
          </div>
        )}

        <div className="input-row">
          <input
            type="text"
            className="todo-input"
            placeholder="Add a new task…"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={adding}
          />
          <button className="add-btn" onClick={addTodo} disabled={adding || !newTodo.trim()}>
            {adding ? (
              <span className="spinner" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 3.5V14.5M3.5 9H14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>

        <div className="task-list">
          {loading ? (
            <div className="empty-state">
              <div className="spinner large" />
            </div>
          ) : todoList.length === 0 ? (
            <div className="empty-state">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="20" stroke="#E0E7FF" strokeWidth="2"/>
                <path d="M16 24h16M24 16v16" stroke="#A5B4FC" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <p>No tasks yet. Add one above!</p>
            </div>
          ) : (
            <>
              {pending.length > 0 && (
                <div className="task-group">
                  <h2 className="group-label">To do</h2>
                  {pending.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} onComplete={completeTask} onDelete={deleteTask} />
                  ))}
                </div>
              )}
              {completed.length > 0 && (
                <div className="task-group">
                  <h2 className="group-label completed-label">Completed</h2>
                  {completed.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} onComplete={completeTask} onDelete={deleteTask} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  )
}
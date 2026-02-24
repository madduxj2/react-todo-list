import { useReducer, useMemo, useState } from "react";
import "./App.css";

const initialTodos = [
  { id: 1, title: "find that missing sock", completed: false },
  { id: 2, title: "wash dishes", completed: true },
  { id: 3, title: "finish todo lab", completed: false }
];

function todosReducer(state, action) {
  switch (action.type) {
    case "ADD_TODO": {
      const title = action.payload.title.trim();
      if (!title) return state;

      const newTodo = {
        id: action.payload.id,
        title,
        completed: false
      };

      // New todos added to TOP
      return [newTodo, ...state];
    }

    case "TOGGLE_TODO": {
      const { id } = action.payload;
      return state.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
    }

    case "DELETE_TODO": {
      const { id } = action.payload;
      return state.filter((t) => t.id !== id);
    }

    case "SAVE_TODO": {
      const { id, title } = action.payload;
      const clean = title.trim();
      if (!clean) return state;
      return state.map((t) => (t.id === id ? { ...t, title: clean } : t));
    }

    default:
      return state;
  }
}

function TodoItem({
  todo,
  isEditing,
  editingValue,
  onEditStart,
  onEditChange,
  onEditSave,
  onToggle,
  onDelete
}) {
  return (
    <li className={`todo ${todo.completed ? "todo--done" : ""}`}>
      <label className="todo__left">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />

        {!isEditing ? (
          <span className="todo__title">{todo.title}</span>
        ) : (
          <input
            className="todo__editInput"
            type="text"
            value={editingValue}
            onChange={(e) => onEditChange(e.target.value)}
            autoFocus
          />
        )}
      </label>

      <div className="todo__actions">
        {!isEditing ? (
          <>
            <button
              className="btn"
              onClick={() => onEditStart(todo.id, todo.title)}
            >
              Edit
            </button>

            <button
              className="btn btn--danger"
              onClick={() => onDelete(todo.id)}
              disabled={!todo.completed}
              title={
                todo.completed
                  ? "Delete todo"
                  : "Complete it first to delete"
              }
            >
              Delete
            </button>
          </>
        ) : (
          <button className="btn btn--primary" onClick={() => onEditSave(todo.id)}>
            Save
          </button>
        )}
      </div>
    </li>
  );
}

export default function App() {
  const [todos, dispatch] = useReducer(todosReducer, initialTodos);

  const [newTitle, setNewTitle] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  const nextId = useMemo(() => {
    const max = todos.reduce((m, t) => Math.max(m, t.id), 0);
    return max + 1;
  }, [todos]);

  const addTodo = (e) => {
    e.preventDefault();
    dispatch({ type: "ADD_TODO", payload: { id: nextId, title: newTitle } });
    setNewTitle("");
  };

  const toggleTodo = (id) => {
    dispatch({ type: "TOGGLE_TODO", payload: { id } });
  };

  const deleteTodo = (id) => {
    dispatch({ type: "DELETE_TODO", payload: { id } });
    if (editingId === id) {
      setEditingId(null);
      setEditingValue("");
    }
  };

  const startEdit = (id, currentTitle) => {
    setEditingId(id);
    setEditingValue(currentTitle);
  };

  const saveEdit = (id) => {
    dispatch({ type: "SAVE_TODO", payload: { id, title: editingValue } });
    setEditingId(null);
    setEditingValue("");
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Todo List</h1>
        <p className="sub">useReducer + controlled inputs</p>
      </header>

      <form className="add" onSubmit={addTodo}>
        <input
          className="add__input"
          type="text"
          placeholder="Add a new todo…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button className="btn btn--primary" type="submit">
          Add
        </button>
      </form>

      <ul className="list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            isEditing={editingId === todo.id}
            editingValue={editingId === todo.id ? editingValue : ""}
            onEditStart={startEdit}
            onEditChange={setEditingValue}
            onEditSave={saveEdit}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
          />
        ))}
      </ul>
    </div>
  );
}
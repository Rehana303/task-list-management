import { useState, useEffect } from "react";

const INITIAL_COLS = [
  { id: "todo", title: "To Do", color: "#6366f1" },
  { id: "inprogress", title: "In Progress", color: "#f59e0b" },
  { id: "done", title: "Done", color: "#10b981" },
];

const INITIAL_TASKS = {
  todo: [
    { id: "t1", title: "Complete Java Assignment", desc: "Finish inheritance and polymorphism programs", priority: "High" },
    { id: "t2", title: "Prepare IoT Notes", desc: "Revise important IoT questions for exam", priority: "Medium" },
    { id: "t3", title: "Create PPT Presentation", desc: "Prepare slides for seminar submission", priority: "Medium" },
  ],
  inprogress: [
    { id: "t4", title: "Build React Task Manager", desc: "Develop task board using React components", priority: "High" },
    { id: "t5", title: "Update LinkedIn Profile", desc: "Add internship projects and skills", priority: "Low" },
  ],
  done: [
    { id: "t6", title: "Submit DBMS Record", desc: "Completed and submitted lab record", priority: "High" },
    { id: "t7", title: "Attend Web Development Workshop", desc: "Participated in college technical workshop", priority: "Medium" },
    { id: "t8", title: "Create Resume", desc: "Prepared internship-ready resume", priority: "Low" },
  ],
};

const PRIORITY_COLORS = { High: "#fb7185", Medium: "#fbbf24", Low: "#34d399" };

let idCounter = 10;
const uid = () => `t${++idCounter}`;

function loadTasks() {
  try {
    const saved = localStorage.getItem("taskboard_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export default function App() {
  const [cols] = useState(INITIAL_COLS);
  const [tasks, setTasks] = useState(loadTasks);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", desc: "", priority: "Medium" });
  const [dragInfo, setDragInfo] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [searchQ, setSearchQ] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("taskboard_tasks", JSON.stringify(tasks));
    } catch {}
  }, [tasks]);

  useEffect(() => {
    const handleKeyDown = e => {
      if (e.key === "Escape" && modal) setModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modal]);

  const openAdd = colId => {
    setForm({ title: "", desc: "", priority: "Medium" });
    setModal({ mode: "add", colId });
  };

  const openEdit = (colId, task) => {
    setForm({ title: task.title, desc: task.desc, priority: task.priority });
    setModal({ mode: "edit", colId, task });
  };

  const saveTask = () => {
    if (!form.title.trim()) return;

    if (modal.mode === "add") {
      setTasks(prev => ({
        ...prev,
        [modal.colId]: [...prev[modal.colId], { id: uid(), ...form, title: form.title.trim() }],
      }));
    } else {
      setTasks(prev => ({
        ...prev,
        [modal.colId]: prev[modal.colId].map(t =>
          t.id === modal.task.id ? { ...t, ...form, title: form.title.trim() } : t
        ),
      }));
    }

    setModal(null);
  };

  const deleteTask = (colId, taskId) => {
    if (!window.confirm("Delete this task?")) return;
    setTasks(prev => ({
      ...prev,
      [colId]: prev[colId].filter(t => t.id !== taskId),
    }));
  };

  const clearAll = () => {
    if (window.confirm("Clear all tasks and reset board?")) {
      setTasks({
        todo: INITIAL_TASKS.todo.map(t => ({ ...t })),
        inprogress: INITIAL_TASKS.inprogress.map(t => ({ ...t })),
        done: INITIAL_TASKS.done.map(t => ({ ...t })),
      });
      setSearchQ("");
    }
  };

  const onDragStart = (e, colId, taskId) => {
    setDragInfo({ colId, taskId });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
  };

  const onDragEnd = () => {
    setDragInfo(null);
    setDragOverCol(null);
  };

  const onDrop = (e, targetColId) => {
    e.preventDefault();
    setDragOverCol(null);

    if (!dragInfo || dragInfo.colId === targetColId) {
      setDragInfo(null);
      return;
    }

    const task = tasks[dragInfo.colId].find(t => t.id === dragInfo.taskId);
    if (!task) return;

    setTasks(prev => ({
      ...prev,
      [dragInfo.colId]: prev[dragInfo.colId].filter(t => t.id !== dragInfo.taskId),
      [targetColId]: [...prev[targetColId], task],
    }));

    setDragInfo(null);
  };

  const totalTasks = Object.values(tasks).flat().length;
  const doneTasks = tasks.done.length;
  const progress = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const filtered = colId =>
    tasks[colId].filter(t =>
      !searchQ ||
      t.title.toLowerCase().includes(searchQ.toLowerCase()) ||
      t.desc.toLowerCase().includes(searchQ.toLowerCase()) ||
      t.priority.toLowerCase().includes(searchQ.toLowerCase())
    );

  const inputStyle = {
    width: "100%",
    background: "rgba(255,255,255,0.075)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: 11,
    padding: "11px 13px",
    color: "#fff",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    transition: "border .2s, background .2s",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(circle at top right, rgba(99,102,241,.22), transparent 32%), linear-gradient(135deg,#11133b 0%,#1d1b50 52%,#172d4b 100%)",
      fontFamily: "'Segoe UI', Inter, sans-serif",
      color: "#fff",
    }}>

      {/* Header */}
      <header style={{
        background: "rgba(12,14,43,.62)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,.09)",
        padding: "13px clamp(16px,3vw,32px)",
        display: "flex",
        alignItems: "center",
        gap: 18,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 150 }}>
          <div style={{
            width: 38, height: 38,
            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
            borderRadius: 11,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 19,
            boxShadow: "0 8px 24px rgba(99,102,241,.25)",
          }}>📋</div>
          <div>
            <div style={{ fontWeight: 750, fontSize: 18, letterSpacing: "-.3px" }}>TaskBoard</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.42)", marginTop: 1 }}>PERSONAL WORKSPACE</div>
          </div>
        </div>

        <div style={{ position: "relative", flex: "1 1 230px", maxWidth: 360, marginLeft: "auto" }}>
          <span style={{
            position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
            opacity: .5, pointerEvents: "none"
          }}>⌕</span>
          <input
            aria-label="Search tasks"
            placeholder="Search tasks..."
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            style={{ ...inputStyle, paddingLeft: 36 }}
            onFocus={e => {
              e.currentTarget.style.borderColor = "rgba(129,140,248,.65)";
              e.currentTarget.style.background = "rgba(255,255,255,.10)";
            }}
            onBlur={e => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,.14)";
              e.currentTarget.style.background = "rgba(255,255,255,.075)";
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "stretch", flexWrap: "wrap" }}>
          {[
            ["TOTAL", totalTasks, "#fff"],
            ["DONE", doneTasks, "#34d399"],
            ["PROGRESS", `${progress}%`, "#fbbf24"],
          ].map(([label, value, color]) => (
            <div key={label} style={{
              minWidth: 66,
              padding: "7px 11px",
              borderRadius: 10,
              background: "rgba(255,255,255,.055)",
              border: "1px solid rgba(255,255,255,.07)",
            }}>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,.42)", fontWeight: 700, letterSpacing: ".5px" }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 750, color, marginTop: 1 }}>{value}</div>
            </div>
          ))}

          <button
            onClick={clearAll}
            title="Reset board"
            style={{
              background: "rgba(255,255,255,.055)",
              border: "1px solid rgba(255,255,255,.10)",
              borderRadius: 10,
              padding: "0 12px",
              color: "rgba(255,255,255,.68)",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(255,255,255,.11)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(255,255,255,.055)";
              e.currentTarget.style.color = "rgba(255,255,255,.68)";
            }}
          >
            ↻ Reset
          </button>
        </div>
      </header>

      {/* Progress */}
      <div style={{ height: 4, background: "rgba(255,255,255,.07)" }}>
        <div style={{
          height: "100%",
          width: `${progress}%`,
          background: "linear-gradient(90deg,#6366f1,#818cf8,#34d399)",
          transition: "width .4s ease",
          boxShadow: progress ? "0 0 10px rgba(52,211,153,.35)" : "none",
        }} />
      </div>

      <div style={{
        width: "100%",
        padding: "clamp(16px,3vw,28px)",
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(270px, 1fr))",
        gap: 18,
        alignItems: "start",
        width: "100%",
        maxWidth: "none",
        margin: 0,
      }} className="task-board">

        {cols.map(col => {
          const visibleTasks = filtered(col.id);
          const isDropTarget = dragOverCol === col.id && dragInfo?.colId !== col.id;

          return (
            <section
              key={col.id}
              onDragOver={e => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (dragInfo?.colId !== col.id) setDragOverCol(col.id);
              }}
              onDragLeave={e => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDragOverCol(null);
              }}
              onDrop={e => onDrop(e, col.id)}
              style={{
                background: isDropTarget ? "rgba(99,102,241,.13)" : "rgba(255,255,255,.055)",
                borderRadius: 15,
                border: `1px solid ${isDropTarget ? col.color + "99" : "rgba(255,255,255,.10)"}`,
                boxShadow: isDropTarget ? `0 0 0 2px ${col.color}22, 0 14px 35px rgba(0,0,0,.18)` : "0 12px 32px rgba(0,0,0,.12)",
                backdropFilter: "blur(12px)",
                minHeight: 250,
                transition: "all .2s ease",
              }}
            >
              <div style={{
                padding: "14px 15px 12px",
                borderBottom: "1px solid rgba(255,255,255,.075)",
                display: "flex",
                alignItems: "center",
                gap: 9,
              }}>
                <div style={{
                  width: 9, height: 9, borderRadius: "50%",
                  background: col.color,
                  boxShadow: `0 0 9px ${col.color}`,
                }} />
                <span style={{ fontWeight: 750, fontSize: 14, flex: 1 }}>{col.title}</span>
                <span style={{
                  background: `${col.color}22`,
                  color: "rgba(255,255,255,.82)",
                  border: `1px solid ${col.color}33`,
                  borderRadius: 20,
                  padding: "3px 9px",
                  fontSize: 11,
                  fontWeight: 700,
                }}>{visibleTasks.length}</span>
              </div>

              <div style={{ padding: "9px 10px", display: "flex", flexDirection: "column", gap: 8, minHeight: 105 }}>
                {visibleTasks.map(task => (
                  <article
                    key={task.id}
                    draggable
                    onDragStart={e => onDragStart(e, col.id, task.id)}
                    onDragEnd={onDragEnd}
                    style={{
                      background: "rgba(255,255,255,.085)",
                      borderRadius: 11,
                      padding: "11px 12px",
                      border: "1px solid rgba(255,255,255,.085)",
                      cursor: "grab",
                      userSelect: "none",
                      transition: "transform .16s, box-shadow .16s, background .16s",
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 9px 22px rgba(0,0,0,.22)";
                      e.currentTarget.style.background = "rgba(255,255,255,.105)";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = "none";
                      e.currentTarget.style.boxShadow = "none";
                      e.currentTarget.style.background = "rgba(255,255,255,.085)";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <span style={{ fontWeight: 650, fontSize: 13.5, flex: 1, lineHeight: 1.35 }}>
                        {task.title}
                      </span>

                      <div style={{ display: "flex", gap: 3 }}>
                        <button
                          onClick={() => openEdit(col.id, task)}
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                          style={{
                            width: 26, height: 26, borderRadius: 7, border: "none",
                            background: "transparent", color: "rgba(255,255,255,.55)",
                            cursor: "pointer", fontSize: 14,
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = "rgba(255,255,255,.11)";
                            e.currentTarget.style.color = "#fff";
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "rgba(255,255,255,.55)";
                          }}
                        >✎</button>

                        <button
                          onClick={() => deleteTask(col.id, task.id)}
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                          style={{
                            width: 26, height: 26, borderRadius: 7, border: "none",
                            background: "transparent", color: "rgba(255,255,255,.55)",
                            cursor: "pointer", fontSize: 14,
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = "rgba(251,113,133,.14)";
                            e.currentTarget.style.color = "#fb7185";
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "rgba(255,255,255,.55)";
                          }}
                        >⌫</button>
                      </div>
                    </div>

                    {task.desc && (
                      <p style={{
                        margin: "5px 0 9px",
                        fontSize: 11.5,
                        color: "rgba(255,255,255,.54)",
                        lineHeight: 1.45,
                      }}>{task.desc}</p>
                    )}

                    <span style={{
                      display: "inline-flex",
                      fontSize: 9.5,
                      fontWeight: 800,
                      letterSpacing: ".35px",
                      color: PRIORITY_COLORS[task.priority],
                      background: `${PRIORITY_COLORS[task.priority]}18`,
                      border: `1px solid ${PRIORITY_COLORS[task.priority]}2b`,
                      padding: "3px 8px",
                      borderRadius: 20,
                    }}>{task.priority.toUpperCase()}</span>
                  </article>
                ))}

                {visibleTasks.length === 0 && (
                  <div style={{
                    textAlign: "center",
                    padding: "27px 10px",
                    color: "rgba(255,255,255,.28)",
                    fontSize: 12,
                    border: isDropTarget ? `1px dashed ${col.color}88` : "1px dashed rgba(255,255,255,.09)",
                    borderRadius: 10,
                    background: isDropTarget ? `${col.color}0d` : "transparent",
                  }}>
                    {searchQ ? "No matching tasks" : dragInfo ? "Drop task here" : "No tasks yet"}
                  </div>
                )}
              </div>

              <div style={{ padding: "3px 10px 11px" }}>
                <button
                  onClick={() => openAdd(col.id)}
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,.045)",
                    border: "1px dashed rgba(255,255,255,.14)",
                    borderRadius: 9,
                    padding: "8px",
                    color: "rgba(255,255,255,.55)",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                    transition: "all .18s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,.09)";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,.25)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,.045)";
                    e.currentTarget.style.color = "rgba(255,255,255,.55)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,.14)";
                  }}
                >
                  + Add Task
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {/* Modal */}
      {modal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={e => { if (e.target === e.currentTarget) setModal(null); }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(4,6,25,.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
            zIndex: 100,
            backdropFilter: "blur(7px)",
          }}
        >
          <div style={{
            background: "linear-gradient(145deg,#18194b,#24205f)",
            border: "1px solid rgba(255,255,255,.13)",
            borderRadius: 18,
            padding: 24,
            width: "100%",
            maxWidth: 410,
            boxShadow: "0 25px 70px rgba(0,0,0,.55)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 11, color: "#818cf8", fontWeight: 800, letterSpacing: ".7px", marginBottom: 4 }}>
                  {modal.mode === "add" ? "NEW TASK" : "UPDATE TASK"}
                </div>
                <h3 style={{ margin: 0, fontSize: 19, fontWeight: 750 }}>
                  {modal.mode === "add" ? "Add New Task" : "Edit Task"}
                </h3>
              </div>
              <button
                onClick={() => setModal(null)}
                aria-label="Close"
                style={{
                  width: 30, height: 30, borderRadius: 8, border: "none",
                  background: "rgba(255,255,255,.06)", color: "rgba(255,255,255,.6)",
                  cursor: "pointer", fontSize: 18,
                }}
              >×</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,.58)", display: "block", marginBottom: 6, fontWeight: 650 }}>
                  TASK TITLE *
                </label>
                <input
                  autoFocus
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Enter task title..."
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,.58)", display: "block", marginBottom: 6, fontWeight: 650 }}>
                  DESCRIPTION
                </label>
                <textarea
                  value={form.desc}
                  onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
                  placeholder="Add a short description..."
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical", minHeight: 82 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,.58)", display: "block", marginBottom: 7, fontWeight: 650 }}>
                  PRIORITY
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  {["High", "Medium", "Low"].map(p => (
                    <button
                      key={p}
                      onClick={() => setForm(f => ({ ...f, priority: p }))}
                      style={{
                        flex: 1,
                        padding: "9px 6px",
                        borderRadius: 9,
                        border: `1px solid ${form.priority === p ? PRIORITY_COLORS[p] + "88" : "rgba(255,255,255,.10)"}`,
                        background: form.priority === p ? `${PRIORITY_COLORS[p]}18` : "rgba(255,255,255,.04)",
                        color: form.priority === p ? PRIORITY_COLORS[p] : "rgba(255,255,255,.58)",
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 9, marginTop: 5 }}>
                <button
                  onClick={() => setModal(null)}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 9,
                    border: "1px solid rgba(255,255,255,.12)",
                    background: "rgba(255,255,255,.055)", color: "#fff",
                    cursor: "pointer", fontSize: 13, fontWeight: 600,
                  }}
                >Cancel</button>

                <button
                  onClick={saveTask}
                  disabled={!form.title.trim()}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 9, border: "none",
                    background: form.title.trim() ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,.10)",
                    color: "#fff",
                    cursor: form.title.trim() ? "pointer" : "not-allowed",
                    fontSize: 13, fontWeight: 750,
                    boxShadow: form.title.trim() ? "0 8px 20px rgba(99,102,241,.25)" : "none",
                  }}
                >
                  {modal.mode === "add" ? "Add Task" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        html, body, #root {
          width: 100%;
          min-width: 100%;
          min-height: 100%;
          margin: 0 !important;
          padding: 0 !important;
        }

        #root {
          max-width: none !important;
        }

        body {
          overflow-x: hidden;
        }

        * { box-sizing: border-box; }
        button, input, textarea { font-family: inherit; }
        ::placeholder { color: rgba(255,255,255,.35); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,.03); }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.16); border-radius: 10px; }

        @media (max-width: 900px) {
          .task-board {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 680px) {
          header {
            padding: 14px 16px !important;
            gap: 12px !important;
          }

          header > div:first-child {
            width: 100%;
          }

          header > div:nth-child(2) {
            width: 100%;
            max-width: none !important;
            margin-left: 0 !important;
            flex-basis: 100% !important;
          }

          header > div:nth-child(3) {
            width: 100%;
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) auto;
            gap: 7px !important;
          }

          header > div:nth-child(3) > div {
            min-width: 0 !important;
          }

          header > div:nth-child(3) > button {
            min-height: 52px;
          }

          .task-board {
            grid-template-columns: minmax(0, 1fr) !important;
            padding: 14px !important;
            gap: 14px !important;
          }

          .task-board section {
            width: 100%;
            min-width: 0 !important;
          }
        }

        @media (max-width: 430px) {
          header > div:nth-child(3) {
            grid-template-columns: repeat(3, 1fr);
          }

          header > div:nth-child(3) > button {
            grid-column: 1 / -1;
            min-height: 42px;
          }

          .task-board {
            padding: 10px !important;
          }

          .task-board article {
            padding: 10px !important;
          }
        }
      `}</style>
    </div>
  );
}
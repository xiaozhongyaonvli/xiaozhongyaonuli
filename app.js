const STORAGE_KEY = "daily-effort-log-v1";

const calendarGrid = document.getElementById("calendarGrid");
const yearSelect = document.getElementById("yearSelect");
const monthSelect = document.getElementById("monthSelect");
const prevMonthButton = document.getElementById("prevMonthButton");
const nextMonthButton = document.getElementById("nextMonthButton");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const saveStatus = document.getElementById("saveStatus");
const noteInput = document.getElementById("noteInput");
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");
const exportButton = document.getElementById("exportButton");
const importInput = document.getElementById("importInput");
const recurringTodoForm = document.getElementById("recurringTodoForm");
const recurringTodoInput = document.getElementById("recurringTodoInput");
const recurringRangeAmount = document.getElementById("recurringRangeAmount");
const recurringRangeUnit = document.getElementById("recurringRangeUnit");
const recurringStatus = document.getElementById("recurringStatus");

const today = new Date();
let visibleYear = today.getFullYear();
let visibleMonth = today.getMonth();
let selectedDate = formatDate(today);
let entries = loadEntries();
let saveTimer = null;

init();

function init() {
  renderYearOptions();
  renderMonthOptions();
  bindEvents();
  render();
}

function bindEvents() {
  prevMonthButton.addEventListener("click", () => {
    visibleMonth -= 1;
    if (visibleMonth < 0) {
      visibleMonth = 11;
      visibleYear -= 1;
    }
    render();
  });

  nextMonthButton.addEventListener("click", () => {
    visibleMonth += 1;
    if (visibleMonth > 11) {
      visibleMonth = 0;
      visibleYear += 1;
    }
    render();
  });

  yearSelect.addEventListener("change", () => {
    visibleYear = Number(yearSelect.value);
    render();
  });

  monthSelect.addEventListener("change", () => {
    visibleMonth = Number(monthSelect.value);
    render();
  });

  noteInput.addEventListener("input", () => {
    const entry = getOrCreateEntry(selectedDate);
    entry.note = noteInput.value;
    saveCurrentEntry(entry);
  });

  todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const entry = getOrCreateEntry(selectedDate);
    entry.todos.push(createTodo(text));
    todoInput.value = "";
    saveCurrentEntry(entry);
    renderEntry();
    renderCalendar();
  });

  todoInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      todoForm.requestSubmit();
    }
  });

  recurringTodoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    createRecurringTodos();
  });

  exportButton.addEventListener("click", exportBackup);
  importInput.addEventListener("change", importBackup);
}

function render() {
  yearSelect.value = String(visibleYear);
  monthSelect.value = String(visibleMonth);
  renderCalendar();
  renderEntry();
}

function renderYearOptions() {
  const currentYear = today.getFullYear();
  yearSelect.innerHTML = "";

  for (let year = currentYear - 10; year <= currentYear + 10; year += 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = `${year} 年`;
    yearSelect.appendChild(option);
  }
}

function renderMonthOptions() {
  monthSelect.innerHTML = "";

  for (let month = 0; month < 12; month += 1) {
    const option = document.createElement("option");
    option.value = String(month);
    option.textContent = `${month + 1} 月`;
    monthSelect.appendChild(option);
  }
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const firstDay = new Date(visibleYear, visibleMonth, 1);
  const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
  const leadingEmptyCells = (firstDay.getDay() + 6) % 7;

  for (let i = 0; i < leadingEmptyCells; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day-cell empty";
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = formatDate(new Date(visibleYear, visibleMonth, day));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day-cell";
    button.setAttribute("aria-label", `${date} 记录`);

    if (date === formatDate(today)) button.classList.add("today");
    if (date === selectedDate) button.classList.add("selected");
    if (hasContent(entries[date])) button.appendChild(createRecordDot());

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = String(day);
    button.prepend(number);

    button.addEventListener("click", () => {
      selectedDate = date;
      render();
    });

    calendarGrid.appendChild(button);
  }
}

function renderEntry() {
  const entry = entries[selectedDate] || createEmptyEntry();
  selectedDateTitle.textContent = formatDateTitle(selectedDate);
  noteInput.value = entry.note || "";
  todoList.innerHTML = "";

  const total = entry.todos.length;
  const done = entry.todos.filter((todo) => todo.done).length;
  todoCount.textContent = total ? `${done}/${total} 已完成` : "暂无计划";

  if (!entry.todos.length) {
    const empty = document.createElement("li");
    empty.className = "empty-todos";
    empty.textContent = "还没有 todo，添加一个今天要完成的计划。";
    todoList.appendChild(empty);
    return;
  }

  entry.todos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item${todo.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", `标记 ${todo.text} 完成状态`);
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      saveCurrentEntry(entry);
      renderEntry();
      renderCalendar();
    });

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-todo";
    deleteButton.textContent = "删除";
    deleteButton.addEventListener("click", () => {
      entry.todos = entry.todos.filter((itemTodo) => itemTodo.id !== todo.id);
      saveCurrentEntry(entry);
      renderEntry();
      renderCalendar();
    });

    item.append(checkbox, text, deleteButton);
    todoList.appendChild(item);
  });
}

function getOrCreateEntry(date) {
  if (!entries[date]) {
    entries[date] = createEmptyEntry();
  }
  return entries[date];
}

function createEmptyEntry() {
  return {
    note: "",
    todos: [],
    updatedAt: new Date().toISOString(),
  };
}

function saveCurrentEntry(entry) {
  saveEntryForDate(selectedDate, entry);
}

function saveEntryForDate(date, entry) {
  entry.updatedAt = new Date().toISOString();

  if (!hasContent(entry)) {
    delete entries[date];
  } else {
    entries[date] = entry;
  }

  saveEntries();
  showSavedSoon();
}

function createRecurringTodos() {
  const text = recurringTodoInput.value.trim();
  const weekdays = getSelectedRecurringWeekdays();
  const amount = Number(recurringRangeAmount.value);
  const unit = recurringRangeUnit.value;

  if (!text) {
    setRecurringStatus("请先输入任务内容。");
    recurringTodoInput.focus();
    return;
  }

  if (!weekdays.length) {
    setRecurringStatus("请选择至少一个星期。");
    return;
  }

  if (!Number.isInteger(amount) || amount < 1) {
    setRecurringStatus("范围至少为 1。");
    recurringRangeAmount.focus();
    return;
  }

  const dates = getRecurringDates(weekdays, amount, unit);
  let addedCount = 0;
  let skippedCount = 0;

  dates.forEach((date) => {
    const entry = getOrCreateEntry(date);
    const alreadyExists = entry.todos.some((todo) => todo.text === text);

    if (alreadyExists) {
      skippedCount += 1;
      return;
    }

    entry.todos.push(createTodo(text));
    saveEntryForDate(date, entry);
    addedCount += 1;
  });

  if (addedCount > 0) {
    recurringTodoInput.value = "";
  }

  setRecurringStatus(
    skippedCount
      ? `已添加 ${addedCount} 个，跳过 ${skippedCount} 个重复任务。`
      : `已添加 ${addedCount} 个重复任务。`
  );
  renderEntry();
  renderCalendar();
}

function getSelectedRecurringWeekdays() {
  return Array.from(document.querySelectorAll('input[name="recurringWeekday"]:checked')).map((input) =>
    Number(input.value)
  );
}

function getRecurringDates(weekdays, amount, unit) {
  const startDate = startOfDay(today);
  const endDate =
    unit === "months"
      ? addDays(addMonths(startDate, amount), -1)
      : addDays(startDate, amount - 1);
  const weekdaySet = new Set(weekdays);
  const dates = [];

  for (let cursor = new Date(startDate); cursor <= endDate; cursor = addDays(cursor, 1)) {
    if (weekdaySet.has(cursor.getDay())) {
      dates.push(formatDate(cursor));
    }
  }

  return dates;
}

function createTodo(text) {
  return {
    id: `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    done: false,
  };
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? normalizeEntries(parsed) : {};
  } catch {
    return {};
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function normalizeEntries(source) {
  const normalized = {};

  Object.entries(source).forEach(([date, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isPlainObject(entry)) return;

    normalized[date] = {
      note: typeof entry.note === "string" ? entry.note : "",
      todos: Array.isArray(entry.todos)
        ? entry.todos
            .filter((todo) => isPlainObject(todo) && typeof todo.text === "string")
            .map((todo) => ({
              id: typeof todo.id === "string" ? todo.id : `todo-${Date.now()}-${Math.random()}`,
              text: todo.text,
              done: Boolean(todo.done),
            }))
        : [],
      updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : new Date().toISOString(),
    };
  });

  return normalized;
}

function exportBackup() {
  const backup = JSON.stringify(entries, null, 2);
  const blob = new Blob([backup], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `daily-effort-backup-${formatDate(new Date())}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!isPlainObject(parsed)) {
        window.alert("导入失败：备份文件格式不正确。");
        return;
      }

      entries = normalizeEntries(parsed);
      saveEntries();
      render();
      window.alert("导入成功。");
    } catch {
      window.alert("导入失败：无法读取这个 JSON 文件。");
    } finally {
      importInput.value = "";
    }
  };
  reader.readAsText(file);
}

function hasContent(entry) {
  if (!entry) return false;
  const hasNote = Boolean((entry.note || "").trim());
  const hasTodos = Array.isArray(entry.todos) && entry.todos.length > 0;
  return hasNote || hasTodos;
}

function createRecordDot() {
  const dot = document.createElement("span");
  dot.className = "record-dot";
  return dot;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function addMonths(date, months) {
  const nextDate = new Date(date);
  const originalDay = nextDate.getDate();

  nextDate.setDate(1);
  nextDate.setMonth(nextDate.getMonth() + months);
  nextDate.setDate(Math.min(originalDay, getDaysInMonth(nextDate)));

  return nextDate;
}

function getDaysInMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function formatDateTitle(dateString) {
  const [year, month, day] = dateString.split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()];
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日 ${weekday}`;
}

function showSavedSoon() {
  saveStatus.textContent = "保存中...";
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    saveStatus.textContent = "已保存";
    renderCalendar();
  }, 250);
}

function setRecurringStatus(message) {
  recurringStatus.textContent = message;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

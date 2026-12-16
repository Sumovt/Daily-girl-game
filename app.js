const TASKS = [
  { id: "water", label: "喝一杯水", icon: "💧" },
  { id: "move", label: "活動身體 10 分鐘", icon: "🌿" },
  { id: "read", label: "閱讀 10 分鐘", icon: "📖" },
  { id: "tidy", label: "整理一個小角落", icon: "🧺" },
];

const STORAGE_KEY = "qingri-game-v1";
const RESPONSES = {
  "今天心情如何？": "今天心情還不錯，因為可以和你說說話呀。你呢？不管今天是晴天還是陰天，都可以慢慢來。",
  "給我一點鼓勵": "你已經很努力了，記得不用一次做到完美。先完成一件小事，就值得給自己一個大大的稱讚！",
  "說個可愛的笑話": "為什麼小熊不喜歡下雨？因為牠怕變成「濕」熊～好啦，這個笑話有沒有讓你嘴角上揚一點？",
  "我完成一個任務了！": "太棒了！每一個小小的完成，都是在好好照顧自己。要不要再挑一件簡單的來做？",
};

const todayLabel = document.querySelector("#today-label");
const streakCount = document.querySelector("#streak-count");
const taskCount = document.querySelector("#task-count");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const progressCaption = document.querySelector("#progress-caption");
const taskList = document.querySelector("#task-list");
const completeMessage = document.querySelector("#complete-message");
const chatWindow = document.querySelector("#chat-window");
const storageWarning = document.querySelector("#storage-warning");

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptyState() {
  return { days: {} };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return emptyState();
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || !parsed.days || typeof parsed.days !== "object") {
      throw new Error("Saved game data has an invalid format.");
    }
    return parsed;
  } catch (error) {
    storageWarning.hidden = false;
    storageWarning.textContent = "無法讀取上次的任務紀錄，今天仍可繼續使用。";
    console.error("Unable to load daily game progress:", error);
    return emptyState();
  }
}

let state = loadState();
let today = localDateKey();

function getCompletedTasks(dayKey) {
  const record = state.days[dayKey];
  if (!record || !Array.isArray(record.completed)) return [];
  return record.completed.filter((id) => TASKS.some((task) => task.id === id));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageWarning.hidden = true;
  } catch (error) {
    storageWarning.hidden = false;
    storageWarning.textContent = "無法保存紀錄，請檢查瀏覽器儲存空間或隱私設定。";
    console.error("Unable to save daily game progress:", error);
  }
}

function fullCompletion(dayKey) {
  return getCompletedTasks(dayKey).length === TASKS.length;
}

function calculateStreak() {
  const cursor = new Date();
  if (!fullCompletion(today)) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;

  while (fullCompletion(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderTasks() {
  const completed = getCompletedTasks(today);
  taskList.replaceChildren();

  for (const task of TASKS) {
    const row = document.createElement("li");
    row.className = "task-row";

    const label = document.createElement("label");
    label.className = "task-label";

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = completed.includes(task.id);
    checkbox.setAttribute("aria-label", task.label);
    checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));

    const checkmark = document.createElement("span");
    checkmark.className = "task-checkmark";
    checkmark.setAttribute("aria-hidden", "true");
    checkmark.textContent = "✓";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.label;

    const icon = document.createElement("span");
    icon.className = "task-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = task.icon;

    label.append(checkbox, checkmark, text, icon);
    row.append(label);
    taskList.append(row);
  }

  const count = completed.length;
  const ratio = count / TASKS.length;
  taskCount.textContent = `${count} / ${TASKS.length}`;
  progressFill.style.width = `${ratio * 100}%`;
  progressTrack.setAttribute("aria-valuenow", String(count));
  progressCaption.textContent = count === TASKS.length
    ? "太好了，今天的清單全部完成！"
    : count === 0
      ? "先從一件小事開始吧。"
      : `再完成 ${TASKS.length - count} 件小事，就達成今天的目標。`;
  completeMessage.hidden = count !== TASKS.length;
  streakCount.textContent = String(calculateStreak());
}

function updateTodayLabel() {
  todayLabel.textContent = new Intl.DateTimeFormat("zh-Hant", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());
}

function syncToday() {
  const currentDay = localDateKey();
  if (currentDay === today) return;
  today = currentDay;
  updateTodayLabel();
  renderTasks();
}

function toggleTask(taskId, checked) {
  syncToday();
  const completed = new Set(getCompletedTasks(today));
  if (checked) completed.add(taskId);
  else completed.delete(taskId);
  state.days[today] = { completed: [...completed] };
  saveState();
  renderTasks();
}

function appendMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message message-${sender}`;
  message.textContent = text;
  chatWindow.append(message);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function chat(prompt) {
  appendMessage(prompt, "user");
  appendMessage(RESPONSES[prompt], "girl");
}

document.querySelector("#prompt-list").addEventListener("click", (event) => {
  syncToday();
  const button = event.target.closest("button[data-prompt]");
  if (button) chat(button.dataset.prompt);
});

document.addEventListener("visibilitychange", syncToday);

updateTodayLabel();
appendMessage("嗨，今天也辛苦了！想先聊聊天，還是一起完成一件小任務呢？", "girl");
renderTasks();

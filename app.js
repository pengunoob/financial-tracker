const storageKey = "financialTrackerState";
const activeTabStorageKey = "financialTrackerActiveTab";
const appTabs = ["savings", "expenses", "spreadsheet"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const categories = ["groceries", "transit", "dining", "household", "other"];
const categoryLabels = {
  groceries: "Groceries",
  transit: "Transit",
  dining: "Dining",
  household: "Household",
  other: "Other"
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

if (new URLSearchParams(window.location.search).has("reset")) {
  localStorage.removeItem(storageKey);
  localStorage.removeItem(activeTabStorageKey);
  window.history.replaceState(null, "", window.location.pathname);
}

const state = loadState();

const elements = {
  goalForm: document.querySelector("#goalForm"),
  goalName: document.querySelector("#goalName"),
  goalTarget: document.querySelector("#goalTarget"),
  goalSaved: document.querySelector("#goalSaved"),
  goalDate: document.querySelector("#goalDate"),
  contributionForm: document.querySelector("#contributionForm"),
  contributionAmount: document.querySelector("#contributionAmount"),
  contributionNote: document.querySelector("#contributionNote"),
  contributionHistory: document.querySelector("#contributionHistory"),
  progressPercent: document.querySelector("#progressPercent"),
  progressFill: document.querySelector("#progressFill"),
  activeGoalName: document.querySelector("#activeGoalName"),
  activeGoalAmount: document.querySelector("#activeGoalAmount"),
  activeGoalRemaining: document.querySelector("#activeGoalRemaining"),
  projectionStatus: document.querySelector("#projectionStatus"),
  projectionAverage: document.querySelector("#projectionAverage"),
  projectionDate: document.querySelector("#projectionDate"),
  projectionMonthly: document.querySelector("#projectionMonthly"),
  projectionInsight: document.querySelector("#projectionInsight"),
  expenseForm: document.querySelector("#expenseForm"),
  expenseName: document.querySelector("#expenseName"),
  expenseAmount: document.querySelector("#expenseAmount"),
  expenseFrequency: document.querySelector("#expenseFrequency"),
  expenseDue: document.querySelector("#expenseDue"),
  expenseList: document.querySelector("#expenseList"),
  expenseHistoryLog: document.querySelector("#expenseHistoryLog"),
  clearHistory: document.querySelector("#clearHistory"),
  monthlyEstimate: document.querySelector("#monthlyEstimate"),
  weeklyTitle: document.querySelector("#weeklyTitle"),
  summarySheetLabel: document.querySelector("#summarySheetLabel"),
  sheetDateLabel: document.querySelector("#sheetDateLabel"),
  sheetFirstColumn: document.querySelector("#sheetFirstColumn"),
  sheetModeControls: document.querySelectorAll('input[name="sheetMode"]'),
  sheetTotalLabel: document.querySelector("#sheetTotalLabel"),
  weekStart: document.querySelector("#weekStart"),
  weeklyBody: document.querySelector("#weeklyBody"),
  weeklyTotalsRow: document.querySelector("#weeklyTotalsRow"),
  weeklyTotal: document.querySelector("#weeklyTotal"),
  weeklyChart: document.querySelector("#weeklyChart"),
  largestCategory: document.querySelector("#largestCategory"),
  trendTitle: document.querySelector("#trendTitle"),
  trendCompareLabel: document.querySelector("#trendCompareLabel"),
  trendChange: document.querySelector("#trendChange"),
  trendCurrentLabel: document.querySelector("#trendCurrentLabel"),
  trendCurrent: document.querySelector("#trendCurrent"),
  trendPreviousLabel: document.querySelector("#trendPreviousLabel"),
  trendPrevious: document.querySelector("#trendPrevious"),
  trendAverageLabel: document.querySelector("#trendAverageLabel"),
  trendAverage: document.querySelector("#trendAverage"),
  trendInsight: document.querySelector("#trendInsight"),
  trendChart: document.querySelector("#trendChart"),
  clearWeek: document.querySelector("#clearWeek"),
  exportWeek: document.querySelector("#exportWeek"),
  appTabButtons: document.querySelectorAll(".tab-button"),
  appTabPanels: document.querySelectorAll("[data-tab-panel]"),
  summarySavings: document.querySelector("#summarySavings"),
  summaryUpcoming: document.querySelector("#summaryUpcoming"),
  summaryWeekly: document.querySelector("#summaryWeekly")
};

function createDefaultState() {
  const weekKey = formatDate(getMonday(new Date()));
  const previousWeekKey = addDays(weekKey, -7);
  const dayKey = formatDate(new Date());
  return {
    goal: {
      name: "Emergency fund",
      target: 5000,
      saved: 1250,
      targetDate: addDays(new Date(), 180),
      history: [
        { id: cryptoId(), amount: 250, note: "Paycheck transfer", date: addDays(new Date(), -3) },
        { id: cryptoId(), amount: 100, note: "Cash deposit", date: addDays(new Date(), -9) }
      ]
    },
    expenses: [
      {
        id: cryptoId(),
        name: "Rent",
        amount: 1200,
        frequency: "monthly",
        dueDate: addDays(new Date(), 4)
      },
      {
        id: cryptoId(),
        name: "Phone plan",
        amount: 72,
        frequency: "monthly",
        dueDate: addDays(new Date(), 10)
      },
      {
        id: cryptoId(),
        name: "Car insurance",
        amount: 380,
        frequency: "quarterly",
        dueDate: addDays(new Date(), 24)
      }
    ],
    activity: [
      {
        id: cryptoId(),
        type: "bill-paid",
        title: "Rent marked paid",
        detail: "Regular expense history starts here.",
        amount: 1200,
        date: addDays(new Date(), -6)
      },
      {
        id: cryptoId(),
        type: "spreadsheet-updated",
        title: "Groceries updated",
        detail: "Saturday entry changed in the weekly spreadsheet.",
        amount: 64.88,
        date: addDays(new Date(), -4)
      }
    ],
    weekly: {
      mode: "weekly",
      selectedWeek: weekKey,
      selectedDay: dayKey,
      weeks: {
        [previousWeekKey]: {
          Monday: { groceries: 35.2, transit: 8, dining: 10.5, household: 0, other: 0 },
          Tuesday: { groceries: 0, transit: 8, dining: 15.25, household: 0, other: 0 },
          Wednesday: { groceries: 26.75, transit: 8, dining: 0, household: 18.4, other: 0 },
          Thursday: { groceries: 0, transit: 8, dining: 14.8, household: 0, other: 7.5 },
          Friday: { groceries: 0, transit: 8, dining: 31.25, household: 0, other: 0 },
          Saturday: { groceries: 58.1, transit: 0, dining: 19.95, household: 0, other: 12 },
          Sunday: { groceries: 0, transit: 0, dining: 0, household: 0, other: 0 }
        },
        [weekKey]: {
          Monday: { groceries: 42.36, transit: 8, dining: 0, household: 0, other: 0 },
          Tuesday: { groceries: 0, transit: 8, dining: 18.72, household: 0, other: 0 },
          Wednesday: { groceries: 0, transit: 8, dining: 12.5, household: 24.95, other: 0 },
          Thursday: { groceries: 31.1, transit: 8, dining: 0, household: 0, other: 10 },
          Friday: { groceries: 0, transit: 8, dining: 26, household: 0, other: 0 },
          Saturday: { groceries: 64.88, transit: 0, dining: 22.4, household: 0, other: 17.5 },
          Sunday: { groceries: 0, transit: 0, dining: 0, household: 0, other: 0 }
        }
      },
      days: {
        [dayKey]: createEmptyDailyEntry()
      }
    }
  };
}

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    return createDefaultState();
  }

  try {
    return normalizeState(JSON.parse(saved));
  } catch {
    return createDefaultState();
  }
}

function normalizeState(savedState) {
  const fallback = createDefaultState();
  const mode = savedState.weekly?.mode === "daily" ? "daily" : "weekly";
  const selectedWeek = savedState.weekly?.selectedWeek || fallback.weekly.selectedWeek;
  const selectedDay = savedState.weekly?.selectedDay || fallback.weekly.selectedDay;
  return {
    goal: {
      ...fallback.goal,
      ...savedState.goal,
      history: Array.isArray(savedState.goal?.history) ? savedState.goal.history : []
    },
    expenses: Array.isArray(savedState.expenses) ? savedState.expenses : [],
    activity: Array.isArray(savedState.activity) ? savedState.activity : [],
    weekly: {
      mode,
      selectedWeek,
      selectedDay,
      weeks: savedState.weekly?.weeks || { [selectedWeek]: createEmptyWeek() },
      days: savedState.weekly?.days || { [selectedDay]: createEmptyDailyEntry() }
    }
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function cryptoId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function parseDate(value) {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  if (typeof value === "string") {
    const parts = value.slice(0, 10).split("-").map(Number);
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
  }

  return new Date();
}

function formatDate(value) {
  const date = parseDate(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(value, amount) {
  const date = parseDate(value);
  date.setDate(date.getDate() + amount);
  return formatDate(date);
}

function getMonday(value) {
  const date = parseDate(value);
  const weekday = date.getDay();
  const offset = weekday === 0 ? -6 : 1 - weekday;
  date.setDate(date.getDate() + offset);
  return date;
}

function dateDiffInDays(start, end) {
  const startDate = parseDate(start);
  const endDate = parseDate(end);
  return Math.round((endDate - startDate) / 86400000);
}

function readableDate(value) {
  return shortDate.format(parseDate(value));
}

function createEmptyWeek() {
  return days.reduce((week, day) => {
    week[day] = categories.reduce((row, category) => {
      row[category] = 0;
      return row;
    }, {});
    return week;
  }, {});
}

function createEmptyDailyEntry() {
  return categories.reduce((entry, category) => {
    entry[category] = 0;
    return entry;
  }, {});
}

function getSelectedWeek() {
  const key = state.weekly.selectedWeek;
  if (!state.weekly.weeks[key]) {
    state.weekly.weeks[key] = createEmptyWeek();
  }
  return state.weekly.weeks[key];
}

function getSelectedDaily() {
  const key = state.weekly.selectedDay;
  if (!state.weekly.days[key]) {
    state.weekly.days[key] = createEmptyDailyEntry();
  }
  return state.weekly.days[key];
}

function getWeekTotals() {
  const week = getSelectedWeek();
  const byCategory = categories.reduce((totals, category) => {
    totals[category] = 0;
    return totals;
  }, {});
  const byDay = {};

  days.forEach((day) => {
    byDay[day] = categories.reduce((total, category) => {
      const amount = toNumber(week[day]?.[category]);
      byCategory[category] += amount;
      return total + amount;
    }, 0);
  });

  const total = Object.values(byDay).reduce((sum, value) => sum + value, 0);
  return { byCategory, byDay, total };
}

function getDailyTotals() {
  const entry = getSelectedDaily();
  const byCategory = categories.reduce((totals, category) => {
    totals[category] = toNumber(entry[category]);
    return totals;
  }, {});
  const total = Object.values(byCategory).reduce((sum, value) => sum + value, 0);
  return { byCategory, byDay: { [state.weekly.selectedDay]: total }, total };
}

function getActiveSheetTotals() {
  return state.weekly.mode === "daily" ? getDailyTotals() : getWeekTotals();
}

function monthlyEquivalent(expense) {
  const amount = toNumber(expense.amount);
  const multipliers = {
    weekly: 52 / 12,
    monthly: 1,
    quarterly: 1 / 3,
    yearly: 1 / 12
  };
  return amount * multipliers[expense.frequency];
}

function advanceDueDate(dueDate, frequency) {
  const date = parseDate(dueDate);
  const today = parseDate(new Date());

  do {
    if (frequency === "weekly") {
      date.setDate(date.getDate() + 7);
    }
    if (frequency === "monthly") {
      date.setMonth(date.getMonth() + 1);
    }
    if (frequency === "quarterly") {
      date.setMonth(date.getMonth() + 3);
    }
    if (frequency === "yearly") {
      date.setFullYear(date.getFullYear() + 1);
    }
  } while (date < today);

  return formatDate(date);
}

function getInitialAppTab() {
  const hashTab = window.location.hash.replace("#panel-", "").replace("#", "");
  const savedTab = localStorage.getItem(activeTabStorageKey);

  if (appTabs.includes(hashTab)) {
    return hashTab;
  }
  if (appTabs.includes(savedTab)) {
    return savedTab;
  }
  return "savings";
}

function setActiveAppTab(tabName, options = {}) {
  const activeTab = appTabs.includes(tabName) ? tabName : "savings";

  elements.appTabButtons.forEach((button) => {
    const isActive = button.dataset.tabTarget === activeTab;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
    button.tabIndex = isActive ? 0 : -1;
  });

  elements.appTabPanels.forEach((panel) => {
    panel.hidden = panel.dataset.tabPanel !== activeTab;
  });

  if (options.store !== false) {
    localStorage.setItem(activeTabStorageKey, activeTab);
  }
}

function recordActivity(type, title, detail, amount = 0) {
  state.activity.unshift({
    id: cryptoId(),
    type,
    title,
    detail,
    amount: toNumber(amount),
    date: formatDate(new Date()),
    at: new Date().toISOString()
  });
  state.activity = state.activity.slice(0, 80);
}

function sortActivity(activity) {
  return activity.slice().sort((a, b) => {
    const aTime = a.at ? new Date(a.at).getTime() : parseDate(a.date).getTime();
    const bTime = b.at ? new Date(b.at).getTime() : parseDate(b.date).getTime();
    return bTime - aTime;
  });
}

function getWeekTotalForKey(key) {
  const week = state.weekly.weeks[key] || createEmptyWeek();
  return days.reduce((weekTotal, day) => {
    return weekTotal + categories.reduce((dayTotal, category) => dayTotal + toNumber(week[day]?.[category]), 0);
  }, 0);
}

function getDailyTotalForKey(key) {
  const entry = state.weekly.days[key] || createEmptyDailyEntry();
  return categories.reduce((total, category) => total + toNumber(entry[category]), 0);
}

function getTrendData() {
  const isDaily = state.weekly.mode === "daily";
  const selectedKey = isDaily ? state.weekly.selectedDay : state.weekly.selectedWeek;
  const count = isDaily ? 7 : 6;
  const step = isDaily ? 1 : 7;
  const periods = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const key = addDays(selectedKey, -index * step);
    periods.push({
      key,
      label: isDaily ? shortPeriodDate(key) : `Week ${shortPeriodDate(key)}`,
      value: isDaily ? getDailyTotalForKey(key) : getWeekTotalForKey(key)
    });
  }

  return periods;
}

function shortPeriodDate(value) {
  const date = parseDate(value);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function getAverage(values) {
  if (!values.length) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function addMonths(value, amount) {
  const date = parseDate(value);
  date.setMonth(date.getMonth() + amount);
  return formatDate(date);
}

function renderGoal() {
  const goal = state.goal;
  const target = toNumber(goal.target);
  const saved = Math.min(toNumber(goal.saved), target || toNumber(goal.saved));
  const progress = target > 0 ? Math.min(saved / target, 1) : 0;
  const progressPercent = `${Math.round(progress * 100)}%`;
  const remaining = Math.max(target - saved, 0);

  elements.goalName.value = goal.name || "";
  elements.goalTarget.value = target || "";
  elements.goalSaved.value = toNumber(goal.saved) || "";
  elements.goalDate.value = goal.targetDate ? formatDate(goal.targetDate) : "";
  elements.progressPercent.textContent = progressPercent;
  elements.progressFill.style.setProperty("--progress", progressPercent);
  document.documentElement.style.setProperty("--progress", progressPercent);
  elements.activeGoalName.textContent = goal.name || "No active goal";
  elements.activeGoalAmount.textContent = `${money.format(toNumber(goal.saved))} saved`;
  elements.activeGoalRemaining.textContent = target
    ? `${money.format(remaining)} remaining by ${readableDate(goal.targetDate || new Date())}`
    : "Set a target amount";

  if (!goal.history.length) {
    elements.contributionHistory.innerHTML = '<div class="empty-state">No contributions yet.</div>';
  } else {
    elements.contributionHistory.innerHTML = goal.history
      .slice()
      .sort((a, b) => parseDate(b.date) - parseDate(a.date))
      .map((item) => `
        <div class="history-item">
          <div>
            <strong>${money.format(toNumber(item.amount))}</strong>
            <p>${escapeHtml(item.note || "Contribution")} on ${readableDate(item.date)}</p>
          </div>
        </div>
      `)
      .join("");
  }
}

function renderProjection() {
  const target = toNumber(state.goal.target);
  const saved = toNumber(state.goal.saved);
  const remaining = Math.max(target - saved, 0);
  const contributions = state.goal.history
    .filter((item) => toNumber(item.amount) > 0)
    .map((item) => ({ ...item, amount: toNumber(item.amount), date: formatDate(item.date) }))
    .sort((a, b) => parseDate(a.date) - parseDate(b.date));

  const totalContributed = contributions.reduce((sum, item) => sum + item.amount, 0);
  const averageContribution = contributions.length ? totalContributed / contributions.length : 0;
  const firstContributionDate = contributions[0]?.date || formatDate(new Date());
  const daysCovered = Math.max(dateDiffInDays(firstContributionDate, new Date()), 14);
  const monthlyPace = contributions.length ? (totalContributed / daysCovered) * 30.437 : 0;
  const daysToTargetDate = state.goal.targetDate ? dateDiffInDays(new Date(), state.goal.targetDate) : 0;
  const neededMonthly = remaining > 0 && daysToTargetDate > 0
    ? remaining / Math.max(daysToTargetDate / 30.437, 1)
    : remaining;

  elements.projectionAverage.textContent = averageContribution ? money.format(averageContribution) : "$0.00";
  elements.projectionMonthly.textContent = target ? money.format(neededMonthly) : "$0.00";

  if (!target) {
    elements.projectionStatus.textContent = "Set a target";
    elements.projectionDate.textContent = "Not ready";
    elements.projectionInsight.textContent = "Set a savings target to see a goal forecast.";
    return;
  }

  if (remaining <= 0) {
    elements.projectionStatus.textContent = "Goal reached";
    elements.projectionDate.textContent = "Reached";
    elements.projectionMonthly.textContent = "$0.00";
    elements.projectionInsight.textContent = "This savings goal is fully funded.";
    return;
  }

  if (!contributions.length || monthlyPace <= 0) {
    elements.projectionStatus.textContent = "Need history";
    elements.projectionDate.textContent = "Not enough data";
    elements.projectionInsight.textContent = "Add a few contributions to build a more useful forecast.";
    return;
  }

  const projectedDays = Math.ceil((remaining / monthlyPace) * 30.437);
  const projectedDate = addDays(new Date(), projectedDays);
  const onPace = state.goal.targetDate && parseDate(projectedDate) <= parseDate(state.goal.targetDate);

  elements.projectionDate.textContent = readableDate(projectedDate);
  elements.projectionStatus.textContent = onPace ? "On pace" : "Needs attention";
  elements.projectionInsight.textContent = `At the current pace of ${money.format(monthlyPace)} per month, this goal is projected for ${readableDate(projectedDate)}.`;
}

function renderActivity() {
  if (!state.activity.length) {
    elements.expenseHistoryLog.innerHTML = '<div class="empty-state">No expense history yet.</div>';
    return;
  }

  elements.expenseHistoryLog.innerHTML = sortActivity(state.activity)
    .slice(0, 20)
    .map((item) => `
      <div class="activity-item">
        <div>
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.detail || "")} ${item.date ? `on ${readableDate(item.date)}` : ""}</p>
        </div>
        ${toNumber(item.amount) ? `<span class="activity-amount">${money.format(toNumber(item.amount))}</span>` : ""}
      </div>
    `)
    .join("");
}

function getExpenseStatus(expense) {
  const daysUntilDue = dateDiffInDays(new Date(), expense.dueDate);
  if (daysUntilDue < 0) {
    return { label: "Overdue", className: "overdue" };
  }
  if (daysUntilDue <= 7) {
    return { label: "Due soon", className: "soon" };
  }
  return { label: "Scheduled", className: "scheduled" };
}

function renderExpenses() {
  const monthlyTotal = state.expenses.reduce((total, expense) => total + monthlyEquivalent(expense), 0);
  elements.monthlyEstimate.textContent = money.format(monthlyTotal);

  if (!state.expenses.length) {
    elements.expenseList.innerHTML = '<div class="empty-state">No regular expenses added yet.</div>';
    return;
  }

  elements.expenseList.innerHTML = state.expenses
    .slice()
    .sort((a, b) => parseDate(a.dueDate) - parseDate(b.dueDate))
    .map((expense) => {
      const status = getExpenseStatus(expense);
      return `
        <article class="expense-card">
          <div class="expense-main">
            <h3>${escapeHtml(expense.name)}</h3>
            <div class="expense-meta">
              <span>${money.format(toNumber(expense.amount))}</span>
              <span>${capitalize(expense.frequency)}</span>
              <span>Due ${readableDate(expense.dueDate)}</span>
              <span class="status-pill ${status.className}">${status.label}</span>
            </div>
          </div>
          <div class="expense-actions">
            <button class="button" type="button" data-action="paid" data-id="${expense.id}">Paid</button>
            <button class="button quiet" type="button" data-action="delete" data-id="${expense.id}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSpreadsheet() {
  elements.sheetModeControls.forEach((control) => {
    control.checked = control.value === state.weekly.mode;
  });

  if (state.weekly.mode === "daily") {
    renderDailySheet();
    return;
  }

  renderWeeklySheet();
}

function renderWeeklySheet() {
  const week = getSelectedWeek();
  const totals = getWeekTotals();

  elements.weeklyTitle.textContent = "Weekly Expense Spreadsheet";
  elements.sheetDateLabel.textContent = "Week of";
  elements.sheetFirstColumn.textContent = "Day";
  elements.sheetTotalLabel.textContent = "Weekly total";
  elements.weeklyChart.setAttribute("aria-label", "Weekly expense chart");
  elements.weekStart.value = state.weekly.selectedWeek;
  elements.weeklyBody.innerHTML = days
    .map((day) => {
      const cells = categories
        .map((category) => `
          <td>
            <input
              type="number"
              min="0"
              step="0.01"
              inputmode="decimal"
              aria-label="${day} ${categoryLabels[category]}"
              data-day="${day}"
              data-category="${category}"
              value="${week[day]?.[category] || ""}"
            >
          </td>
        `)
        .join("");
      return `
        <tr>
          <th scope="row" class="sheet-day">${day}</th>
          ${cells}
          <td class="row-total" data-row-total="${day}">${money.format(totals.byDay[day])}</td>
        </tr>
      `;
    })
    .join("");

  elements.weeklyTotalsRow.innerHTML = `
    <th scope="row">Totals</th>
    ${categories.map((category) => `<td class="column-total" data-column-total="${category}">${money.format(totals.byCategory[category])}</td>`).join("")}
    <td class="column-total" data-sheet-total-cell>${money.format(totals.total)}</td>
  `;

  updateWeeklyOutputs(totals);
}

function renderDailySheet() {
  const entry = getSelectedDaily();
  const totals = getDailyTotals();

  elements.weeklyTitle.textContent = "Daily Expense Spreadsheet";
  elements.sheetDateLabel.textContent = "Day";
  elements.sheetFirstColumn.textContent = "Date";
  elements.sheetTotalLabel.textContent = "Daily total";
  elements.weeklyChart.setAttribute("aria-label", "Daily expense chart");
  elements.weekStart.value = state.weekly.selectedDay;
  elements.weeklyBody.innerHTML = `
    <tr>
      <th scope="row" class="sheet-day">${readableDate(state.weekly.selectedDay)}</th>
      ${categories
        .map((category) => `
          <td>
            <input
              type="number"
              min="0"
              step="0.01"
              inputmode="decimal"
              aria-label="Daily ${categoryLabels[category]}"
              data-category="${category}"
              value="${entry[category] || ""}"
            >
          </td>
        `)
        .join("")}
      <td class="row-total" data-daily-total-cell>${money.format(totals.total)}</td>
    </tr>
  `;

  elements.weeklyTotalsRow.innerHTML = `
    <th scope="row">Totals</th>
    ${categories.map((category) => `<td class="column-total" data-column-total="${category}">${money.format(totals.byCategory[category])}</td>`).join("")}
    <td class="column-total" data-sheet-total-cell>${money.format(totals.total)}</td>
  `;

  updateWeeklyOutputs(totals);
}

function updateWeeklyOutputs(currentTotals = getActiveSheetTotals()) {
  if (state.weekly.mode === "daily") {
    const dailyCell = document.querySelector("[data-daily-total-cell]");
    if (dailyCell) {
      dailyCell.textContent = money.format(currentTotals.total);
    }
  } else {
    days.forEach((day) => {
      const cell = document.querySelector(`[data-row-total="${day}"]`);
      if (cell) {
        cell.textContent = money.format(currentTotals.byDay[day]);
      }
    });
  }

  categories.forEach((category) => {
    const cell = document.querySelector(`[data-column-total="${category}"]`);
    if (cell) {
      cell.textContent = money.format(currentTotals.byCategory[category]);
    }
  });

  const sheetTotalCell = document.querySelector("[data-sheet-total-cell]");
  if (sheetTotalCell) {
    sheetTotalCell.textContent = money.format(currentTotals.total);
  }

  elements.weeklyTotal.textContent = money.format(currentTotals.total);
  renderLargestCategory(currentTotals);
  drawWeeklyChart(currentTotals);
  renderTrends();
}

function renderLargestCategory(totals) {
  const winner = categories.reduce((best, category) => {
    if (totals.byCategory[category] > best.amount) {
      return { category, amount: totals.byCategory[category] };
    }
    return best;
  }, { category: "", amount: 0 });

  elements.largestCategory.textContent = winner.amount
    ? `${categoryLabels[winner.category]} is the largest category at ${money.format(winner.amount)}.`
    : "No expenses logged yet.";
}

function drawWeeklyChart(totals) {
  const canvas = elements.weeklyChart;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const bars = state.weekly.mode === "daily"
    ? categories.map((category) => ({ label: categoryLabels[category], value: totals.byCategory[category] }))
    : days.map((day) => ({ label: day, value: totals.byDay[day] }));
  const maxValue = Math.max(...bars.map((bar) => bar.value), 1);
  const padding = 28;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const barWidth = chartWidth / bars.length - 12;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0b1714";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(193, 211, 199, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const y = padding + (chartHeight / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }

  bars.forEach((bar, index) => {
    const value = bar.value;
    const barHeight = Math.max((value / maxValue) * chartHeight, value > 0 ? 6 : 0);
    const x = padding + index * (chartWidth / bars.length) + 6;
    const y = height - padding - barHeight;
    const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
    gradient.addColorStop(0, "#46c587");
    gradient.addColorStop(1, "#d8a848");

    ctx.fillStyle = value > 0 ? gradient : "rgba(237, 246, 239, 0.1)";
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = "#a8b9ae";
    ctx.font = "700 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(bar.label.slice(0, 3), x + barWidth / 2, height - 9);
  });
}

function renderTrends() {
  const trendData = getTrendData();
  const current = trendData[trendData.length - 1]?.value || 0;
  const previous = trendData[trendData.length - 2]?.value || 0;
  const change = current - previous;
  const average = getAverage(trendData.map((period) => period.value));
  const isDaily = state.weekly.mode === "daily";

  elements.trendTitle.textContent = isDaily ? "Daily Spending Trends" : "Weekly Spending Trends";
  elements.trendCurrentLabel.textContent = isDaily ? "Selected day" : "Selected week";
  elements.trendPreviousLabel.textContent = isDaily ? "Previous day" : "Previous week";
  elements.trendAverageLabel.textContent = isDaily ? "7-day average" : "6-week average";
  elements.trendCompareLabel.textContent = change > 0 ? "Increase" : change < 0 ? "Decrease" : "Change";
  elements.trendChange.textContent = `${change > 0 ? "+" : change < 0 ? "-" : ""}${money.format(Math.abs(change))}`;
  elements.trendCurrent.textContent = money.format(current);
  elements.trendPrevious.textContent = money.format(previous);
  elements.trendAverage.textContent = money.format(average);

  if (current === 0 && previous === 0) {
    elements.trendInsight.textContent = "Start logging expenses to see spending patterns.";
  } else if (previous === 0) {
    elements.trendInsight.textContent = `This ${isDaily ? "day" : "week"} has ${money.format(current)} logged with no previous period to compare yet.`;
  } else if (change > 0) {
    elements.trendInsight.textContent = `Spending is up ${money.format(change)} from the previous ${isDaily ? "day" : "week"}.`;
  } else if (change < 0) {
    elements.trendInsight.textContent = `Spending is down ${money.format(Math.abs(change))} from the previous ${isDaily ? "day" : "week"}.`;
  } else {
    elements.trendInsight.textContent = `Spending matches the previous ${isDaily ? "day" : "week"}.`;
  }

  drawTrendChart(trendData);
}

function drawTrendChart(trendData) {
  const canvas = elements.trendChart;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = 32;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const maxValue = Math.max(...trendData.map((period) => period.value), 1);
  const barWidth = chartWidth / trendData.length - 14;
  const points = [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0b1714";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(193, 211, 199, 0.16)";
  ctx.lineWidth = 1;
  for (let index = 0; index < 4; index += 1) {
    const y = padding + (chartHeight / 3) * index;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }

  trendData.forEach((period, index) => {
    const slotWidth = chartWidth / trendData.length;
    const x = padding + index * slotWidth + 7;
    const barHeight = Math.max((period.value / maxValue) * chartHeight, period.value > 0 ? 6 : 0);
    const y = height - padding - barHeight;
    const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
    gradient.addColorStop(0, "#6ba9c9");
    gradient.addColorStop(1, "#46c587");

    ctx.fillStyle = period.value > 0 ? gradient : "rgba(237, 246, 239, 0.1)";
    ctx.fillRect(x, y, barWidth, barHeight);
    points.push({ x: x + barWidth / 2, y });

    ctx.fillStyle = "#a8b9ae";
    ctx.font = "700 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(period.label, x + barWidth / 2, height - 10);
  });

  ctx.strokeStyle = "#d8a848";
  ctx.lineWidth = 3;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });
  ctx.stroke();

  points.forEach((point) => {
    ctx.beginPath();
    ctx.fillStyle = "#d8a848";
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function renderSummary() {
  const upcoming = state.expenses.reduce((sum, expense) => {
    const daysUntilDue = dateDiffInDays(new Date(), expense.dueDate);
    return daysUntilDue <= 14 ? sum + toNumber(expense.amount) : sum;
  }, 0);
  const activeSheetTotal = getActiveSheetTotals().total;

  elements.summarySavings.textContent = money.format(toNumber(state.goal.saved));
  elements.summaryUpcoming.textContent = money.format(upcoming);
  elements.summarySheetLabel.textContent = state.weekly.mode === "daily" ? "This Day" : "This Week";
  elements.summaryWeekly.textContent = money.format(activeSheetTotal);
}

function renderAll() {
  renderGoal();
  renderProjection();
  renderExpenses();
  renderActivity();
  renderSpreadsheet();
  renderSummary();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

elements.appTabButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    setActiveAppTab(button.dataset.tabTarget);
  });

  button.addEventListener("keydown", (event) => {
    const keyActions = {
      ArrowRight: (index + 1) % appTabs.length,
      ArrowLeft: (index - 1 + appTabs.length) % appTabs.length,
      Home: 0,
      End: appTabs.length - 1
    };

    if (!(event.key in keyActions)) {
      return;
    }

    event.preventDefault();
    const nextButton = elements.appTabButtons[keyActions[event.key]];
    setActiveAppTab(nextButton.dataset.tabTarget);
    nextButton.focus();
  });
});

elements.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.goal.name = elements.goalName.value.trim() || "Savings goal";
  state.goal.target = toNumber(elements.goalTarget.value);
  state.goal.saved = toNumber(elements.goalSaved.value);
  state.goal.targetDate = elements.goalDate.value || "";
  saveState();
  renderAll();
});

elements.contributionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = toNumber(elements.contributionAmount.value);
  if (!amount) {
    elements.contributionAmount.focus();
    return;
  }

  state.goal.saved = toNumber(state.goal.saved) + amount;
  state.goal.history.unshift({
    id: cryptoId(),
    amount,
    note: elements.contributionNote.value.trim(),
    date: formatDate(new Date())
  });

  elements.contributionAmount.value = "";
  elements.contributionNote.value = "";
  saveState();
  renderAll();
});

elements.expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const expense = {
    id: cryptoId(),
    name: elements.expenseName.value.trim(),
    amount: toNumber(elements.expenseAmount.value),
    frequency: elements.expenseFrequency.value,
    dueDate: elements.expenseDue.value
  };
  state.expenses.push(expense);
  recordActivity(
    "bill-added",
    `${expense.name} added`,
    `${capitalize(expense.frequency)} expense due ${readableDate(expense.dueDate)}.`,
    expense.amount
  );
  elements.expenseForm.reset();
  elements.expenseFrequency.value = "monthly";
  elements.expenseDue.value = addDays(new Date(), 7);
  saveState();
  renderAll();
});

elements.expenseList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const expense = state.expenses.find((item) => item.id === button.dataset.id);
  if (!expense) {
    return;
  }

  if (button.dataset.action === "paid") {
    const oldDueDate = expense.dueDate;
    const nextDueDate = advanceDueDate(expense.dueDate, expense.frequency);
    expense.dueDate = nextDueDate;
    recordActivity(
      "bill-paid",
      `${expense.name} marked paid`,
      `Due ${readableDate(oldDueDate)}. Next due ${readableDate(nextDueDate)}.`,
      expense.amount
    );
  }

  if (button.dataset.action === "delete") {
    state.expenses = state.expenses.filter((item) => item.id !== expense.id);
    recordActivity(
      "bill-removed",
      `${expense.name} removed`,
      `${capitalize(expense.frequency)} expense removed from regular tracking.`,
      expense.amount
    );
  }

  saveState();
  renderAll();
});

elements.clearHistory.addEventListener("click", () => {
  state.activity = [];
  saveState();
  renderActivity();
});

elements.sheetModeControls.forEach((control) => {
  control.addEventListener("change", () => {
    state.weekly.mode = control.value;
    saveState();
    renderAll();
  });
});

elements.weekStart.addEventListener("change", () => {
  if (state.weekly.mode === "daily") {
    state.weekly.selectedDay = formatDate(elements.weekStart.value);
  } else {
    state.weekly.selectedWeek = formatDate(getMonday(elements.weekStart.value));
  }
  saveState();
  renderAll();
});

elements.weeklyBody.addEventListener("focusin", (event) => {
  const input = event.target.closest("input[data-category]");
  if (input) {
    input.dataset.previousValue = String(toNumber(input.value));
  }
});

elements.weeklyBody.addEventListener("input", (event) => {
  const input = event.target.closest("input[data-category]");
  if (!input) {
    return;
  }

  if (state.weekly.mode === "daily") {
    const entry = getSelectedDaily();
    entry[input.dataset.category] = toNumber(input.value);
  } else {
    const week = getSelectedWeek();
    week[input.dataset.day][input.dataset.category] = toNumber(input.value);
  }

  saveState();
  updateWeeklyOutputs();
  renderSummary();
});

elements.weeklyBody.addEventListener("change", (event) => {
  const input = event.target.closest("input[data-category]");
  if (!input) {
    return;
  }

  const previousValue = toNumber(input.dataset.previousValue);
  const currentValue = toNumber(input.value);
  if (previousValue === currentValue) {
    return;
  }

  const category = categoryLabels[input.dataset.category];
  const isDaily = state.weekly.mode === "daily";
  const period = isDaily
    ? readableDate(state.weekly.selectedDay)
    : `${input.dataset.day}, week of ${readableDate(state.weekly.selectedWeek)}`;
  recordActivity(
    "spreadsheet-updated",
    `${category} updated`,
    `${period} changed from ${money.format(previousValue)} to ${money.format(currentValue)}.`,
    currentValue
  );
  saveState();
  renderActivity();
});

elements.clearWeek.addEventListener("click", () => {
  const totalBeforeClear = getActiveSheetTotals().total;
  if (totalBeforeClear > 0) {
    const label = state.weekly.mode === "daily"
      ? `Daily spreadsheet cleared`
      : `Weekly spreadsheet cleared`;
    const detail = state.weekly.mode === "daily"
      ? `${readableDate(state.weekly.selectedDay)} entries were cleared.`
      : `Week of ${readableDate(state.weekly.selectedWeek)} entries were cleared.`;
    recordActivity("spreadsheet-cleared", label, detail, totalBeforeClear);
  }

  if (state.weekly.mode === "daily") {
    state.weekly.days[state.weekly.selectedDay] = createEmptyDailyEntry();
  } else {
    state.weekly.weeks[state.weekly.selectedWeek] = createEmptyWeek();
  }
  saveState();
  renderAll();
});

elements.exportWeek.addEventListener("click", () => {
  const rows = state.weekly.mode === "daily" ? getDailyExportRows() : getWeeklyExportRows();
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = state.weekly.mode === "daily"
    ? `daily-expenses-${state.weekly.selectedDay}.csv`
    : `weekly-expenses-${state.weekly.selectedWeek}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
});

function getWeeklyExportRows() {
  const week = getSelectedWeek();
  return [
    ["Day", ...categories.map((category) => categoryLabels[category]), "Total"],
    ...days.map((day) => {
      const values = categories.map((category) => toNumber(week[day][category]));
      const total = values.reduce((sum, value) => sum + value, 0);
      return [day, ...values, total];
    })
  ];
}

function getDailyExportRows() {
  const entry = getSelectedDaily();
  const values = categories.map((category) => toNumber(entry[category]));
  const total = values.reduce((sum, value) => sum + value, 0);
  return [
    ["Date", ...categories.map((category) => categoryLabels[category]), "Total"],
    [state.weekly.selectedDay, ...values, total]
  ];
}

function csvCell(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

elements.expenseDue.value = addDays(new Date(), 7);
setActiveAppTab(getInitialAppTab(), { store: false });
renderAll();

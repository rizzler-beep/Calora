const STORAGE_KEY = 'calora-state-v1';
const ringCircumference = 2 * Math.PI * 76;

const FOOD_DATABASE = [
  { name: 'White rice, cooked', serving: '1 cup / 158g', calories: 205, protein: 4.3, carbs: 44.5, fat: 0.4 },
  { name: 'Brown rice, cooked', serving: '1 cup / 195g', calories: 216, protein: 5, carbs: 44.8, fat: 1.8 },
  { name: 'Roti / chapati', serving: '1 medium', calories: 120, protein: 3.5, carbs: 18, fat: 3.7 },
  { name: 'Paratha', serving: '1 piece', calories: 260, protein: 5, carbs: 36, fat: 10 },
  { name: 'Chicken breast, cooked', serving: '100g', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Chicken curry', serving: '1 cup', calories: 290, protein: 25, carbs: 8, fat: 17 },
  { name: 'Beef curry', serving: '1 cup', calories: 360, protein: 28, carbs: 7, fat: 24 },
  { name: 'Fish curry', serving: '1 cup', calories: 240, protein: 26, carbs: 6, fat: 12 },
  { name: 'Salmon, cooked', serving: '100g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Tuna, canned in water', serving: '100g', calories: 116, protein: 26, carbs: 0, fat: 1 },
  { name: 'Egg, boiled', serving: '1 large', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3 },
  { name: 'Omelette', serving: '2 eggs', calories: 188, protein: 13, carbs: 1.5, fat: 14 },
  { name: 'Lentil dal', serving: '1 cup', calories: 230, protein: 14, carbs: 36, fat: 4 },
  { name: 'Chickpeas, cooked', serving: '1 cup', calories: 269, protein: 14.5, carbs: 45, fat: 4.2 },
  { name: 'Mixed vegetables', serving: '1 cup', calories: 90, protein: 4, carbs: 18, fat: 1 },
  { name: 'Potato, boiled', serving: '1 medium', calories: 161, protein: 4.3, carbs: 36.6, fat: 0.2 },
  { name: 'Sweet potato', serving: '1 medium', calories: 112, protein: 2, carbs: 26, fat: 0.1 },
  { name: 'Banana', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.3 },
  { name: 'Apple', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { name: 'Orange', serving: '1 medium', calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2 },
  { name: 'Mango', serving: '1 cup sliced', calories: 99, protein: 1.4, carbs: 25, fat: 0.6 },
  { name: 'Greek yogurt', serving: '170g', calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { name: 'Plain yogurt / doi', serving: '1 cup', calories: 149, protein: 8.5, carbs: 11.4, fat: 8 },
  { name: 'Milk, whole', serving: '1 cup', calories: 149, protein: 7.7, carbs: 11.7, fat: 8 },
  { name: 'Oats, cooked', serving: '1 cup', calories: 154, protein: 6, carbs: 27, fat: 3 },
  { name: 'Peanut butter', serving: '2 tbsp', calories: 188, protein: 7, carbs: 7, fat: 16 },
  { name: 'Almonds', serving: '28g', calories: 164, protein: 6, carbs: 6, fat: 14 },
  { name: 'Bread, white', serving: '1 slice', calories: 79, protein: 2.7, carbs: 14.7, fat: 1 },
  { name: 'Bread, whole wheat', serving: '1 slice', calories: 81, protein: 4, carbs: 13.8, fat: 1.1 },
  { name: 'Pasta, cooked', serving: '1 cup', calories: 221, protein: 8, carbs: 43, fat: 1.3 },
  { name: 'Noodles, cooked', serving: '1 cup', calories: 220, protein: 7, carbs: 40, fat: 3 },
  { name: 'Biryani, chicken', serving: '1 plate', calories: 650, protein: 32, carbs: 78, fat: 22 },
  { name: 'Khichuri', serving: '1 plate', calories: 420, protein: 16, carbs: 68, fat: 10 },
  { name: 'Samosa / singara', serving: '1 piece', calories: 160, protein: 3, carbs: 18, fat: 8 },
  { name: 'Black coffee', serving: '1 cup', calories: 2, protein: 0.3, carbs: 0, fat: 0 },
  { name: 'Milk tea with sugar', serving: '1 cup', calories: 120, protein: 3, carbs: 18, fat: 4 },
];

const $ = (id) => document.getElementById(id);
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const formatNumber = (n) => Math.round(Number(n) || 0).toLocaleString();
const toNumber = (value) => Number(value) || 0;
const clamp = (number, min, max) => Math.min(Math.max(number, min), max);
const dayName = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
const prettyDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

let state = loadState();
let selectedDate = todayISO();
let lastPlan = calculatePlanFromInputs();

function defaultState() {
  return {
    targetCalories: 2000,
    goals: { protein: 130, carbs: 250, fat: 67 },
    meals: {},
    water: {},
    notes: {},
    profile: null,
  };
}

function loadState() {
  try {
    return { ...defaultState(), ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}) };
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2100);
}

function calculatePlanFromInputs() {
  const sex = $('sex')?.value || 'male';
  const age = toNumber($('age')?.value || 28);
  const height = toNumber($('height')?.value || 175);
  const weight = toNumber($('weight')?.value || 72);
  const activity = toNumber($('activity')?.value || 1.55);
  const goalAdjustment = toNumber($('goal')?.value || 0);
  const bmr = sex === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;
  const tdee = bmr * activity;
  const calories = clamp(tdee + goalAdjustment, 1200, 6000);
  const protein = Math.round(weight * (goalAdjustment < 0 ? 2 : 1.8));
  const fat = Math.round((calories * 0.3) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { sex, age, height, weight, activity, goalAdjustment, bmr, tdee, calories, protein, fat, carbs };
}

function renderPlan(plan = lastPlan) {
  $('resultCalories').textContent = formatNumber(plan.calories);
  $('resultBmr').textContent = `${formatNumber(plan.bmr)} kcal`;
  $('resultTdee').textContent = `${formatNumber(plan.tdee)} kcal`;
  $('resultProtein').textContent = `${formatNumber(plan.protein)}g`;
  $('resultCarbs').textContent = `${formatNumber(plan.carbs)}g`;
  $('resultFat').textContent = `${formatNumber(plan.fat)}g`;
}

function mealsFor(date) {
  return state.meals[date] || [];
}

function totalsFor(date) {
  return mealsFor(date).reduce((totals, meal) => {
    totals.calories += meal.calories;
    totals.protein += meal.protein;
    totals.carbs += meal.carbs;
    totals.fat += meal.fat;
    return totals;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function setSelectedDate(date) {
  selectedDate = date;
  $('mealDate').value = date;
  $('dailyNotes').value = state.notes[date] || '';
  renderAll();
}

function shiftDate(iso, delta) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + delta);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function renderDashboard() {
  const totals = totalsFor(selectedDate);
  const target = state.targetCalories || 2000;
  const remaining = target - totals.calories;
  const percent = target ? clamp((totals.calories / target) * 100, 0, 100) : 0;

  $('selectedDayTitle').textContent = selectedDate === todayISO() ? 'Today' : prettyDate(selectedDate);
  $('targetStat').textContent = formatNumber(target);
  $('remainingStat').textContent = formatNumber(remaining);
  $('remainingStat').style.color = remaining < 0 ? 'var(--danger)' : 'var(--text)';
  $('mealsStat').textContent = mealsFor(selectedDate).length;
  $('waterStat').textContent = state.water[selectedDate] || 0;
  $('waterCount').textContent = state.water[selectedDate] || 0;
  $('calorieBar').style.width = `${percent}%`;
  $('calorieBar').style.background = totals.calories > target ? 'linear-gradient(90deg, #ffd6a5, #ef9a9a)' : 'linear-gradient(90deg, var(--beige), var(--sand))';

  $('dayCalories').textContent = formatNumber(totals.calories);
  $('dayCaloriesGoal').textContent = `/ ${formatNumber(target)} kcal`;
  $('dayProtein').textContent = `${formatNumber(totals.protein)}g`;
  $('dayCarbs').textContent = `${formatNumber(totals.carbs)}g`;
  $('dayFat').textContent = `${formatNumber(totals.fat)}g`;
  $('proteinGoal').textContent = `Goal ${formatNumber(state.goals.protein)}g`;
  $('carbGoal').textContent = `Goal ${formatNumber(state.goals.carbs)}g`;
  $('fatGoal').textContent = `Goal ${formatNumber(state.goals.fat)}g`;

  $('heroCalories').textContent = formatNumber(totals.calories);
  $('heroProtein').textContent = `${formatNumber(totals.protein)}g`;
  $('heroCarbs').textContent = `${formatNumber(totals.carbs)}g`;
  $('heroFat').textContent = `${formatNumber(totals.fat)}g`;
  const offset = ringCircumference - (ringCircumference * percent) / 100;
  $('heroRing').style.strokeDasharray = ringCircumference;
  $('heroRing').style.strokeDashoffset = offset;
}

function renderMeals() {
  const list = $('mealList');
  const meals = mealsFor(selectedDate);
  list.innerHTML = '';
  if (!meals.length) {
    list.innerHTML = `<div class="empty-state">No meals logged for this day yet. Add your first meal to start tracking.</div>`;
    return;
  }
  meals.slice().reverse().forEach((meal) => {
    const item = document.createElement('article');
    item.className = 'meal-item';
    item.innerHTML = `
      <div class="meal-badge">${meal.type.charAt(0)}</div>
      <div class="meal-info">
        <strong>${escapeHTML(meal.name)}</strong>
        <span>${meal.type} • ${formatNumber(meal.calories)} kcal • P ${formatNumber(meal.protein)}g / C ${formatNumber(meal.carbs)}g / F ${formatNumber(meal.fat)}g</span>
      </div>
      <button class="delete-meal" type="button" data-id="${meal.id}">Delete</button>
    `;
    list.appendChild(item);
  });
}

function renderWeeklyChart() {
  const chart = $('weeklyChart');
  chart.innerHTML = '';
  const days = Array.from({ length: 7 }, (_, i) => shiftDate(selectedDate, i - 6));
  const totals = days.map((date) => totalsFor(date).calories);
  const max = Math.max(state.targetCalories, ...totals, 1);
  const average = totals.reduce((a, b) => a + b, 0) / 7;
  $('weeklyAverage').textContent = `Average ${formatNumber(average)} kcal`;

  days.forEach((date, index) => {
    const calories = totals[index];
    const height = clamp((calories / max) * 100, 3, 100);
    const wrap = document.createElement('div');
    wrap.className = 'chart-bar-wrap';
    wrap.innerHTML = `
      <span class="chart-value">${calories ? formatNumber(calories) : '—'}</span>
      <div class="chart-bar ${calories > state.targetCalories ? 'over' : ''}" style="height: ${height}%; animation-delay: ${index * 55}ms"></div>
      <span>${dayName(date)}</span>
    `;
    chart.appendChild(wrap);
  });
}

function renderGuidance() {
  const totals = totalsFor(selectedDate);
  const remaining = state.targetCalories - totals.calories;
  const tips = [];
  if (!mealsFor(selectedDate).length) {
    tips.push('Log your first meal for the selected day to receive more useful guidance.');
  } else if (remaining > 350) {
    tips.push(`You still have around ${formatNumber(remaining)} kcal available. Prioritize protein and fiber for satiety.`);
  } else if (remaining >= 0) {
    tips.push('You are close to your target. A light snack or hydration may be enough to finish the day.');
  } else {
    tips.push(`You are ${formatNumber(Math.abs(remaining))} kcal above target. Consider a lighter next meal or a walk if appropriate.`);
  }
  if (totals.protein < state.goals.protein * 0.75) tips.push('Protein is currently behind goal. Lean meat, eggs, fish, lentils, tofu, or yogurt can help.');
  if ((state.water[selectedDate] || 0) < 6) tips.push('Hydration is low. Aim for 6–8 glasses unless your clinician advised otherwise.');
  if (totals.carbs > state.goals.carbs * 1.2) tips.push('Carbs are trending high versus your macro target. Balance with protein and vegetables.');
  $('guidanceList').innerHTML = tips.map((tip) => `<li>${tip}</li>`).join('');
}

function renderAll() {
  renderDashboard();
  renderMeals();
  renderWeeklyChart();
  renderGuidance();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}

function populateFoodSelect() {
  const search = ($('foodSearch')?.value || '').trim().toLowerCase();
  const select = $('foodSelect');
  const current = select.value;
  const foods = FOOD_DATABASE.filter((food) => `${food.name} ${food.serving}`.toLowerCase().includes(search));
  select.innerHTML = foods.map((food) => {
    const index = FOOD_DATABASE.indexOf(food);
    return `<option value="${index}">${food.name} — ${food.serving} • ${food.calories} kcal</option>`;
  }).join('');
  if ([...select.options].some((option) => option.value === current)) select.value = current;
  updateNutritionPreview();
}

function getSelectedFood() {
  return FOOD_DATABASE[Number($('foodSelect')?.value || 0)];
}

function updateNutritionPreview() {
  const food = getSelectedFood();
  const servings = Math.max(0.25, toNumber($('servings')?.value) || 1);
  if (!food) {
    $('nutritionPreview').innerHTML = `<div><span>No food found</span><strong>—</strong></div>`;
    return;
  }
  $('nutritionPreview').innerHTML = `
    <div><span>Calories</span><strong>${formatNumber(food.calories * servings)}</strong></div>
    <div><span>Protein</span><strong>${formatNumber(food.protein * servings)}g</strong></div>
    <div><span>Carbs</span><strong>${formatNumber(food.carbs * servings)}g</strong></div>
    <div><span>Fat</span><strong>${formatNumber(food.fat * servings)}g</strong></div>
  `;
}

function hydrateProfile() {
  if (!state.profile) return;
  $('sex').value = state.profile.sex || 'male';
  $('age').value = state.profile.age || 28;
  $('height').value = state.profile.height || 175;
  $('weight').value = state.profile.weight || 72;
  $('activity').value = state.profile.activity || 1.55;
  $('goal').value = state.profile.goalAdjustment || 0;
  lastPlan = calculatePlanFromInputs();
}

function setupEvents() {
  $('calculatorForm').addEventListener('submit', (event) => {
    event.preventDefault();
    lastPlan = calculatePlanFromInputs();
    renderPlan(lastPlan);
    showToast('Plan calculated');
  });

  ['sex', 'age', 'height', 'weight', 'activity', 'goal'].forEach((id) => {
    $(id).addEventListener('input', () => {
      lastPlan = calculatePlanFromInputs();
      renderPlan(lastPlan);
    });
  });

  $('saveTargetBtn').addEventListener('click', () => {
    lastPlan = calculatePlanFromInputs();
    state.targetCalories = Math.round(lastPlan.calories);
    state.goals = { protein: lastPlan.protein, carbs: lastPlan.carbs, fat: lastPlan.fat };
    state.profile = { sex: lastPlan.sex, age: lastPlan.age, height: lastPlan.height, weight: lastPlan.weight, activity: lastPlan.activity, goalAdjustment: lastPlan.goalAdjustment };
    saveState();
    renderAll();
    showToast('Target saved');
  });

  $('mealDate').addEventListener('change', (event) => setSelectedDate(event.target.value));
  $('foodSearch').addEventListener('input', populateFoodSelect);
  $('foodSelect').addEventListener('change', updateNutritionPreview);
  $('servings').addEventListener('input', updateNutritionPreview);

  $('mealForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const date = $('mealDate').value || selectedDate;
    const selectedFood = getSelectedFood();
    const servings = Math.max(0.25, toNumber($('servings').value) || 1);
    if (!selectedFood) return showToast('Please choose a food');
    const meal = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      type: $('mealType').value,
      name: `${selectedFood.name} (${servings} × ${selectedFood.serving})`,
      calories: Math.round(selectedFood.calories * servings),
      protein: +(selectedFood.protein * servings).toFixed(1),
      carbs: +(selectedFood.carbs * servings).toFixed(1),
      fat: +(selectedFood.fat * servings).toFixed(1),
      createdAt: new Date().toISOString(),
    };
    state.meals[date] = [...(state.meals[date] || []), meal];
    saveState();
    setSelectedDate(date);
    $('servings').value = '1';
    updateNutritionPreview();
    showToast('Food added');
  });

  $('mealList').addEventListener('click', (event) => {
    const button = event.target.closest('.delete-meal');
    if (!button) return;
    state.meals[selectedDate] = mealsFor(selectedDate).filter((meal) => meal.id !== button.dataset.id);
    saveState();
    renderAll();
    showToast('Meal deleted');
  });

  $('prevDayBtn').addEventListener('click', () => setSelectedDate(shiftDate(selectedDate, -1)));
  $('nextDayBtn').addEventListener('click', () => setSelectedDate(shiftDate(selectedDate, 1)));
  $('todayBtn').addEventListener('click', () => setSelectedDate(todayISO()));

  $('plusWaterBtn').addEventListener('click', () => {
    state.water[selectedDate] = clamp((state.water[selectedDate] || 0) + 1, 0, 20);
    saveState();
    renderAll();
  });
  $('minusWaterBtn').addEventListener('click', () => {
    state.water[selectedDate] = clamp((state.water[selectedDate] || 0) - 1, 0, 20);
    saveState();
    renderAll();
  });

  $('clearDayBtn').addEventListener('click', () => {
    if (!confirm('Clear meals, water, and notes for this day?')) return;
    delete state.meals[selectedDate];
    delete state.water[selectedDate];
    delete state.notes[selectedDate];
    saveState();
    setSelectedDate(selectedDate);
    showToast('Day cleared');
  });

  $('dailyNotes').addEventListener('input', (event) => {
    state.notes[selectedDate] = event.target.value;
    saveState();
  });

  $('resetAllBtn').addEventListener('click', () => {
    if (!confirm('Reset all saved Calora data on this device?')) return;
    state = defaultState();
    saveState();
    setSelectedDate(todayISO());
    hydrateProfile();
    renderPlan(calculatePlanFromInputs());
    showToast('All data reset');
  });

  document.addEventListener('pointermove', (event) => {
    const glow = document.querySelector('.cursor-glow');
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

function setupRevealAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

function init() {
  $('heroDate').textContent = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  $('mealDate').value = selectedDate;
  hydrateProfile();
  lastPlan = calculatePlanFromInputs();
  renderPlan(lastPlan);
  populateFoodSelect();
  renderAll();
  setupEvents();
  setupRevealAnimations();
}

init();

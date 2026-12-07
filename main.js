import "./style.css";
import {
  districts,
  samplePrices,
  sampleTrend,
  priceCrops,
  getDistrictCropPrice,
  districtFuelUpdated,
  fuelTypes,
  getDistrictFuelPrice,
  getDistrictWeather,
  weatherConditions,
  answerFarmingQuestion,
} from "./data.js";
import { translations } from "./translations.js";

const state = { lang: "hi", district: "", marketCrop: "" };

const trendMonths = [
  { monthHi: "जुल", monthEn: "Jul" },
  { monthHi: "अग", monthEn: "Aug" },
  { monthHi: "सित", monthEn: "Sep" },
  { monthHi: "अक्टू", monthEn: "Oct" },
  { monthHi: "नव", monthEn: "Nov" },
  { monthHi: "दिस", monthEn: "Dec" },
];

const t = () => translations[state.lang];

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.title = state.lang === "hi" ? "कृषि मित्र | Krishi Mitra" : "Krishi Mitra | कृषि मित्र";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = t()[key];
    if (value) el.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const value = t()[key];
    if (value) el.placeholder = value;
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

/* ---------- Navigation ---------- */
function setupNav() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* ---------- Language switcher ---------- */
function setupLanguage() {
  const toggle = document.getElementById("langToggle");
  const label = document.getElementById("langLabel");

  toggle.addEventListener("click", () => {
    state.lang = state.lang === "hi" ? "en" : "hi";
    label.textContent = state.lang === "hi" ? "EN" : "हिं";
    applyTranslations();
    renderPrices();
    renderTrend();
    updateDistrictNote();
    refreshMarketPicker();
    refreshFuelDistrictNames();
    refreshWeatherDistrictNames();
    renderMarketPrice();
    renderFuelPrices();
    renderWeather();
    showToast(t().toast_lang);  });
}

/* ---------- District selector ---------- */
function populateDistricts() {
  const select = document.getElementById("districtSelect");
  districts.forEach((d) => {
    const option = document.createElement("option");
    option.value = d.code;
    option.textContent = state.lang === "hi" ? d.hi : d.en;
    select.appendChild(option);
  });
}

function refreshDistrictNames() {
  const select = document.getElementById("districtSelect");
  const selected = select.value;
  [...select.options].forEach((option) => {
    const d = districts.find((item) => item.code === option.value);
    if (d) option.textContent = state.lang === "hi" ? d.hi : d.en;
  });
  select.value = selected;
}

function updateDistrictNote() {
  const note = document.getElementById("districtNote");
  if (!state.district) {
    note.hidden = true;
    note.textContent = "";
    return;
  }
  const d = districts.find((item) => item.code === state.district);
  const name = state.lang === "hi" ? d.hi : d.en;
  note.textContent = state.lang === "hi"
    ? `आपने ${name} चुना है। ${name} की फसल जानकारी आपके लिए दिखाई जाएगी।`
    : `You selected ${name}. Crop information for ${name} will be shown for you.`;
  note.hidden = false;
}

function setupDistrict() {
  const select = document.getElementById("districtSelect");
  select.addEventListener("change", () => {
    state.district = select.value;
    updateDistrictNote();
    if (state.district) {
      const d = districts.find((item) => item.code === state.district);
      showToast(`${t().toast_district} ${state.lang === "hi" ? d.hi : d.en}`);
    }
    syncMarketDistrict();
    syncFuelDistrict();
    syncWeatherDistrict();
    renderMarketPrice();
    renderFuelPrices();
    renderWeather();
  });
}

/* ---------- Weather forecast (demo data) ---------- */
const weatherIcons = {
  sunny: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  partly: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="10" r="3"/><path d="M17 13a4 4 0 0 0-1-7.9A5 5 0 0 0 6.6 7"/><path d="M13 17h5a3 3 0 0 0 0-6"/></svg>',
  cloudy: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19a4.5 4.5 0 0 0 0-9h-1.8A7 7 0 1 0 8 19z"/></svg>',
  rain: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 13a4.5 4.5 0 0 0 0-9h-1.8A7 7 0 1 0 8 13z"/><path d="M8 17v2m4-1v2m4-3v2"/></svg>',
  showers: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 13a4.5 4.5 0 0 0 0-9h-1.8A7 7 0 1 0 8 13z"/><path d="M8 18v2m4-1v2m4-3v2"/></svg>',
};

function populateWeatherDistricts() {
  const select = document.getElementById("weatherDistrictSelect");
  districts.forEach((d) => {
    const option = document.createElement("option");
    option.value = d.code;
    option.textContent = state.lang === "hi" ? d.hi : d.en;
    select.appendChild(option);
  });
}

function refreshWeatherDistrictNames() {
  const select = document.getElementById("weatherDistrictSelect");
  const selected = select.value;
  [...select.options].forEach((option) => {
    const d = districts.find((item) => item.code === option.value);
    if (d) option.textContent = state.lang === "hi" ? d.hi : d.en;
  });
  select.value = selected;
}

function syncWeatherDistrict() {
  if (!state.district) return;
  document.getElementById("weatherDistrictSelect").value = state.district;
}

function weatherAdvisoryFor(days) {
  const rainy = days.some((d) => d.rainChance >= 60);
  if (rainy) return t().wf_advisory_rain;
  if (days[0].rainChance <= 20 && days[0].tempMax >= 32) return t().wf_advisory_irrigate;
  return t().wf_advisory_spray;
}

function renderWeather() {
  const empty = document.getElementById("weatherEmpty");
  const details = document.getElementById("weatherDetails");
  const weekCard = document.getElementById("weekCard");
  const district = document.getElementById("weatherDistrictSelect").value;
  const record = district ? getDistrictWeather(district) : null;

  if (!record) {
    empty.hidden = false;
    details.hidden = true;
    weekCard.hidden = true;
    return;
  }

  empty.hidden = true;
  details.hidden = false;
  weekCard.hidden = false;

  const d = districts.find((item) => item.code === district);
  document.getElementById("weatherSelectedDistrict").textContent =
    state.lang === "hi" ? `चुना हुआ जिला: ${d.hi}` : `Selected district: ${d.en}`;

  const today = record.days[0];
  document.getElementById("weatherTempMax").textContent = `${today.tempMax}°C`;
  document.getElementById("weatherTempMin").textContent = `${today.tempMin}°C`;
  document.getElementById("weatherCondition").textContent =
    state.lang === "hi" ? weatherConditions[today.condition].hi : weatherConditions[today.condition].en;
  document.getElementById("weatherRainChance").textContent = `${t().wf_rain_chance}: ${today.rainChance}%`;
  document.getElementById("weatherRainMm").textContent = `${t().wf_rain_mm}: ${today.rainMm}`;
  document.getElementById("weatherHumidity").textContent = `${record.humidity}%`;
  document.getElementById("weatherWind").textContent = `${record.windKmph} km/h`;
  document.getElementById("weatherUpdated").textContent =
    record.updatedDaysAgo === 0
      ? t().wf_today
      : `${record.updatedDaysAgo} ${t().wf_updated_days}`;
  document.getElementById("weatherAdvisory").textContent = weatherAdvisoryFor(record.days);

  const grid = document.getElementById("weekGrid");
  grid.innerHTML = "";
  const now = new Date();
  record.days.forEach((day, i) => {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    const cell = document.createElement("div");
    cell.className = `week-day${i === 0 ? " today" : ""}`;

    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = i === 0 ? t().wf_today : t().wf_days[date.getDay()];

    const icon = document.createElement("span");
    icon.className = "day-icon";
    icon.innerHTML = weatherIcons[day.condition];

    const cond = document.createElement("span");
    cond.className = "day-cond";
    cond.textContent = state.lang === "hi" ? weatherConditions[day.condition].hi : weatherConditions[day.condition].en;

    const temp = document.createElement("span");
    temp.className = "day-temp";
    temp.textContent = `${day.tempMax}° / ${day.tempMin}°`;

    const rain = document.createElement("span");
    rain.className = "day-rain";
    rain.textContent = `💧 ${day.rainChance}%`;

    cell.append(name, icon, cond, temp, rain);
    grid.appendChild(cell);
  });
}

function setupWeatherPicker() {
  populateWeatherDistricts();
  document.getElementById("weatherDistrictSelect").addEventListener("change", renderWeather);
}

/* ---------- Crop market prices feature (demo data) ---------- */
function populateMarketControls() {
  const districtSelect = document.getElementById("marketDistrict");
  districts.forEach((d) => {
    const option = document.createElement("option");
    option.value = d.code;
    option.textContent = state.lang === "hi" ? d.hi : d.en;
    districtSelect.appendChild(option);
  });

  const cropSelect = document.getElementById("marketCrop");
  priceCrops.forEach((c) => {
    const option = document.createElement("option");
    option.value = c.code;
    option.textContent = state.lang === "hi" ? c.hi : c.en;
    cropSelect.appendChild(option);
  });
}

function refreshMarketPicker() {
  const districtSelect = document.getElementById("marketDistrict");
  const cropSelect = document.getElementById("marketCrop");
  [...districtSelect.options].forEach((option) => {
    const d = districts.find((item) => item.code === option.value);
    if (d) option.textContent = state.lang === "hi" ? d.hi : d.en;
  });
  [...cropSelect.options].forEach((option) => {
    const c = priceCrops.find((item) => item.code === option.value);
    if (c) option.textContent = state.lang === "hi" ? c.hi : c.en;
  });
}

function syncMarketDistrict() {
  if (!state.district) return;
  document.getElementById("marketDistrict").value = state.district;
}

function syncFuelDistrict() {
  if (!state.district) return;
  document.getElementById("fuelDistrict").value = state.district;
}

function renderMarketPrice() {
  const empty = document.getElementById("marketEmpty");
  const details = document.getElementById("marketDetails");
  const district = document.getElementById("marketDistrict").value;
  const crop = document.getElementById("marketCrop").value;

  if (!district || !crop) {
    empty.textContent = !district ? t().cm_pick_district : t().cm_pick_crop;
    empty.hidden = false;
    details.hidden = true;
    return;
  }

  const record = getDistrictCropPrice(district, crop);
  if (!record) {
    empty.textContent = t().cm_pick_crop;
    empty.hidden = false;
    details.hidden = true;
    return;
  }

  empty.hidden = true;
  details.hidden = false;

  document.getElementById("marketPrice").textContent = `₹${record.price.toLocaleString("en-IN")}`;
  document.getElementById("marketName").textContent =
    state.lang === "hi" ? record.market.hi : record.market.en;

  const updated = document.getElementById("marketUpdated");
  updated.textContent =
    record.updatedDaysAgo === 0
      ? t().cm_today
      : `${record.updatedDaysAgo} ${t().cm_updated_days}`;

  const history = record.history;
  const prev = history[history.length - 2];
  const last = history[history.length - 1];
  const changeEl = document.getElementById("marketChange");
  if (last > prev) {
    changeEl.textContent = `▲ ${t().change_up}`;
    changeEl.className = "market-change up";
  } else if (last < prev) {
    changeEl.textContent = `▼ ${t().change_down}`;
    changeEl.className = "market-change down";
  } else {
    changeEl.textContent = `— ${t().change_same}`;
    changeEl.className = "market-change flat";
  }

  renderHistoryChart(history);
}

function renderHistoryChart(history) {
  const chart = document.getElementById("marketHistoryChart");
  const months = document.getElementById("marketHistoryMonths");
  chart.innerHTML = "";
  months.innerHTML = "";

  const max = Math.max(...history);
  const min = Math.min(...history);
  const crop = priceCrops.find((c) => c.code === state.marketCrop);
  chart.setAttribute("aria-label", `${crop ? (state.lang === "hi" ? crop.hi : crop.en) : ""} ${t().cm_crop_history_label}`);

  history.forEach((value, i) => {
    const bar = document.createElement("div");
    bar.className = "trend-bar";
    const scaled = 25 + ((value - min) / Math.max(max - min, 1)) * 75;
    bar.style.height = `${scaled}%`;
    const label = document.createElement("span");
    label.className = "bar-value";
    label.textContent = `₹${value.toLocaleString("en-IN")}`;
    bar.appendChild(label);

    const month = document.createElement("span");
    month.textContent = state.lang === "hi" ? trendMonths[i].monthHi : trendMonths[i].monthEn;

    chart.appendChild(bar);
    months.appendChild(month);
  });
}

function setupMarketPicker() {
  populateMarketControls();
  document.getElementById("marketDistrict").addEventListener("change", (e) => {
    state.district = e.target.value;
    document.getElementById("districtSelect").value = state.district;
    updateDistrictNote();
    renderMarketPrice();
  });
  document.getElementById("marketCrop").addEventListener("change", (e) => {
    state.marketCrop = e.target.value;
    renderMarketPrice();
  });
}

/* ---------- Fuel prices (demo data) ---------- */
function populateFuelDistricts() {
  const select = document.getElementById("fuelDistrict");
  districts.forEach((d) => {
    const option = document.createElement("option");
    option.value = d.code;
    option.textContent = state.lang === "hi" ? d.hi : d.en;
    select.appendChild(option);
  });
}

function refreshFuelDistrictNames() {
  const select = document.getElementById("fuelDistrict");
  const selected = select.value;
  [...select.options].forEach((option) => {
    const d = districts.find((item) => item.code === option.value);
    if (d) option.textContent = state.lang === "hi" ? d.hi : d.en;
  });
  select.value = selected;
}

function renderFuelPrices() {
  const grid = document.getElementById("fuelGrid");
  const empty = document.getElementById("fuelEmpty");
  const district = document.getElementById("fuelDistrict").value;

  if (!district || !getDistrictFuelPrice(district, "diesel")) {
    empty.hidden = false;
    grid.hidden = true;
    grid.innerHTML = "";
    return;
  }

  empty.hidden = true;
  grid.hidden = false;
  grid.innerHTML = "";

  const updated = districtFuelUpdated[district];

  for (const fuel of ["diesel", "petrol"]) {
    const record = getDistrictFuelPrice(district, fuel);
    const meta = fuelTypes.find((f) => f.code === fuel);
    const card = document.createElement("div");
    card.className = "fuel-card";

    const title = document.createElement("h3");
    title.textContent = state.lang === "hi" ? meta.hi : meta.en;

    const row = document.createElement("div");
    row.className = "fuel-price-row";
    const price = document.createElement("span");
    price.className = "fuel-price";
    price.textContent = `₹${record.price.toFixed(2)}`;
    const unit = document.createElement("span");
    unit.className = "fuel-unit";
    unit.textContent = t().fuel_unit;
    row.append(price, unit);

    const prev = record.history[record.history.length - 2];
    const last = record.history[record.history.length - 1];
    const change = document.createElement("span");
    if (last > prev) {
      change.textContent = `▲ ${t().fuel_up}`;
      change.className = "fuel-change up";
    } else if (last < prev) {
      change.textContent = `▼ ${t().fuel_down}`;
      change.className = "fuel-change down";
    } else {
      change.textContent = `— ${t().fuel_flat}`;
      change.className = "fuel-change flat";
    }
    row.appendChild(change);

    const metaLine = document.createElement("p");
    metaLine.className = "fuel-meta";
    metaLine.innerHTML = "";
    const label = document.createElement("span");
    label.textContent = `${t().fuel_last_updated}: `;
    const strong = document.createElement("strong");
    strong.textContent =
      updated === 0 ? t().fuel_today : `${updated} ${t().fuel_updated_days}`;
    metaLine.append(label, strong);

    const historyTitle = document.createElement("p");
    historyTitle.className = "history-title";
    historyTitle.textContent = t().fuel_history_title;

    const chart = document.createElement("div");
    chart.className = "trend-chart trend-chart-sm";
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", t().fuel_aria_label);

    const months = document.createElement("div");
    months.className = "trend-months trend-months-sm";

    const max = Math.max(...record.history);
    const min = Math.min(...record.history);
    record.history.forEach((value, i) => {
      const bar = document.createElement("div");
      bar.className = "trend-bar";
      bar.style.height = `${25 + ((value - min) / Math.max(max - min, 0.01)) * 75}%`;
      const barLabel = document.createElement("span");
      barLabel.className = "bar-value";
      barLabel.textContent = `₹${value.toFixed(1)}`;
      bar.appendChild(barLabel);

      const month = document.createElement("span");
      month.textContent = state.lang === "hi" ? trendMonths[i].monthHi : trendMonths[i].monthEn;

      chart.appendChild(bar);
      months.appendChild(month);
    });

    card.append(title, row, metaLine, historyTitle, chart, months);
    grid.appendChild(card);
  }
}

function setupFuelPicker() {
  populateFuelDistricts();
  document.getElementById("fuelDistrict").addEventListener("change", (e) => {
    state.district = e.target.value;
    document.getElementById("districtSelect").value = state.district;
    updateDistrictNote();
    syncMarketDistrict();
    syncWeatherDistrict();
    renderMarketPrice();
    renderWeather();
    renderFuelPrices();
  });
}

/* ---------- Krishi Mitra Assistant (Hindi farming helper) ---------- */
function appendChatBubble(text, who, isError = false) {
  const messages = document.getElementById("chatMessages");
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${who}${isError ? " error" : ""}`;
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

function setupAssistant() {
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const send = form.querySelector(".chat-send");
  const reset = document.getElementById("chatReset");
  const messages = document.getElementById("chatMessages");

  appendChatBubble(t().ai_greeting, "bot");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    appendChatBubble(question, "user");
    input.value = "";
    send.disabled = true;
    const thinking = appendChatBubble(t().ai_thinking, "bot");

    // Simulated thinking delay keeps the conversation feel natural.
    setTimeout(() => {
      thinking.remove();
      try {
        const answer = answerFarmingQuestion(question, {
          lang: state.lang,
          district: state.district,
          crop: state.marketCrop,
        });
        appendChatBubble(answer, "bot");
      } catch {
        appendChatBubble(t().ai_error, "bot", true);
      }
      send.disabled = false;
      input.focus();
    }, 700);
  });

  reset.addEventListener("click", () => {
    messages.innerHTML = "";
    appendChatBubble(t().ai_greeting, "bot");
    input.focus();
  });
}

/* ---------- Price table (demonstration data) ---------- */
function renderPrices() {
  const body = document.getElementById("priceTableBody");
  body.innerHTML = "";
  samplePrices.forEach((row) => {
    const tr = document.createElement("tr");

    const crop = document.createElement("td");
    crop.textContent = state.lang === "hi" ? row.cropHi : row.cropEn;

    const market = document.createElement("td");
    market.textContent = state.lang === "hi" ? row.marketHi : row.marketEn;

    const price = document.createElement("td");
    price.textContent = `₹${row.price.toLocaleString("en-IN")}`;

    const change = document.createElement("td");
    if (row.change > 0) {
      change.textContent = `▲ +${row.change}% ${t().change_up}`;
      change.className = "price-up";
    } else if (row.change < 0) {
      change.textContent = `▼ ${row.change}% ${t().change_down}`;
      change.className = "price-down";
    } else {
      change.textContent = `— ${t().change_same}`;
      change.className = "muted";
    }

    tr.append(crop, market, price, change);
    body.appendChild(tr);
  });
}

/* ---------- Trend chart (demonstration data) ---------- */
function renderTrend() {
  const chart = document.getElementById("trendChart");
  const months = document.getElementById("trendMonths");
  chart.innerHTML = "";
  months.innerHTML = "";

  const max = Math.max(...sampleTrend.map((d) => d.value));
  const min = Math.min(...sampleTrend.map((d) => d.value));

  sampleTrend.forEach((point, i) => {
    const bar = document.createElement("div");
    bar.className = "trend-bar";
    const scaled = 25 + ((point.value - min) / (max - min)) * 75;
    bar.style.height = `${scaled}%`;
    const label = document.createElement("span");
    label.className = "bar-value";
    label.textContent = `₹${point.value.toLocaleString("en-IN")}`;
    bar.appendChild(label);

    const month = document.createElement("span");
    month.textContent = state.lang === "hi" ? trendMonths[i].monthHi : trendMonths[i].monthEn;

    chart.appendChild(bar);
    months.appendChild(month);
  });
}

/* ---------- Hero background ---------- */
function setupHeroImage() {
  const hero = document.querySelector(".hero");
  hero.style.backgroundImage =
    "url('https://images.pexels.com/photos/11070641/pexels-photo-11070641.jpeg?auto=compress&cs=tinysrgb&w=1600')";
}

/* ---------- Init ---------- */
setupNav();
setupLanguage();
populateDistricts();
setupDistrict();
setupMarketPicker();
setupFuelPicker();
setupWeatherPicker();
setupAssistant();
renderPrices();
renderTrend();
setupHeroImage();
applyTranslations();
refreshMarketPicker();
refreshWeatherDistrictNames();
renderMarketPrice();
renderWeather();

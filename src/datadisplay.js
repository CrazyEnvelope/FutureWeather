import { weatherDataCleaner } from "./weather.js";
import { setData } from "./main.js";
import { getDataFromAPI } from "./weather.js";
import { getImage } from "./utils.js";

let data = {};
let rawData = {};

const SELECTED_CLASSES = [
  "border-[#CE53E0]",
  "rounded-lg",
  "border",
  "bg-[#341539]/60",
  "p-[10px]",
  "mt-[2px]",
];

function getGeneralCodeInThatDay(date) {
  let codes = [];
  for (let hour in data[date]["Hours"]) {
    codes.push(data[date]["Hours"][hour]["Code"]);
  }

  return codes;
}

function getRepetitiveCode(codes) {
  const counts = {};
  let maxCount = 0;
  let result = codes[0];

  for (const num of codes) {
    counts[num] = (counts[num] || 0) + 1;
    if (counts[num] > maxCount) {
      maxCount = counts[num];
      result = num;
    }
  }

  return result;
}

function addDayInForecast(date) {
  const winfo_forecast_day = document.createElement("div");
  const newp = document.createElement("p");

  const newimg = document.createElement("img");
  const winfo_forecast_day_temp = document.createElement("div");
  const newp_1 = document.createElement("p");
  const newp_2 = document.createElement("p");

  winfo_forecast_day.appendChild(newp);
  winfo_forecast_day.appendChild(newimg);
  winfo_forecast_day_temp.appendChild(newp_1);
  winfo_forecast_day_temp.appendChild(newp_2);
  winfo_forecast_day.appendChild(winfo_forecast_day_temp);

  winfo_forecast_day.className =
    "winfo-forecast-day flex flex-col justify-center items-center shrink-0";
  newp.className = "flex justify-center";
  winfo_forecast_day_temp.className =
    "winfo-forecast-day-temp flex flex-row justify-between mt-[5px]";
  newp_1.className = "mr-[10px]";

  newimg.className = "w-[48px] h-[48px] sm:w-[60px] sm:h-[60px]";

  let codes = getGeneralCodeInThatDay(date);
  let repetitiveCode = getRepetitiveCode(codes);

  newimg.src = getImage(repetitiveCode, 1);

  newp.textContent = getDay(date);
  newp_1.textContent = data[date]["Max_Temp"] + "°";
  newp_2.textContent = data[date]["Min_Temp"] + "°";
  winfo_forecast_day.addEventListener(
    "click",
    () => {
      document
        .querySelectorAll("#forecast .winfo-forecast-day")
        .forEach((el) => el.classList.remove(...SELECTED_CLASSES));

      winfo_forecast_day.classList.add(...SELECTED_CLASSES);
      setData(date, data, rawData);
    },
    false,
  );

  var currentDiv = document.getElementById("forecast");
  currentDiv.appendChild(winfo_forecast_day);
}

export async function showWeatherData(_data, _cleanedData) {
  data = _cleanedData;
  rawData = _data;

  document.querySelectorAll(".winfo-forecast-day").forEach((el) => el.remove());

  for (let date in data) {
    addDayInForecast(date);
  }

  const firstDay = document.querySelector("#forecast .winfo-forecast-day");
  if (firstDay) firstDay.click();
}

export function getDay(date) {
  // Parse as local midnight; "YYYY-MM-DD" alone is parsed as UTC and can
  // shift to the previous day in timezones west of GMT.
  let actualDate = new Date(date + "T00:00");
  let day = "";
  switch (actualDate.getDay()) {
    case 0:
      day = "Sun.";
      break;
    case 1:
      day = "Mon.";
      break;
    case 2:
      day = "Tues.";
      break;
    case 3:
      day = "Wed.";
      break;
    case 4:
      day = "Thur.";
      break;
    case 5:
      day = "Fri.";
      break;
    case 6:
      day = "Sat.";
      break;
    default:
      console.error("Invalid date!");
  }
  return day;
}

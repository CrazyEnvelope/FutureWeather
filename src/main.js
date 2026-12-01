import Highcharts from "highcharts";
import { getDay } from "./datadisplay";
import { getImage, getStatus } from "./utils";

let date = "";
let weatherData = {};
let rawAPIData = {};
const SELECTED_CLASSES = ["border-b-4", "border-[#CE53E0]"];

const mode = {
  TEMPERATURE: "Temperature",
  PRECIPITATION: "Precipitation",
  WIND: "Wind",
};

export function setData(dayDate, weatherDataImported, rawData) {
  date = dayDate;
  weatherData = weatherDataImported;
  rawAPIData = rawData;
  const temperatureButtonElement = document.querySelector("#tempButton");
  if (temperatureButtonElement) temperatureButtonElement.click();
}

function addEventsToButtons() {
  let temperatureButton = document.getElementById("tempButton");
  let precipitationButton = document.getElementById("precipButton");
  let windButton = document.getElementById("windButton");

  temperatureButton.addEventListener(
    "click",
    () => {
      removeClickDesignButtons("tempButton");
      removeClickDesignButtons("precipButton");
      removeClickDesignButtons("windButton");

      temperatureButton.classList.add(...SELECTED_CLASSES);
      showChart(date, weatherData, mode.TEMPERATURE);
    },
    false,
  );

  precipitationButton.addEventListener(
    "click",
    () => {
      removeClickDesignButtons("tempButton");
      removeClickDesignButtons("precipButton");
      removeClickDesignButtons("windButton");

      precipitationButton.classList.add(...SELECTED_CLASSES);
      showChart(date, weatherData, mode.PRECIPITATION);
    },
    false,
  );

  windButton.addEventListener(
    "click",
    () => {
      removeClickDesignButtons("tempButton");
      removeClickDesignButtons("precipButton");
      removeClickDesignButtons("windButton");

      windButton.classList.add(...SELECTED_CLASSES);
      showChart(date, weatherData, mode.WIND);
    },
    false,
  );
}

const CHART_UNITS = {
  [mode.TEMPERATURE]: "°",
  [mode.PRECIPITATION]: "%",
  [mode.WIND]: "",
};

let chart = null;

function updateCurrentDetails(hour) {
  const hourData = weatherData[date]["Hours"][hour];
  const units = rawAPIData["hourly_units"];

  document.getElementById("unit").textContent = units["temperature_2m"];
  document.getElementById("temperature").textContent = hourData["Temperature"];
  document.getElementById("precipitation").textContent =
    "Precipitation: " +
    hourData["Precipitation"] +
    units["precipitation_probability"];
  document.getElementById("humidity").textContent =
    "Humidity: " + hourData["Humidity"] + units["relative_humidity_2m"];
  document.getElementById("wind").textContent =
    "Wind: " + hourData["Wind"] + " " + units["wind_speed_10m"];
  document.getElementById("day").textContent = getDay(date);

  const isDay = hourData["IsDay"];
  document.getElementById("code").textContent = getStatus(
    hourData["Code"],
    isDay,
  );
  document.getElementById("currentImgWeather").src = getImage(
    hourData["Code"],
    isDay,
  );
}

function showChart(date, weatherData, chartMode) {
  const hoursData = weatherData[date]["Hours"];
  const hours = Object.keys(hoursData);
  const values = hours.map((hour) => hoursData[hour][chartMode]);
  const unit = CHART_UNITS[chartMode];

  if (chart) chart.destroy();

  chart = Highcharts.chart("container", {
    chart: {
      type: "areaspline",
      backgroundColor: "transparent",
      spacing: [20, 5, 5, 5],
      style: { fontFamily: "inherit" },
    },
    credits: { enabled: false },
    legend: { enabled: false },
    title: { text: "" },
    tooltip: {
      backgroundColor: "#341539",
      borderColor: "#CE53E0",
      style: { color: "#ffffff" },
      formatter: function () {
        const point = this.point || this;
        return point.category + ": <b>" + point.y + unit + "</b>";
      },
    },
    yAxis: {
      visible: false,
      // Keep some headroom above the highest point for its data label
      maxPadding: 0.2,
      min: chartMode === mode.TEMPERATURE ? null : 0,
    },
    xAxis: {
      lineWidth: 0,
      tickLength: 0,
      categories: hours,
      labels: {
        step: 3,
        style: { color: "rgba(255, 255, 255, 0.8)", fontSize: "11px" },
      },
    },
    plotOptions: {
      areaspline: {
        color: "#CE53E0",
        lineWidth: 2,
        fillColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, "rgba(206, 83, 224, 0.6)"],
            [1, "rgba(206, 83, 224, 0.05)"],
          ],
        },
        marker: { radius: 3, fillColor: "#ffffff" },
      },
      series: {
        dataLabels: {
          enabled: true,
          // Label every third hour so the 24 values don't overlap
          formatter: function () {
            const point = this.point || this;
            return point.index % 3 === 0 ? point.y + unit : null;
          },
          style: {
            color: "#ffffff",
            textOutline: "none",
            fontWeight: "normal",
            fontSize: "11px",
          },
        },
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              updateCurrentDetails(this.category);
            },
          },
        },
      },
    },
    series: [{ name: chartMode, data: values }],
    responsive: {
      rules: [
        {
          // On narrow screens (phones) show fewer hour labels
          condition: { maxWidth: 420 },
          chartOptions: {
            xAxis: { labels: { step: 6 } },
            plotOptions: {
              series: {
                dataLabels: {
                  formatter: function () {
                    const point = this.point || this;
                    return point.index % 6 === 0 ? point.y + unit : null;
                  },
                },
              },
            },
          },
        },
      ],
    },
  });

  if (hours.length > 0) updateCurrentDetails(hours[0]);
}

function removeClickDesignButtons(idButton) {
  document
    .querySelectorAll("#" + idButton)
    .forEach((el) => el.classList.remove(...SELECTED_CLASSES));
}

addEventsToButtons();

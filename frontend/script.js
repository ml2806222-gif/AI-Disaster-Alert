// =========================
// Dashboard Variables
// =========================

let totalAlerts = Number(localStorage.getItem("totalAlerts")) || 0;
let highRisk = Number(localStorage.getItem("highRisk")) || 0;
let mediumRisk = Number(localStorage.getItem("mediumRisk")) || 0;
let lowRisk = Number(localStorage.getItem("lowRisk")) || 0;
let emailsSent = Number(localStorage.getItem("emailsSent")) || 0;
let reportsGenerated = Number(localStorage.getItem("reportsGenerated")) || 0;

let currentTemp = 0;
let currentHumidity = 0;

console.log("AI Disaster Platform Loaded");

// =========================
// Dashboard Update
// =========================

function updateDashboard() {

    if(document.getElementById("totalAlerts")){
        document.getElementById("totalAlerts").innerHTML = totalAlerts;
    }

    if(document.getElementById("highRisk")){
        document.getElementById("highRisk").innerHTML = highRisk;
    }

    if(document.getElementById("mediumisk")){
        document.getElementById("mediumRisk").innerHTML = mediumRisk;
    }

    if(document.getElementById("lowRisk")){
        document.getElementById("lowRisk").innerHTML = lowRisk;
    }

    if(document.getElementById("emailsSent")){
        document.getElementById("emailsSent").innerHTML = emailsSent;
    }

    if(document.getElementById("reportsGenerated")){
        document.getElementById("reportsGenerated").innerHTML = reportsGenerated;
    }
}

updateDashboard();

// =========================
// Weather API
// =========================

async function getWeather() {

    try {

        const apiKey = "b8e6ab9179b8cb828b664084513cbb9b";

        const city = "Chennai";

        const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

        const response = await fetch(url);

        const data = await response.json();

        currentTemp = data.main.temp;
        currentHumidity = data.main.humidity;

        document.getElementById("temp").innerHTML =
        "🌡 Temperature: " + currentTemp + "°C";

        document.getElementById("humidity").innerHTML =
        "💧 Humidity: " + currentHumidity + "%";

    }
    catch(error){

        console.log(error);

        document.getElementById("temp").innerHTML =
        "Weather unavailable";

        document.getElementById("humidity").innerHTML =
        "Weather unavailable";
    }
}

getWeather();

// =========================
// AI Prediction
// =========================

function predictRisk() {

    let score = 0;

    if(currentTemp > 35) score += 50;
    if(currentHumidity > 70) score += 30;
    if(currentTemp > 40) score += 20;

    let result = "";

    if(score >= 70){

        result = "🔥 High Disaster Risk";

        highRisk++;
        emailsSent++;

        localStorage.setItem("highRisk", highRisk);
        localStorage.setItem("emailsSent", emailsSent);

    }
    else if(score >= 30){

        result = "⚠️ Medium Disaster Risk";
        mediumRisk++;
        emailsSent++;

        localStorage.setItem("mediumRisk", mediumRisk);
        localStorage.setItem("emailsSent", emailsSent);

    }
    else{

        result = "✅ Low Disaster Risk";
        lowRisk++;
        emailsSent++;

        localStorage.setItem("lowRisk", lowRiskRisk);
        localStorage.setItem("emailsSent", emailsSent);

    }

    totalAlerts++;

    localStorage.setItem("totalAlerts", totalAlerts);

    document.getElementById("predictionResult").innerHTML =
    result;

    updateDashboard();

    // Backend AI API Call

    fetch("http://127.0.0.1:5000/predict", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body: JSON.stringify({

            temp: currentTemp,
            humidity: currentHumidity,
            rainfall: 120,
            wind: 45,
            pressure: 1005

        })

    })
    .then(res => res.json())
    .then(data => {

        console.log("AI Prediction:", data);

    })
    .catch(err => {

        console.log(err);

    });
}

// =========================
// Leaflet Map
// =========================

var map = L.map('map').setView([13.0827, 80.2707], 7);

L.tileLayer(
'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
{
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Chennai

L.circle([13.0827,80.2707],{

    color:'red',
    fillColor:'red',
    fillOpacity:0.5,
    radius:15000

}).addTo(map)
.bindPopup("🚨 Chennai - High Flood Risk");

// Coimbatore

L.circle([11.0168,76.9558],{

    color:'green',
    fillColor:'green',
    fillOpacity:0.5,
    radius:12000

}).addTo(map)
.bindPopup("✅ Coimbatore - Safe");

// Madurai

L.circle([9.9252,78.1198],{

    color:'orange',
    fillColor:'orange',
    fillOpacity:0.5,
    radius:12000

}).addTo(map)
.bindPopup("⚠️ Madurai - Medium Risk");

// User Location

if(navigator.geolocation){

    navigator.geolocation.getCurrentPosition(function(position){

        let lat = position.coords.latitude;
        let lon = position.coords.longitude;

        L.marker([lat, lon])
        .addTo(map)
        .bindPopup("📍 Your Location");

    });

}

// =========================
// Risk Chart
// =========================

const riskCtx =
document.getElementById("riskChart");

if(riskCtx){

new Chart(riskCtx, {

    type: "bar",

    data: {

        labels: [
            "Flood",
            "Cyclone",
            "Heatwave"
        ],

        datasets: [{

            label: "Risk Level (%)",

            data: [
                85,
                45,
                70
            ]

        }]

    }

});

}

// =========================
// Weather Chart
// =========================

const weatherCtx =
document.getElementById("weatherChart");

if(weatherCtx){

new Chart(weatherCtx, {

    type: "line",

    data: {

        labels: [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
        ],

        datasets: [{

            label: "Temperature",

            data: [
                32,
                34,
                35,
                33,
                36
            ],

            tension: 0.4

        }]

    }

});

}

// =========================
// Download Report
// =========================

function downloadReport(){

    reportsGenerated++;

    localStorage.setItem(
        "reportsGenerated",
        reportsGenerated
    );

    updateDashboard();

    window.open(
        "http://127.0.0.1:5000/download-report",
        "_blank"
    );
}

// =========================
// History
// =========================

async function loadHistory(){

    try{

        const res =
        await fetch(
        "http://127.0.0.1:5000/history"
        );

        const data =
        await res.json();

        const table =
        document.getElementById(
        "historyTable"
        );

        if(!table) return;

        data.forEach(item => {

            table.innerHTML += `
            <tr>
                <td>${item.temp}</td>
                <td>${item.humidity}</td>
                <td>${item.risk}</td>
            </tr>
            `;

        });

    }
    catch(error){

        console.log(
        "History Error:",
        error
        );

    }
}

// loadHistory();
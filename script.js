const CHANNEL_ID = "3181229";
const API_KEY = "IYCQGFXORVHE40M1";

const URL = `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds/last.json?api_key=${API_KEY}`;

let lastTemp = null;

// 🔔 Ask notification permission
if ("Notification" in window) {
    Notification.requestPermission();
}

function sendNotification(title, message) {
    if (Notification.permission === "granted") {
        new Notification(title, {
            body: message,
            icon: "https://cdn-icons-png.flaticon.com/512/482/482631.png"
        });
    }
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function fetchData() {
    fetch(URL)
        .then(res => res.json())
        .then(data => {

            const temp = parseFloat(data.field1);

            // 🌡️ TEMPERATURE DISPLAY
            document.getElementById("temperature").innerText =
                temp ? `${temp} °C` : "-- °C";

            // 🔥 FIRE DETECTION LOGIC
            let fireDetected = false;

            if (lastTemp !== null && temp) {
                if (temp - lastTemp > 10 || temp > 70) {
                    fireDetected = true;
                }
            }

            lastTemp = temp;

            if (fireDetected) {
                document.getElementById("fire").innerText = "ALERT!";
                document.getElementById("fireStatus").innerText =
                    "🔥 Possible fire detected!";

                document.getElementById("tempStatus").innerText =
                    "⚠ Sudden temperature rise detected";

                // 🔔 SEND NOTIFICATION
                sendNotification(
                    "🔥 Fire Alert!",
                    "Sudden temperature rise detected near cattle!"
                );
            } else {
                document.getElementById("fire").innerText =
                    data.field5 || "SAFE";

                document.getElementById("fireStatus").innerText =
                    "No fire detected";

                document.getElementById("tempStatus").innerText =
                    "Measured from body sensor";
            }

            // 📍 LOCATION
            const lat = data.field2 || "0.0";
            const lon = data.field3 || "0.0";

            document.getElementById("coordinates").innerText =
                `${lat} , ${lon}`;

            // 🌍 GOOGLE MAP LINK
            const mapURL = `https://www.google.com/maps?q=${lat},${lon}`;
            document.getElementById("mapLink").href = mapURL;

            // 🛡️ GEOFENCE
            document.getElementById("geofence").innerText =
                data.field4 || "--";

            // 🕒 TIME
            if (data.created_at) {
                document.getElementById("lastUpdated").innerText =
                    formatDate(data.created_at);
            }

        })
        .catch(err => {
            console.error("Error fetching data:", err);
        });
}

// INITIAL LOAD
fetchData();

// AUTO REFRESH
setInterval(fetchData, 15000);
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.predictAttendance = functions.https.onRequest((req, res) => {
  // 🔓 CORS FIX (VERY IMPORTANT)
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).send("");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const { total, attended, futureAbsent } = req.body;

    // ✅ Validation
    if (
      total === undefined ||
      attended === undefined ||
      futureAbsent === undefined
    ) {
      return res.status(400).json({ error: "Missing values" });
    }

    if (total <= 0 || attended < 0 || futureAbsent < 0 || attended > total) {
      return res.status(400).json({ error: "Invalid input values" });
    }

    const finalTotal = total + futureAbsent;
    const percentage = ((attended / finalTotal) * 100).toFixed(2);

    let status, color, message;

    if (percentage >= 75) {
      status = "SAFE";
      color = "green";
      message = "You are eligible for exams";
    } else if (percentage >= 65) {
      status = "RISK";
      color = "orange";
      message = "Attend upcoming classes to avoid shortage";
    } else {
      status = "CRITICAL";
      color = "red";
      message = "Attendance shortage likely. Immediate action required";
    }

    return res.json({
      finalAttendance: percentage,
      status,
      color,
      message
    });

  } catch (error) {
    return res.status(500).json({ error: "Prediction failed" });
  }
});
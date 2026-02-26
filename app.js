const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Backend is running 🚀",
    timestamp: new Date(),
  });
});

// IMPORTANT: Do NOT pass client ID here
const client = new OAuth2Client();
app.post("/auth/google", async (req, res) => {
  console.log("📩 /auth/google endpoint HIT");

  const { idToken } = req.body;

  console.log("ID Token received:", idToken ? "YES" : "NO");

  if (!idToken) {
    console.log("❌ No ID token in request body");
    return res.status(400).json({ error: "No ID token provided" });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: [
        process.env.GOOGLE_WEB_CLIENT_ID,
        process.env.GOOGLE_ANDROID_CLIENT_ID,
      ],
    });

    const payload = ticket.getPayload();

    console.log("✅ Google token verified");
    console.log("User email:", payload.email);
    console.log("Audience (aud):", payload.aud);

    const user = {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };

    const appToken = jwt.sign(user, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log("🎉 JWT generated successfully");

    res.json({
      success: true,
      token: appToken,
      user,
    });

  } catch (error) {
    console.error("❌ GOOGLE VERIFY ERROR:");
    console.error(error.message);
    res.status(401).json({ error: error.message });
  }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
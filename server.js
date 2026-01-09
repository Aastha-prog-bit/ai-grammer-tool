const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai"); // or @google/genai if using new SDK

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY); // Make sure your API key is Gemini-enabled

app.post("/improve", async (req, res) => {
  try {
    const { text } = req.body;
    
    // gemini-2.5-flash is stable in 2026
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const result = await model.generateContent(`Improve grammar and English:\n${text}`);
    
    res.json({ result: result.response.text() });

  } catch (err) {
    console.error("AI ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("✅ Server running at http://localhost:5000");
});

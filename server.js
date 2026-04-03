require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

app.use("/proxy", async (req, res) => {
  try {
    const path = req.originalUrl.replace("/proxy", "");

    if (!path || path === "/" || path === "/rest/v1/") {
      return res.status(400).json({ error: "Invalid endpoint" });
    }

    const url = `${SUPABASE_URL}${path}`;

    const response = await axios({
      method: req.method,
      url,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: req.headers.authorization || `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
      },
      data: req.body,
      timeout: 10000,
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: "Proxy error",
      details: error.response?.data || error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Proxy running on port ${PORT}`);
});

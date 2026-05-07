import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import {
  createTableIfNeeded,
  getAllSignups,
  saveSignup,
  getSignupsByCategory,
} from "./db.js";

const app = express();
const PORT = 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function validateSignup(body) {
  const errors = {};

  if (!body.name || body.name.trim() === "") {
    errors.name = "Name Required";
  }

  if (!body.email || !/^\S+@\S+\.\S+$/.test(body.email)) {
    errors.email = "Invalid Email";
  }

  if (!body.phone || !/^\d{10}$/.test(body.phone)) {
    errors.phone = "10-digit Phone Required";
  }

  if (!body.category || body.category.trim() === "") {
    errors.category = "Category Required";
  }

  return errors;
}

app.get("/api/signups", async (req, res) => {
  console.log("GET /api/signups hit");

  try {
    const category = req.query.category;

    if (category && category !== "ALL") {
      const filtered = await getSignupsByCategory(category);
      return res.status(200).send(filtered);
    }

    const signups = await getAllSignups();
    res.status(200).send(signups);
  } catch (error) {
    res.status(500).send({
      message: "Could not get signups",
      error: error.message,
    });
  }
});

app.post("/api/signups", async (req, res) => {
  console.log("POST /api/signups hit");

  const errors = validateSignup(req.body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).send({
      message: "Invalid form data",
      errors,
    });
  }

  const newSignup = {
    id: uuidv4(),
    name: req.body.name.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    category: req.body.category,
    createdAt: new Date().toISOString(),
  };

  try {
    await delay(5000);
    const saved = await saveSignup(newSignup);

    res.status(201).send({
      message: "Signup saved",
      item: saved,
    });
  } catch (error) {
    res.status(500).send({
      message: "Could not save signup",
      error: error.message,
    });
  }
});

export { app, validateSignup };

async function startServer() {
  await createTableIfNeeded();

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

if (process.env.NODE_ENV !== "test") {
  startServer();
}
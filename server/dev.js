// Local development server (Vercel uses api/index.js instead)
import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./db.js";

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
  connectDB()
    .then(() => console.log("MongoDB connected. You can now register / log in."))
    .catch((e) => {
      console.error(`MongoDB NOT connected: ${e.message}`);
      if (/bad auth/i.test(e.message)) console.error("Fix: check the database username and password in .env, then restart.");
    });
});

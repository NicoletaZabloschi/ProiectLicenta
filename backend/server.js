// Load environment variables
import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
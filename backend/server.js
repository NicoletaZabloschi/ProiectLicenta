// Start the backend server
import app from "./src/app.js";

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
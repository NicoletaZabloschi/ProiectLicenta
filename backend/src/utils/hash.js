// Generate hash for a password
import bcrypt from "bcrypt";

const run = async () => {
  const hash = await bcrypt.hash("admin", 10);
  console.log("Generated hash:", hash);
};

run();
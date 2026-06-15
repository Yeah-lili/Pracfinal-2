import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = async () => {
  await initDB();

  if (process.env.VERCEL !== "1") {
    app.listen(config.port, () => {
      console.log(`DevPulse API listening on port ${config.port}`);
    });
  }
};

main();

export default app;

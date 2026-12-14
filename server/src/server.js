import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, () => {
  console.log(
    `EstateHub API running at http://localhost:${env.port}`
  );
  console.log(`Environment: ${env.nodeEnv}`);
});
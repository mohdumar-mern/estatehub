import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = [
  "PORT",
  "CLIENT_URL",
  "MONGODB_URI",
];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(
      `Missing required environment variable: ${key}`
    );
  }
}

export const env = {
  port: Number(process.env.PORT),
  nodeEnv: process.env.NODE_ENV || "development",
  clientUrl: process.env.CLIENT_URL,
  mongoUri: process.env.MONGODB_URI,
};
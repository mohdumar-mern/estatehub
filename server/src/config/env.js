import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = [
  "PORT",
  "CLIENT_URL",
  "MONGODB_URI",
  "JWT_ACCESS_SECRET",
  "JWT_ACCESS_EXPIRES_IN"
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
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
};
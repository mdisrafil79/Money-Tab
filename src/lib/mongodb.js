import "server-only";
import { MongoClient } from "mongodb";

const mongoUrl = process.env.Better_Auth_Mongo_DB_URL;
if (!mongoUrl) {
  throw new Error("Missing required environment variable: Mongo_DB_URL");
}

export const mongoClient =
  globalThis.moneyTabMongoClient || new MongoClient(mongoUrl);

if (process.env.NODE_ENV !== "production") {
  globalThis.moneyTabMongoClient = mongoClient;
}

export const mongoDb = mongoClient.db("money_tab");

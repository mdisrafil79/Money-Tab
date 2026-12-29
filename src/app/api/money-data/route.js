import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { mongoClient, mongoDb } from "@/lib/mongodb";
import {
  isValidMoneyData,
  moneyDataCollections,
  moneyDataFields,
} from "@/lib/money-data";

let indexesPromise;

function ensureIndexes() {
  if (!indexesPromise) {
    indexesPromise = Promise.all(
      Object.values(moneyDataCollections).map((collectionName) =>
        mongoDb
          .collection(collectionName)
          .createIndex({ userId: 1, id: 1 }, { unique: true })
      )
    ).catch((error) => {
      indexesPromise = null;
      throw error;
    });
  }
  return indexesPromise;
}

function isValidRecord(collectionKey, record) {
  const data = Object.fromEntries(
    Object.keys(moneyDataCollections).map((key) => [key, []])
  );
  data[collectionKey] = [record];
  return isValidMoneyData(data);
}

function sanitizeRecord(collectionKey, record) {
  const allowedFields = new Set(moneyDataFields[collectionKey]);
  return Object.fromEntries(
    Object.entries(record).filter(([key]) => allowedFields.has(key))
  );
}

async function getAuthenticatedUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user || null;
}

function isExpectedUser(request, user) {
  return request.headers.get("x-money-user-id") === user.id;
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureIndexes();
    const entries = await Promise.all(
      Object.entries(moneyDataCollections).map(async ([key, collectionName]) => {
        const rows = await mongoDb
          .collection(collectionName)
          .find({ userId: user.id }, { projection: { _id: 0, userId: 0 } })
          .toArray();
        return [key, rows];
      })
    );

    return NextResponse.json(
      { data: Object.fromEntries(entries) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Unable to load Money Tab data from MongoDB.", error);
    return NextResponse.json(
      { error: "Unable to load your data." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isExpectedUser(request, user)) {
      return NextResponse.json(
        { error: "The active account changed. Reload your data and try again." },
        { status: 409 }
      );
    }

    const data = await request.json();
    const normalizedData =
      data && typeof data === "object" && !Array.isArray(data)
        ? { ...data, deposits: data.deposits ?? [] }
        : data;
    if (!isValidMoneyData(normalizedData)) {
      return NextResponse.json(
        { error: "The submitted money data is invalid." },
        { status: 400 }
      );
    }
    const safeData = Object.fromEntries(
      Object.keys(moneyDataCollections).map((key) => [
        key,
        normalizedData[key].map((record) => sanitizeRecord(key, record)),
      ])
    );
    if (!isValidMoneyData(safeData)) {
      return NextResponse.json(
        { error: "The submitted money data is invalid." },
        { status: 400 }
      );
    }

    await ensureIndexes();
    const databaseSession = mongoClient.startSession();
    try {
      await databaseSession.withTransaction(async () => {
        for (const [key, collectionName] of Object.entries(moneyDataCollections)) {
          const collection = mongoDb.collection(collectionName);
          await collection.deleteMany(
            { userId: user.id },
            { session: databaseSession }
          );

          if (safeData[key].length > 0) {
            await collection.insertMany(
              safeData[key].map((row) => {
                const record = { ...row };
                delete record._id;
                delete record.userId;
                return { ...record, userId: user.id };
              }),
              { session: databaseSession }
            );
          }
        }
      });
    } finally {
      await databaseSession.endSession();
    }

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Unable to save Money Tab data to MongoDB.", error);
    return NextResponse.json(
      { error: "Unable to save your data." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isExpectedUser(request, user)) {
      return NextResponse.json(
        { error: "The active account changed. Reload your data and try again." },
        { status: 409 }
      );
    }

    const operation = await request.json();
    if (!operation || typeof operation !== "object" || Array.isArray(operation)) {
      return NextResponse.json(
        { error: "The requested data change is invalid." },
        { status: 400 }
      );
    }
    const collectionName = Object.prototype.hasOwnProperty.call(
      moneyDataCollections,
      operation.collection
    )
      ? moneyDataCollections[operation.collection]
      : null;
    if (!collectionName) {
      return NextResponse.json(
        { error: "The requested data collection is invalid." },
        { status: 400 }
      );
    }

    await ensureIndexes();
    const collection = mongoDb.collection(collectionName);

    if (operation.action === "insert") {
      const record = operation.record && sanitizeRecord(
        operation.collection,
        operation.record
      );
      if (!record || typeof record.id !== "string" ||
          !isValidRecord(operation.collection, record)) {
        return NextResponse.json(
          { error: "The submitted record is invalid." },
          { status: 400 }
        );
      }
      await collection.replaceOne(
        { userId: user.id, id: record.id },
        { ...record, userId: user.id },
        { upsert: true }
      );
      return NextResponse.json({ saved: true });
    }

    if (operation.action === "update") {
      if (
        typeof operation.id !== "string" ||
        !operation.changes ||
        typeof operation.changes !== "object" ||
        Array.isArray(operation.changes)
      ) {
        return NextResponse.json(
          { error: "The requested record update is invalid." },
          { status: 400 }
        );
      }
      const existing = await collection.findOne(
        { userId: user.id, id: operation.id },
        { projection: { _id: 0, userId: 0 } }
      );
      if (!existing) {
        return NextResponse.json({ error: "Record not found." }, { status: 404 });
      }

      const changes = Object.fromEntries(
        Object.entries(operation.changes).filter(([key]) =>
          moneyDataFields[operation.collection].includes(key)
        )
      );
      delete changes.id;
      if (
        Object.keys(changes).length === 0 ||
        !isValidRecord(operation.collection, { ...existing, ...changes })
      ) {
        return NextResponse.json(
          { error: "The submitted record update is invalid." },
          { status: 400 }
        );
      }
      await collection.updateOne(
        { userId: user.id, id: operation.id },
        { $set: changes }
      );
      return NextResponse.json({ saved: true });
    }

    if (operation.action === "delete") {
      if (typeof operation.id !== "string") {
        return NextResponse.json(
          { error: "The requested record ID is invalid." },
          { status: 400 }
        );
      }
      await collection.deleteOne({ userId: user.id, id: operation.id });
      return NextResponse.json({ saved: true });
    }

    return NextResponse.json(
      { error: "The requested data change is unsupported." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Unable to update Money Tab data in MongoDB.", error);
    return NextResponse.json(
      { error: "Unable to update your data." },
      { status: 500 }
    );
  }
}

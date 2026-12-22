import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";
import { GetDBSettings, IDBSettings } from "@/sharedCode/dbSettings";

const connectionParams: IDBSettings = GetDBSettings();

// Accepts YYYY-MM-DD (optionally wrapped in quotes / padded with spaces)
// and returns the clean YYYY-MM-DD string, or null if it is not a valid date.
const toIsoDate = (value: string | null): string | null => {
  if (!value) return null;
  const cleaned = value.trim().replace(/^'+|'+$/g, "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(cleaned) ? cleaned : null;
};

// GET /api/mot-reminder
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const fromDate = toIsoDate(searchParams.get("fromDate"));
    const toDate = toIsoDate(searchParams.get("toDate"));

    if (!fromDate || !toDate) {
      return NextResponse.json(
        { error: "fromDate and toDate must be in YYYY-MM-DD format" },
        { status: 400 }
      );
    }

    // Full date comparison (year included): e.g. 2026-12-23 to 2027-02-20.
    // DATE() drops any time part so the end date is inclusive.
    const query = `SELECT * FROM clientdetail WHERE DATE(ServiceDate) BETWEEN ? AND ? ORDER BY ServiceDate;`;
    const values: string[] = [fromDate, toDate];

    const connection = await mysql.createConnection(connectionParams);
    const [results] = await connection.execute(query, values);
    connection.end();

    return Response.json(results);
  } catch (err) {
    console.log("ERROR: API - ", (err as Error).message);

    const response = {
      error: (err as Error).message,
      returnedStatus: 200,
    };
    return NextResponse.json(response, { status: 200 });
  }
}

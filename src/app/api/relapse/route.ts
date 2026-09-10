import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { timestamp, streakLost, reason } = body;

    if (!process.env.GOOGLE_CLIENT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY || !process.env.GOOGLE_SHEET_ID) {
      console.error("CRITICAL: Missing Google Environment Variables");
      return NextResponse.json({ error: "Server configuration missing" }, { status: 500 });
    }

    let privateKey = process.env.GOOGLE_PRIVATE_KEY;
    privateKey = privateKey.replace(/^"|"$/g, '');
    privateKey = privateKey.split('\\n').join('\n');
    privateKey = privateKey.trim();

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: privateKey,
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      // Make sure you create a tab named "Relapses" in your Google Sheet!
      range: "Relapses!A1", 
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [[
          timestamp || new Date().toISOString(),
          streakLost || "0d 0h 0m 0s",
          reason || "No reason provided"
        ]],
      },
    });

    return NextResponse.json({ success: true, updatedRows: response.data.updates?.updatedRows });
  } catch (error: any) {
    console.error("Sheets API Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
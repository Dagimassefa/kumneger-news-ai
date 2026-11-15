import { NextRequest, NextResponse } from "next/server";
import { getEditorialToken } from "@/lib/editorial-session";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function POST(request: NextRequest) {
  const token = await getEditorialToken();

  if (!token) {
    return NextResponse.json(
      { message: "Your editorial session expired. Please sign in again." },
      { status: 401 }
    );
  }

  const incomingFormData = await request.formData();
  const file = incomingFormData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "No file was provided." }, { status: 400 });
  }

  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ message: "Images must be 4 MB or smaller." }, { status: 413 });
  }

  const forwardedFormData = new FormData();
  forwardedFormData.set("file", file, file.name);

  const apiBaseUrl = getApiBaseUrl();

  try {
    const response = await fetch(`${apiBaseUrl}/api/cms/uploads`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: forwardedFormData
    });

    const result = (await response.json().catch(() => null)) as
      | { path?: string; message?: string | string[] }
      | null;

    if (!response.ok || !result?.path) {
      const message = Array.isArray(result?.message) ? result.message[0] : result?.message;
      return NextResponse.json(
        { message: message ?? "Upload failed. Try again." },
        { status: response.status || 500 }
      );
    }

    return NextResponse.json({ url: `${apiBaseUrl}${result.path}` });
  } catch {
    return NextResponse.json(
      { message: "The upload service is unreachable. Make sure the API is running." },
      { status: 502 }
    );
  }
}

type RouteContext = {
  params: Promise<{ endpoint: string[] }>;
};

const backendUrl = process.env.BACKEND_API_URL ?? "http://localhost:8000";

async function forwardToBackend(request: Request, path: string) {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");

  if (contentType) {
    headers.set("content-type", contentType);
  }

  const response = await fetch(new URL(path, `${backendUrl.replace(/\/+$/, "")}/`), {
    method: request.method,
    headers,
    body: request.method === "GET" ? undefined : await request.text(),
    cache: "no-store",
  });

  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type": response.headers.get("content-type") ?? "application/json",
      "cache-control": "no-store",
    },
  });
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { endpoint } = await params;

  if (endpoint.join("/") !== "questions") {
    return Response.json({ detail: "Not found" }, { status: 404 });
  }

  return forwardToBackend(_request, "questions");
}

export async function POST(request: Request, { params }: RouteContext) {
  const { endpoint } = await params;

  if (endpoint.join("/") !== "submit-answer") {
    return Response.json({ detail: "Not found" }, { status: 404 });
  }

  return forwardToBackend(request, "submit-answer");
}

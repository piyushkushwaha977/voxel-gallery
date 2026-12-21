import { auth } from "@clerk/nextjs/server";
import { getCloudinary } from "@/lib/cloudinary";
import { requireEnv } from "@/lib/env";

type ParamsToSign = Record<string, string | number | boolean | undefined>;

/**
 * POST /api/sign-cloudinary-params — the `signatureEndpoint` of a
 * <CldUploadWidget>: it signs the widget's upload parameters with the API secret,
 * which never leaves the server. Signed-in users only (401 otherwise), so an
 * anonymous visitor cannot upload into the account. Runs on Node.js (the default):
 * the Cloudinary SDK does not run on Edge.
 */
export async function POST(request: Request) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) {
    return Response.json({ error: "Sign in to upload" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { paramsToSign?: ParamsToSign } | null;
  if (!body?.paramsToSign || typeof body.paramsToSign !== "object") {
    return Response.json({ error: "Missing paramsToSign" }, { status: 400 });
  }

  const signature = getCloudinary().utils.api_sign_request(
    body.paramsToSign,
    requireEnv("CLOUDINARY_API_SECRET"),
  );

  // The upload widget reads exactly this field name.
  return Response.json({ signature });
}

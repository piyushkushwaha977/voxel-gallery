import { getCloudinary } from "@/lib/cloudinary";
import { requireEnv } from "@/lib/env";
import { getViewer } from "@/lib/auth";
import { SignUploadSchema, UPLOAD_FOLDERS } from "@/lib/validation";

/**
 * POST /api/sign-cloudinary-params — the `signatureEndpoint` of a
 * <CldUploadWidget>: it signs the widget's upload parameters with the API secret,
 * which never leaves the server. Only the admin panel uploads, so only an admin gets
 * a signature: 401 signed out, 403 for anyone else. The role comes from the session
 * token (lib/auth.ts), not the database. It signs uploads into the admin's four
 * folders only (UPLOAD_FOLDERS), so a signature cannot put a file anywhere else.
 * Runs on Node.js (the default): the Cloudinary SDK does not run on Edge.
 */
export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) {
    return Response.json({ error: "Sign in to upload" }, { status: 401 });
  }
  if (viewer.role !== "admin") {
    return Response.json({ error: "Only an admin can upload" }, { status: 403 });
  }

  const parsed = SignUploadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Missing paramsToSign" }, { status: 400 });
  }
  const folders: readonly string[] = Object.values(UPLOAD_FOLDERS);
  if (!folders.includes(String(parsed.data.paramsToSign.folder ?? ""))) {
    return Response.json({ error: `Uploads go to ${folders.join(" or ")}` }, { status: 400 });
  }

  const signature = getCloudinary().utils.api_sign_request(
    parsed.data.paramsToSign,
    requireEnv("CLOUDINARY_API_SECRET"),
  );

  // The upload widget reads exactly this field name.
  return Response.json({ signature });
}

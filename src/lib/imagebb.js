/**
 * ImageBB avatar upload (public browser key — REFERRER-restricted, not a
 * secret; real secrets stay on the server). Used by register + profile.
 * Returns the hosted image URL.
 */
export function hasImageBBKey() {
  return Boolean(process.env.NEXT_PUBLIC_IMGBB_KEY);
}

export async function uploadToImageBB(file) {
  const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!key) throw new Error("Image upload is not configured yet.");

  const formData = new FormData();
  formData.append("image", file);

  let response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Cannot reach the upload service. Please try again.");
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.data?.url) {
    throw new Error(json?.error?.message || "Avatar upload failed. Please try again.");
  }
  return json.data.url;
}

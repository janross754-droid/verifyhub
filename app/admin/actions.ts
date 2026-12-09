"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth, dbPool } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Authentication required.");
  const result = await dbPool.query(
    'SELECT role FROM public."user" WHERE id = $1 LIMIT 1',
    [session.user.id]
  );
  if (result.rows[0]?.role !== "admin") throw new Error("Administrator access required.");
}

export async function setCountryStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const enabled = formData.get("enabled") === "true";
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid country.");
  await dbPool.query("UPDATE public.countries SET enabled = $1 WHERE id = $2", [enabled, id]);
  revalidatePath("/admin");
}

export async function setServiceStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const enabled = formData.get("enabled") === "true";
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid service.");
  await dbPool.query("UPDATE public.verification_services SET enabled = $1 WHERE id = $2", [enabled, id]);
  revalidatePath("/admin");
}

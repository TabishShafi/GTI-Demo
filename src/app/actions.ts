"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AFTER_CHECK_IN, AFTER_ENTRY, BUCKET, completeOrder, db } from "@/lib/db";

/** Stands in for the lab's SFTP drop. The browser PUTs the PDF straight to Storage with this
 *  one-time URL, because Vercel rejects request bodies over 4.5MB. */
export async function startUpload(fileName: string) {
  const { data: row, error } = await db()
    .from("requisitions")
    .insert({ file_name: fileName, added_by: "SFTP | Automation" })
    .select("id, order_no")
    .single();
  if (error) throw new Error(error.message);
  const signed = await db().storage.from(BUCKET).createSignedUploadUrl(`${row.order_no}.pdf`, { upsert: true });
  if (signed.error) throw new Error(signed.error.message);
  return { orderNo: row.order_no as string, signedUrl: signed.data.signedUrl };
}

/** Rows only reach Capture's list once pdf_path is set, so a failed upload is never imported. */
export async function finishUpload(orderNo: string, uploaded: boolean) {
  await db()
    .from("requisitions")
    .update(uploaded ? { pdf_path: `${orderNo}.pdf` } : { status: "Deleted" })
    .eq("order_no", orderNo);
  revalidatePath("/pre-accessioning");
}

export async function deleteOrder(orderNo: string) {
  await db().from("requisitions").update({ status: "Deleted" }).eq("order_no", orderNo);
  revalidatePath("/pre-accessioning");
  revalidatePath("/requisitions");
}

export async function restoreOrder(orderNo: string) {
  await db().from("requisitions").update({ status: "Missing info" }).eq("order_no", orderNo).eq("status", "Deleted").is("accessioned_at", null);
  revalidatePath("/pre-accessioning");
}

export async function saveEntry(orderNo: string, _prev: string | null, form: FormData) {
  const result = await completeOrder(orderNo, Object.fromEntries(form), "Admin | Data Entry");
  if (!result.ok) return result.error;
  revalidatePath("/pre-accessioning");
  revalidatePath("/requisitions");
  redirect("/requisitions");
}

export async function checkIn(orderNo: string) {
  await db().from("requisitions").update({ status: AFTER_CHECK_IN, checked_in_at: new Date().toISOString() }).eq("order_no", orderNo).eq("status", AFTER_ENTRY);
  revalidatePath("/requisitions");
}

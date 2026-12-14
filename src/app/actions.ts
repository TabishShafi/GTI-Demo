"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { accessionFor, AFTER_CHECK_IN, AFTER_ENTRY, BUCKET, completeOrder, db } from "@/lib/db";

/** Stands in for the lab's SFTP drop: each PDF becomes one pre-accessioned order. */
export async function uploadToSftp(form: FormData) {
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  for (const file of files) {
    if (file.type !== "application/pdf") continue;
    const { data: row, error } = await db()
      .from("requisitions")
      .insert({ file_name: file.name, added_by: "SFTP | Automation" })
      .select("id, order_no")
      .single();
    if (error) throw new Error(error.message);
    const path = `${row.order_no}.pdf`;
    const up = await db().storage.from(BUCKET).upload(path, file, { contentType: "application/pdf", upsert: true });
    if (up.error) throw new Error(up.error.message);
    await db().from("requisitions").update({ pdf_path: path, accession: accessionFor(row.id) }).eq("id", row.id);
  }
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

"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

// Which orders this browser just uploaded, so their rows stand out once — only
// after an upload, never on a later visit (state, not the URL or storage).
const Ctx = createContext<{ orders: string[]; set: (orders: string[]) => void }>({ orders: [], set: () => {} });

export function JustUploadedProvider({ children }: { children: React.ReactNode }) {
  const [orders, set] = useState<string[]>([]);
  return <Ctx.Provider value={{ orders, set }}>{children}</Ctx.Provider>;
}

export const useJustUploaded = () => useContext(Ctx);

export function UploadRow({ orderNo, children }: { orderNo: string; children: React.ReactNode }) {
  const { orders } = useJustUploaded();
  const isNew = orders.includes(orderNo);
  const ref = useRef<HTMLTableRowElement>(null);
  useEffect(() => {
    if (isNew && orders[0] === orderNo) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [isNew, orders, orderNo]);
  return <tr ref={ref} className={isNew ? "just-uploaded" : undefined} title={isNew ? "Just uploaded" : undefined}>{children}</tr>;
}

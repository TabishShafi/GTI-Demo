"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

// Table state shared by the toolbar and the rows: which orders this browser just
// uploaded (highlighted once, never on a later visit) and which rows are ticked.
type TableState = {
  orders: string[];
  set: (orders: string[]) => void;
  selected: string[];
  setSelected: (orders: string[]) => void;
};
const Ctx = createContext<TableState>({ orders: [], set: () => {}, selected: [], setSelected: () => {} });

export function JustUploadedProvider({ children }: { children: React.ReactNode }) {
  const [orders, set] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  return <Ctx.Provider value={{ orders, set, selected, setSelected }}>{children}</Ctx.Provider>;
}

export const useJustUploaded = () => useContext(Ctx);
export const useSelection = () => {
  const { selected, setSelected } = useContext(Ctx);
  return { selected, setSelected };
};

export function UploadRow({ orderNo, children }: { orderNo: string; children: React.ReactNode }) {
  const { orders, selected } = useJustUploaded();
  const isNew = orders.includes(orderNo);
  const ref = useRef<HTMLTableRowElement>(null);
  useEffect(() => {
    if (isNew && orders[0] === orderNo) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [isNew, orders, orderNo]);
  const cls = [isNew && "just-uploaded", selected.includes(orderNo) && "selected"].filter(Boolean).join(" ");
  return <tr ref={ref} className={cls || undefined} title={isNew ? "Just uploaded" : undefined}>{children}</tr>;
}

export function RowCheck({ orderNo }: { orderNo: string }) {
  const { selected, setSelected } = useSelection();
  const on = selected.includes(orderNo);
  return (
    <input
      type="checkbox"
      aria-label={`Select ${orderNo}`}
      checked={on}
      onChange={() => setSelected(on ? selected.filter((o) => o !== orderNo) : [...selected, orderNo])}
    />
  );
}

export function SelectAll({ orderNos }: { orderNos: string[] }) {
  const { selected, setSelected } = useSelection();
  const ref = useRef<HTMLInputElement>(null);
  const count = orderNos.filter((o) => selected.includes(o)).length;
  const all = orderNos.length > 0 && count === orderNos.length;
  useEffect(() => { if (ref.current) ref.current.indeterminate = count > 0 && !all; }, [count, all]);
  return <input ref={ref} type="checkbox" aria-label="Select all" checked={all} disabled={orderNos.length === 0} onChange={() => setSelected(all ? [] : orderNos)} />;
}

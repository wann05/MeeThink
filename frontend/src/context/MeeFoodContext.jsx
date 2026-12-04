import { useCallback, useMemo, useState } from "react";
import { MeeFoodContext } from "./meeFoodContext.js";
import {
  calculateOrderTotal,
  createOrderId,
  INITIAL_MENUS,
  INITIAL_ORDERS,
} from "../data/meeFood.js";

export function MeeFoodProvider({ children }) {
  const [menus, setMenus] = useState(INITIAL_MENUS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const addMenu = useCallback((data) => {
    setMenus((current) => [
      { id: `menu-${Date.now()}`, ...data },
      ...current,
    ]);
  }, []);

  const updateMenu = useCallback((id, data) => {
    setMenus((current) =>
      current.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  }, []);

  const deleteMenu = useCallback((id) => {
    setMenus((current) => current.filter((item) => item.id !== id));
  }, []);

  const addOrder = useCallback((data) => {
    const createdAt = new Date();
    const items = data.items;
    const id = createOrderId(createdAt);
    const order = {
      id,
      qrValue: `MEEFOOD-${id}`,
      createdAt,
      namaPemesan: data.namaPemesan,
      meja: data.meja,
      items,
      total: calculateOrderTotal(items),
      status: "Menunggu Pembayaran",
      metodePembayaran: data.metodePembayaran,
    };
    setOrders((current) => [order, ...current]);
    return order;
  }, []);

  const confirmPayment = useCallback((orderId) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, status: "Selesai" } : order,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      menus,
      orders,
      addMenu,
      updateMenu,
      deleteMenu,
      addOrder,
      confirmPayment,
    }),
    [
      menus,
      orders,
      addMenu,
      updateMenu,
      deleteMenu,
      addOrder,
      confirmPayment,
    ],
  );

  return (
    <MeeFoodContext.Provider value={value}>
      {children}
    </MeeFoodContext.Provider>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { MeeFoodContext } from "./meeFoodContext.js";
import { useAuth } from "./authContext.js";
import {
  calculateOrderTotal,
  createOrderId,
  INITIAL_ORDERS,
} from "../data/meeFood.js";

const KATEGORI_MENU_LABEL = {
  makanan: "Makanan",
  minuman: "Minuman",
};

const STATUS_MENU_LABEL = {
  tersedia: "Tersedia",
  habis: "Habis",
};

function labelMenu(map, value) {
  const key = String(value ?? "").trim().toLowerCase();
  if (map[key]) return map[key];
  return key ? `${key.charAt(0).toUpperCase()}${key.slice(1)}` : "";
}

function mapMenu(menu) {
  return {
    id: String(menu?.id ?? ""),
    nama: String(menu?.name ?? "").trim(),
    kategori: labelMenu(KATEGORI_MENU_LABEL, menu?.category),
    harga: Number(menu?.price) || 0,
    status: labelMenu(STATUS_MENU_LABEL, menu?.status),
    foto: String(menu?.photo_url ?? ""),
  };
}

function mapDaftarMenu(response) {
  const daftar = Array.isArray(response) ? response : response?.data;
  return Array.isArray(daftar) ? daftar.map(mapMenu) : [];
}

async function ambilDaftarMenu(authFetch) {
  const response = await authFetch("/admin/menu");
  return mapDaftarMenu(response);
}

function buatFormData(data) {
  const formData = new FormData();
  formData.append("name", data.nama);
  formData.append("category", data.kategori);
  formData.append("price", String(data.harga));
  formData.append("status", data.status);

  if (data.fotoFile) {
    formData.append("foto", data.fotoFile);
  } else if (data.foto && !data.foto.startsWith("data:")) {
    formData.append("existing_photo", data.foto);
  }

  return formData;
}

export function MeeFoodProvider({ children }) {
  const { authFetch } = useAuth();
  const [menus, setMenus] = useState([]);
  const [menusLoading, setMenusLoading] = useState(true);
  const [menusError, setMenusError] = useState("");
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const refreshMenus = useCallback(async () => {
    setMenusLoading(true);
    setMenusError("");

    try {
      setMenus(await ambilDaftarMenu(authFetch));
    } catch (err) {
      setMenusError(err?.message || "Gagal memuat daftar menu.");
    } finally {
      setMenusLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    let aktif = true;

    ambilDaftarMenu(authFetch)
      .then((daftar) => {
        if (!aktif) return;
        setMenus(daftar);
        setMenusError("");
      })
      .catch((err) => {
        if (!aktif) return;
        setMenusError(err?.message || "Gagal memuat daftar menu.");
      })
      .finally(() => {
        if (aktif) setMenusLoading(false);
      });

    return () => {
      aktif = false;
    };
  }, [authFetch]);

  const addMenu = useCallback(
    async (data) => {
      const response = await authFetch("/admin/menu", {
        method: "POST",
        body: buatFormData(data),
      });
      const menu = mapMenu(response?.data);
      setMenus((current) => [menu, ...current]);
      return menu;
    },
    [authFetch],
  );

  const updateMenu = useCallback(
    async (id, data) => {
      const formData = buatFormData(data);
      if (data.fotoFile) {
        formData.set("existing_photo", "");
      } else {
        formData.set("existing_photo", data.foto || "");
      }

      const response = await authFetch(`/admin/menu/${id}`, {
        method: "PUT",
        body: formData,
      });
      const menu = mapMenu(response?.data);
      setMenus((current) =>
        current.map((item) => (item.id === String(id) ? menu : item)),
      );
      return menu;
    },
    [authFetch],
  );

  const deleteMenu = useCallback(
    async (id) => {
      await authFetch(`/admin/menu/${id}`, { method: "DELETE" });
      setMenus((current) =>
        current.filter((item) => item.id !== String(id)),
      );
    },
    [authFetch],
  );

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
      menusLoading,
      menusError,
      refreshMenus,
      orders,
      addMenu,
      updateMenu,
      deleteMenu,
      addOrder,
      confirmPayment,
    }),
    [
      menus,
      menusLoading,
      menusError,
      refreshMenus,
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

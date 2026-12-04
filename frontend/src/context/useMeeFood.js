import { useContext } from "react";
import { MeeFoodContext } from "./meeFoodContext.js";

export function useMeeFood() {
  const context = useContext(MeeFoodContext);
  if (!context) {
    throw new Error("useMeeFood harus digunakan di dalam MeeFoodProvider");
  }
  return context;
}

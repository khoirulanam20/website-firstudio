"use client";

import { createContext, useContext } from "react";

/** Bagian Pengaturan yang dibutuhkan komponen di browser. */
type SiteInfo = { whatsapp: string; mapQuery: string };

const SiteContext = createContext<SiteInfo>({ whatsapp: "", mapQuery: "" });
export const SiteProvider = SiteContext.Provider;
export const useSite = () => useContext(SiteContext);

"use client";

import { useEffect } from "react";

export default function RegionSetter({ region }) {
  useEffect(() => {
    localStorage.setItem("tutorjammu_region", region);
  }, [region]);

  return null;
}

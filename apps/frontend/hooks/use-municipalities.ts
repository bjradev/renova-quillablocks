"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchMunicipalities } from "@/lib/municipalities";

/** Ciudades y municipios del DANE. No cambian durante la visita. */
export function useMunicipalities() {
  return useQuery({
    queryKey: ["municipalities"],
    queryFn: fetchMunicipalities,
    staleTime: Infinity,
  });
}

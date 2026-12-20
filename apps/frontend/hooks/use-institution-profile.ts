"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchInstitutionProfile,
  fetchRenovaDonations,
} from "@/lib/institution-profile";

export function useInstitutionProfile(slug: string) {
  return useQuery({
    queryKey: ["institution", slug],
    queryFn: () => fetchInstitutionProfile(slug),
    retry: false,
  });
}

/** A qué causas ha donado la propia Renova. */
export function useRenovaDonations() {
  return useQuery({
    queryKey: ["renova-donations"],
    queryFn: fetchRenovaDonations,
  });
}

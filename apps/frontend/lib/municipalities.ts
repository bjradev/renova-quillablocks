import { getPublic } from "@/lib/api";

export interface Municipality {
  code: string;
  departmentCode: string;
  name: string;
}

export function fetchMunicipalities() {
  return getPublic<Municipality[]>("/municipalities");
}

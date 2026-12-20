"use client";

import type { ReactNode } from "react";
import { Skeleton } from "boneyard-js/react";

export function PageBones({
  name,
  loading,
  fixture,
  fallback,
  children,
}: {
  name: string;
  loading: boolean;
  fixture: ReactNode;
  fallback: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Skeleton
      name={name}
      loading={loading}
      animate="shimmer"
      transition={240}
      select="viewport"
      fixture={fixture}
      fallback={fallback}
    >
      {children}
    </Skeleton>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent, type TrackingParams } from "@/lib/tracking";

type Props = {
  href: string;
  prefetch?: boolean;
  eventName: string;
  eventParams: TrackingParams;
  className?: string;
  children: ReactNode;
};

// Lien interne avec événement `click_teacher_*` (nom libre accepté par
// `trackEvent`, qui n’est pas contraint par l’union de `TrackedLink`).
export function TeacherTrackedLink({ href, prefetch, eventName, eventParams, className, children }: Props) {
  return (
    <Link href={href} prefetch={prefetch} className={className} onClick={() => trackEvent(eventName, eventParams)}>
      {children}
    </Link>
  );
}

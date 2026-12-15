import type { Metadata } from "next";
import { sharedNoindexRobots } from "@/lib/site";
import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { getMockBacSubjectWithExercises } from "@/lib/terminaleContent.server";
import { BacMockExamClient } from "./BacMockExamClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sujet type bac — note indicative",
  robots: sharedNoindexRobots,
};

export default async function BacMockExamPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[] }>;
}) {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/bac/sujet" });
  const { subject: subjectParam } = await searchParams;
  const { subject, exercises } =
    access.examGoal === "terminale"
      ? getMockBacSubjectWithExercises(typeof subjectParam === "string" ? subjectParam : null)
      : { subject: null, exercises: [] };
  if (!subject) {
    // Anciens codes Brevet / Première : pas de sujet type bac Terminale.
    return <p className="text-center mt-20 text-slate-500">Les sujets type bac sont réservés aux Terminales.</p>;
  }
  return (
    <BacMockExamClient
      subject={{
        id: subject.id,
        title: subject.title,
        description: subject.description,
        estimatedMinutes: subject.estimatedMinutes,
      }}
      exercises={exercises}
      initialProfile={toVerifiedStudentProfile(access)}
    />
  );
}

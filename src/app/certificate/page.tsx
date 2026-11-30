import type { Metadata } from "next";
import Link from "next/link";
import { problems } from "@/data/problems";
import CertificateQuiz from "./CertificateQuiz";
import CertificateStudio from "./CertificateStudio";

const problemTitles = problems.map(({ id, title }) => ({ id, title }));

export const metadata: Metadata = {
  title: "Completion Certificate",
  description: "Take a SQL fundamentals quiz to unlock a personal SQL 50 milestone certificate and animated achievement clip.",
};

export default function CertificatePage() {
  return (
    <>
      <p className="crumbs"><Link href="/">Home</Link> / Certificate</p>
      <h1>SQL 50 completion certificate</h1>
      <p className="lead">Take a short SQL fundamentals quiz to unlock the studio and make a certificate for your personal study milestone.</p>
      <p className="muted">This is a personal, unverified milestone, not a LeetCode credential. Neither the quiz nor the certificate verifies LeetCode submissions or study plan completion.</p>
      <CertificateQuiz>
        <CertificateStudio problems={problemTitles} />
      </CertificateQuiz>
    </>
  );
}

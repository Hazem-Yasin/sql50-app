import type { Metadata } from "next";
import Link from "next/link";
import { problems } from "@/data/problems";
import CertificateStudio from "./CertificateStudio";

const problemTitles = problems.map(({ id, title }) => ({ id, title }));

export const metadata: Metadata = {
  title: "Completion Certificate",
  description: "Create a personal SQL 50 completion certificate and an animated achievement clip.",
};

export default function CertificatePage() {
  return (
    <>
      <p className="crumbs"><Link href="/">Home</Link> / Certificate</p>
      <h1>SQL 50 completion certificate</h1>
      <p className="lead">Finished the study plan? Make a certificate with your name and share your milestone.</p>
      <CertificateStudio problems={problemTitles} />
    </>
  );
}

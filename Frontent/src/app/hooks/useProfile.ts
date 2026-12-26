import { useQuery } from "@tanstack/react-query";
import { fetchProfile } from "../../services/profileApi";

/**
 * Shared profile query used by Navbar, Footer, Hero, About, Contact.
 *
 * Runs immediately on mount across all pages. Resolves in ~900ms,
 * allowing Hero, Navbar, and Footer to render above-the-fold content
 * without waiting for any other slower section.
 *
 * Stale time is 5 minutes, so repeated visits serve from cache instantly.
 */
export const DEFAULT_PROFILE = {
  name: "Md. Mahfujur Rahman",
  tagline: "Machine Learning Engineer",
  headline: "I build computer vision models into web applications you can open and test.",
  impactStatement: "Two live projects. 10 peer-reviewed conference papers, two as first author.",
  bio: "I am interested in what happens after a model is trained: how it is served, how it is tested, and how it behaves when an input is wrong. My main project, OncoVision AI, has a FastAPI backend with more than 750 automated tests. I worked as an ML Research Engineer at King's Lab, Varendra University, from December 2024 to May 2026.",
  profileImage: "https://res.cloudinary.com/dmpjh1aqa/image/upload/v1763322584/team-members/jpxxzw55sdnkfbyjmong.jpg",
  resumeUrl: "https://res.cloudinary.com/dmpjh1aqa/image/upload/v1778866131/Md__Mahfujur_Rahman_Resume_ML_Engineer_bc0r1i.pdf",
  email: "mahfujr403@gmail.com",
  phone: "+8801771431724",
  location: "Cumilla, Bangladesh",
  socialLinks: [
    { url: "https://linkedin.com/in/mahfujr403", icon: "linkedin", platform: "LinkedIn" },
    { url: "https://github.com/mahfujr403", icon: "github", platform: "GitHub" },
    { url: "https://scholar.google.com/citations?user=ssuw-WEAAAAJ&hl=en", icon: "googleScholar", platform: "Google Scholar" }
  ],
  contactCTA: "Hiring for an ML, computer vision or applied AI role? Email me the job description. I will reply with the project that fits it best."
};

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    placeholderData: DEFAULT_PROFILE,
  });
}


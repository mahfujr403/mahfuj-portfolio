import { useQuery } from "@tanstack/react-query";
import { fetchProfile } from "../../services/profileApi";

/** Shared by Navbar, Footer, Hero, About and Contact. Starts with the saved profile. */
export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: fetchProfile });
}

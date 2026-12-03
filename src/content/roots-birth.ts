import "server-only";
import { roots } from "@/content/roots";
import { site } from "@/lib/site";

// Keep the optional full date in the owner's server environment.
export const birthLabel =
  (site.features.fullBirthDate && process.env.PORTFOLIO_BIRTH_DATE) || roots.born.year;

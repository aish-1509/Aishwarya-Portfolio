import { Reveal } from "@/components/motion/Reveal";

export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = "left",
  size = "display",
  as = "h2",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  size?: "display" | "title";
  as?: "h1" | "h2";
}) {
  const Tag = as;
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && (
        <Reveal as="p" className="eyebrow mb-4">
          {eyebrow}
        </Reveal>
      )}
      <Reveal as={Tag} className={`${size === "display" ? "t-display" : "t-title"} balance`} delay={60}>
        {title}
      </Reveal>
      {lead && (
        <Reveal as="p" className={`t-lead pretty mt-5 ${align === "center" ? "mx-auto" : ""}`} delay={120}>
          {lead}
        </Reveal>
      )}
    </div>
  );
}

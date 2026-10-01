import type { ReactNode } from "react";
import Image from "next/image";
import { SiX } from "react-icons/si";
import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import { HeroBackground } from "@/components/hero-background";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/aryan5v", icon: Github, color: "text-[#5c4667]" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aryan-kumar01", icon: Linkedin, color: "text-[#0a66c2]" },
  { label: "Email", href: "mailto:1@aryank.xyz", icon: Mail, color: "text-[#a65336]" },
  { label: "X", href: "https://x.com/aryan_xv", icon: SiX, color: "text-[#333c43]" },
  { label: "Resume", href: "/resume_aryan.pdf", icon: FileText, color: "text-[#607345]" },
];

const prLinks = [
  { label: "FastVideo #1244", href: "https://github.com/hao-ai-lab/FastVideo/pull/1244" },
  { label: "FastVideo #1307", href: "https://github.com/hao-ai-lab/FastVideo/pull/1307" },
  { label: "FastVideo #1363", href: "https://github.com/hao-ai-lab/FastVideo/pull/1363" },
];

const schoolLogo = "/462-4626870_san-jose-state-university-spartan-png-download-spartans-removebg-preview.png";

const experience = [
  {
    company: "Boardwalktech",
    logo: "/boardwalktech_logo-2-removebg-preview.png",
    role: "Member of Technical Staff",
    date: "Aug 2025 – Present",
    type: "Internship",
    location: "Palo Alto, California · Hybrid",
    description: "Full Stack - ML - A bit of TPM. Production AI systems for enterprise workflows: agents, LLM-integrated software, data automation, evaluation, and deployment.",
    href: "https://www.boardwalktech.com",
  },
  {
    company: "UC San Diego",
    logo: "/logos/ucsd.png",
    role: "Research Intern - HAO AI Lab",
    date: "Mar 2026 – Present",
    type: "",
    location: "Remote",
    description: "Working on video diffusion models and the software around them through FastVideo.",
    href: "https://haoailab.com",
  },
  {
    company: "San José State University",
    logo: schoolLogo,
    role: "Data Analyst Intern",
    date: "Feb 2025 – May 2026",
    type: "Internship",
    location: "San Jose, California",
    description: "",
    href: "https://www.sjsu.edu",
  },
  {
    company: "San José State University Research Foundation",
    logo: schoolLogo,
    role: "Research Assistant",
    date: "Mar 2025 – Oct 2025",
    type: "Part-time",
    location: "",
    description: "Statistical modeling and reproducible analysis for environmental research.",
    href: "https://www.sjsu.edu/researchfoundation",
  },
  {
    company: "UL Solutions",
    logo: "/logos/ul-solutions.svg",
    role: "Software and Data Intern",
    date: "May 2025 – Aug 2025",
    type: "Internship",
    location: "Fremont, California",
    description: "Data pipelines, validation, and automation for compliance workflows.",
    href: "https://www.ul.com",
  },
  {
    company: "Spartan Racing, SJSU Formula SAE",
    logo: "/sjsufsae_logo-removebg-preview.png",
    role: "Data and Software Engineer",
    date: "May 2024 – Aug 2025",
    type: "",
    location: "San Jose, California · On-site",
    description: "Telemetry, signal processing, and real-time data systems for Formula SAE.",
    href: "",
  },
  {
    company: "SJSU King Library",
    logo: schoolLogo,
    role: "Interlibrary Loan Student Assistant",
    date: "Apr 2023 – Feb 2024",
    type: "Part-time",
    location: "San Jose, California",
    description: "",
    href: "",
  },
];

const outsideWork = [
  { label: "F1", emoji: "🏎️" },
  { label: "Cricket", emoji: "🏏" },
  { label: "Photography", emoji: "📸" },
  { label: "Motorcycle", emoji: "🏍️" },
  { label: "Ping Pong", emoji: "🏓" },
  { label: "Soccer", emoji: "⚽" },
  { label: "Books", emoji: "📚" },
];

const fastVideoPosts = [
  {
    title: "FastH3 goes local",
    href: "https://haoailab.com/blogs/fasth3-local/",
    description: "Video and audio generation on DGX Spark and Apple Silicon.",
  },
  {
    title: "FastMetal-QAD on Apple Silicon",
    href: "https://haoailab.com/blogs/fastmetal/",
    description: "Bringing video generation to the Mac with a native MLX runtime.",
  },
];

const sectionIndex = [
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "writing", label: "Writing" },
];

function ExternalLink({ href, children, className = "" }: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 text-accent hover:text-foreground ${className}`}>
      {children}
      <ArrowUpRight size={13} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
    </a>
  );
}

function SocialLinks() {
  return (
    <nav aria-label="Social and contact links" className="flex flex-wrap items-center gap-x-5 gap-y-1">
      {socialLinks.map((link) => (
        <a key={link.label} href={link.href} aria-label={link.label} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-2 text-[13px] text-foreground hover:text-accent">
          <link.icon size={15} strokeWidth={1.5} aria-hidden="true" className={`social-icon ${link.color}`} />
          <span className={link.label === "X" ? "sr-only" : "group-hover:underline"}>{link.label}</span>
        </a>
      ))}
    </nav>
  );
}

function SectionIndex() {
  return (
    <nav aria-label="Section index">
      <ol className="space-y-0.5">
        {sectionIndex.map((section, i) => (
          <li key={section.id}>
            <a href={`#${section.id}`} aria-label={`${i + 1}. ${section.label}`} className="group flex min-h-9 items-center gap-2.5 text-xs text-foreground/80 hover:text-accent">
              <span className="font-mono text-[10px] text-accent">{i + 1}</span>
              <span aria-hidden="true" className="text-foreground/40">—</span>
              <span className="group-hover:underline">{section.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="grid gap-6 border-t border-border-subtle py-12 md:grid-cols-[145px_minmax(0,1fr)] md:gap-10 lg:py-14">
      <h2 id={`${id}-heading`} className="text-base font-medium">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <a href="#experience" className="fixed left-5 top-5 z-50 -translate-y-24 rounded bg-foreground px-5 py-3 text-background focus:translate-y-0">Skip to content</a>
      <main id="main-content" className="mx-auto max-w-[1200px] px-6 py-8 sm:px-10 sm:py-12">
        <section id="home" aria-label="Introduction" className="relative isolate grid min-h-[340px] items-center gap-6 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[minmax(0,1fr)_144px] md:gap-8">
          <HeroBackground />
          <div className="relative z-10 flex flex-col items-start gap-5 min-[600px]:flex-row min-[600px]:items-center min-[600px]:gap-6">
            {/* Replace this source to update the circular portrait. */}
            <Image src="/IMG_7025.JPG" alt="Aryan Kumar" width={104} height={104} priority sizes="(min-width: 1024px) 104px, 88px" className="h-[88px] w-[88px] shrink-0 rounded-full object-cover object-[center_35%] outline outline-1 outline-black/10 lg:h-[104px] lg:w-[104px]" />
            <div className="hero-text min-w-0 rounded-sm px-4 py-3 sm:px-5 sm:py-4">
              <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-2 font-serif text-[clamp(2.25rem,4.3vw,3.9rem)] leading-[1.15] tracking-[-0.04em]">
                <span>Aryan Kumar</span>{" "}
                <span lang="hi" className="font-sans text-lg font-normal tracking-normal text-foreground">(आर्यन)</span>
              </h1>
              <div className="mt-4"><SocialLinks /></div>
            </div>
          </div>
          <div className="hero-text relative z-10 w-fit rounded-sm px-4 py-2 md:w-full"><SectionIndex /></div>
        </section>

        <div className="flex flex-col gap-2 py-6 text-sm sm:flex-row sm:items-baseline sm:gap-5">
          <span className="shrink-0 text-xs text-muted">Lately</span>
          <p className="min-w-0 leading-7">One of my math research papers is now on{" "}
            <ExternalLink href="https://arxiv.org/abs/2609.32161" className="underline decoration-accent/40" >arXiv</ExternalLink>.
          </p>
        </div>

        <Section id="experience" title="Experience">
          <div className="space-y-10">
            {experience.map((item) => (
              <article key={`${item.company}-${item.role}`} className="grid grid-cols-[40px_minmax(0,1fr)] gap-4 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-5">
                <div className={`flex h-10 w-10 items-center justify-center rounded-sm sm:h-11 sm:w-11 ${item.company === "UC San Diego" ? "bg-[#182b49] p-1" : ""}`}>
                  <Image src={item.logo} alt="" width={44} height={44} className="max-h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-[15px] font-medium">{item.role}</h3>
                  <p className="shrink-0 text-xs text-muted">{item.date}</p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {item.href ? <ExternalLink href={item.href}>{item.company}</ExternalLink> : item.company}
                  {item.type && <span> · {item.type}</span>}
                </p>
                {item.location && <p className="mt-1 text-xs text-muted">{item.location}</p>}
                {item.description && <p className="mt-3 max-w-[65ch] text-sm leading-7 text-muted">{item.description}</p>}
                {item.company === "UC San Diego" && (
                  <div className="mt-4 border-l border-accent/25 pl-4">
                    <ul className="space-y-4">
                      {fastVideoPosts.map((post) => (
                        <li key={post.href}>
                          <ExternalLink href={post.href} className="min-h-9 text-sm underline decoration-accent/30">{post.title}</ExternalLink>
                          <p className="max-w-[65ch] text-xs leading-6 text-muted">{post.description}</p>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                      {prLinks.map((link) => <ExternalLink key={link.href} href={link.href} className="min-h-9 text-xs text-muted">{link.label}</ExternalLink>)}
                    </div>
                  </div>
                )}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="education" title="Education">
          <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-4 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-5">
            <Image src={schoolLogo} alt="" width={44} height={44} className="h-10 w-10 object-contain sm:h-11 sm:w-11" />
            <div className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[15px] font-medium"><ExternalLink href="https://www.sjsu.edu" className="text-foreground">San Jose State University</ExternalLink></h3>
            <span className="text-xs text-muted">2022 – 2026</span>
          </div>
          <p className="mt-1 text-sm text-muted">Bachelor&apos;s in Mathematics</p>
          <p className="mt-4 max-w-[65ch] text-sm leading-7 text-muted">Studying math with an eye toward machine learning, systems, and the parts of AI that reward patient fundamentals.</p>
            </div>
          </div>
        </Section>

        <Section id="writing" title="Writing">
          <p className="text-sm leading-7 text-muted">A small place for things I am learning slowly.</p>
        </Section>

        <Section id="outside" title="Away from the keyboard">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            {outsideWork.map((item) => <li key={item.label} className="hobby inline-flex items-center gap-2"><span aria-hidden="true" className="hobby-emoji">{item.emoji}</span>{item.label}</li>)}
          </ul>
        </Section>

        <footer id="contact" aria-label="Contact" className="mt-4">
          <div className="relative isolate min-h-[460px] overflow-hidden bg-[#e8deca] px-6 pb-48 pt-8 sm:min-h-[380px] sm:px-8 sm:pb-44 sm:pt-10">
            <Image src="/footer-engraving.png" alt="" fill quality={90} sizes="(max-width: 640px) 1700px, (max-width: 1200px) 1200px, 1120px" className="pointer-events-none -z-10 object-cover object-[32%_bottom]" />
            <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12">
              <figure className="max-w-md">
                <blockquote className="font-serif text-xl leading-relaxed text-foreground sm:text-2xl">
                  &ldquo;Become the best in the world at what you do. Keep redefining what you do until this is true.&rdquo;
                </blockquote>
                <figcaption className="mt-4 text-xs text-foreground/75">— Naval Ravikant</figcaption>
              </figure>
              <div>
                <p className="mb-1 text-xs text-foreground/75">Say hello</p>
                <a href="mailto:1@aryank.xyz" className="inline-flex min-h-11 items-center gap-2 text-base hover:text-accent">1@aryank.xyz <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <p className="mt-5 text-xs text-muted">&copy; {new Date().getFullYear()} Aryan Kumar · SF Bay Area</p>
        </footer>
      </main>
    </div>
  );
}

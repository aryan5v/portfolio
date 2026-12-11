import type { ReactNode } from "react";
import Image from "next/image";
import { SiX } from "react-icons/si";
import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import { StudioScene } from "@/components/studio-scene";
import { labPosts } from "@/lib/lab-posts";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/aryan5v", icon: Github, color: "text-[#5c4667]" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aryan-kumar01", icon: Linkedin, color: "text-[#0a66c2]" },
  { label: "Email", href: "mailto:1@aryank.xyz", icon: Mail, color: "text-[#a65336]" },
  { label: "X", href: "https://x.com/aryan_xv", icon: SiX, color: "text-[#333c43]" },
  { label: "Resume", href: "/resume_aryan.pdf", icon: FileText, color: "text-[#607345]" },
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
    role: "Research Intern - Hao AI Lab",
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
    <nav aria-label="Social and contact links" className="flex flex-wrap items-center gap-2 sm:gap-3">
      {socialLinks.map((link) => (
        <a key={link.label} href={link.href} aria-label={link.label} title={link.label} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="group inline-flex h-11 w-11 items-center justify-center rounded-sm hover:bg-accent/5">
          <link.icon size={23} strokeWidth={1.5} aria-hidden="true" className={`social-icon ${link.color}`} />
        </a>
      ))}
    </nav>
  );
}

export default function Home() {
  const sections = {
    socials: <SocialLinks />,
    experience: (
      <>
        <p className="mb-6">Read my <ExternalLink href="https://arxiv.org/abs/2609.32161">latest research preprint</ExternalLink> on arXiv.</p>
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
              </div>
            </article>
          ))}
        </div>
      </>
    ),
    writing: (
      <>
        <p className="mb-5 text-sm text-muted">Research and releases from Hao AI Lab.</p>
        <ul className="post-list">
          {labPosts.map((post) => (
            <li key={post.slug}>
              <h3><ExternalLink href={`https://haoailab.com/blogs/${post.slug}/`}>{post.title}</ExternalLink></h3>
              <p className="post-meta">{post.published} · {post.credit}</p>
              {post.description && <p className="mt-1 text-sm text-muted">{post.description}</p>}
            </li>
          ))}
        </ul>
      </>
    ),
    education: (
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
    ),
    interests: (
        <ul className="flex flex-wrap items-center gap-3 sm:gap-5">
          {outsideWork.map((item) => (
            <li key={item.label} className="hobby flex h-11 w-11 items-center justify-center" title={item.label}>
              <span role="img" aria-label={item.label} className="hobby-emoji text-[28px] leading-none">{item.emoji}</span>
            </li>
          ))}
        </ul>
    ),
    contact: (
      <>
        <div>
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
      </>
    ),
  };

  return (
    <main className="studio-hero" aria-label="Lakeside studio">
      <header className="studio-name glass">
        <Image src="/IMG_7025.JPG" alt="" width={32} height={32} priority className="studio-portrait" />
        <h1>Aryan Kumar <span lang="hi">आर्यन</span></h1>
      </header>
      <StudioScene sections={sections} />
    </main>
  );
}

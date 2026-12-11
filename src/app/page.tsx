import type { ReactNode } from "react";
import Image from "next/image";
import { SiX } from "react-icons/si";
import { ArrowUpRight, ChevronDown, FileText, Github, Linkedin, Mail } from "lucide-react";
import { StudioScene } from "@/components/studio-scene";
import { labPosts } from "@/lib/lab-posts";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/aryan5v", icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aryan-kumar01", icon: Linkedin },
  { label: "Email", href: "mailto:1@aryank.xyz", icon: Mail },
  { label: "X", href: "https://x.com/aryan_xv", icon: SiX },
  { label: "Resume", href: "/resume_aryan.pdf", icon: FileText },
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

const outsideWork = ["Formula 1", "Cricket", "Photography", "Motorcycles", "Ping pong", "Soccer", "Books"];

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
    <nav aria-label="Social and contact links" className="social-list">
      {socialLinks.map((link) => (
        <a key={link.label} href={link.href} aria-label={link.label} title={link.label} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="social-link">
          <link.icon size={19} strokeWidth={1.5} aria-hidden="true" className="social-icon" />
          {link.label}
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
        <div className="timeline">
          {experience.map((item) => (
            <details key={item.company} name="career">
              <summary>
                <Image src={item.logo} alt="" width={36} height={36} className={item.company === "UC San Diego" ? "bg-[#182b49] p-1" : ""} />
                <span><strong>{item.company}</strong><small>{item.role} · {item.date}</small></span>
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <div className="role-detail">
                <p>{[item.type, item.location].filter(Boolean).join(" · ")}</p>
                {item.description && <p>{item.description}</p>}
                {item.href && <ExternalLink href={item.href}>{item.company}</ExternalLink>}
              </div>
            </details>
          ))}
        </div>
        <p className="mt-4 text-sm"><ExternalLink href="https://arxiv.org/abs/2609.32161">Latest preprint on arXiv</ExternalLink></p>
      </>
    ),
    writing: (
      <>
        <a href="/blogs/">All posts from Hao AI Lab ↗</a>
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
      <div className="flex items-center gap-4">
        <Image src={schoolLogo} alt="" width={46} height={46} className="object-contain" />
        <div>
          <h3 className="font-semibold"><ExternalLink href="https://www.sjsu.edu">San José State University</ExternalLink></h3>
          <p className="text-sm text-muted">Bachelor’s in Mathematics · 2022 – 2026</p>
        </div>
      </div>
    ),
    interests: (
      <ul className="hobbies">
        {outsideWork.map((interest) => <li key={interest}>{interest}</li>)}
      </ul>
    ),
    contact: (
      <>
        <a href="mailto:1@aryank.xyz" className="inline-flex items-center gap-2 text-xl font-medium tracking-tight">1@aryank.xyz <ArrowUpRight size={18} aria-hidden="true" /></a>
        <p className="mt-1 text-sm text-muted">Aryan Kumar · SF Bay Area</p>
      </>
    ),
  };

  return (
    <main className="studio-hero" aria-label="Aryan’s studio">
      <header className="studio-name glass">
        <Image src="/IMG_7025.JPG" alt="" width={32} height={32} priority className="studio-portrait" />
        <h1>Aryan Kumar <span lang="hi">आर्यन</span></h1>
      </header>
      <StudioScene sections={sections} />
    </main>
  );
}

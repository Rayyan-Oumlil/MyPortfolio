export const CERTS = [
  { issuer: "AWS", name: "Cloud Practitioner", logo: null as string | null, url: "/certs/aws-cloud-practitioner.pdf", cta: "Certificate" },
  { issuer: "AWS", name: "AI Practitioner", logo: null, url: "/certs/aws-ai-practitioner.pdf", cta: "Certificate" },
  { issuer: "NVIDIA", name: "Generative AI LLMs", sub: "NCA-GENL prep", logo: "/certs/nvidia.png", url: "https://www.coursera.org/account/accomplishments/specialization/certificate/E78WREH80WBT", cta: "Certificate" },
  { issuer: "Oracle", name: "OCI Architect Associate", logo: "/certs/oracle.png", url: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=348CBC5F3147F8A0DE830CEB2B033A3934E1AA3C2405F280F8F4BE2D28ADDD20", cta: "Badge" },
  { issuer: "Oracle", name: "OCI Foundations Associate", logo: "/certs/oracle.png", url: "/certs/oci-foundations.pdf", cta: "Certificate" },
  { issuer: "Oracle", name: "Generative AI Professional", logo: "/certs/oracle.png", url: "/certs/oci-genai-professional.pdf", cta: "Certificate" },
  { issuer: "Oracle", name: "AI Foundations Associate", logo: "/certs/oracle.png", url: "/certs/oci-ai-foundations.pdf", cta: "Certificate" },
  { issuer: "Kaggle · Google", name: "5-Day AI Agents Intensive", sub: "Dec 2025", logo: null, url: "/certs/google-kaggle-agents.pdf", cta: "Badge" },
  { issuer: "IBM", name: "Dev Day: AI Demystified", sub: "Hackathon · Jan 2026", logo: null, url: "/certs/ibm-dev-day.pdf", cta: "Certificate" },
  { issuer: "MILA", name: "Digital Health Hackathon", sub: "3rd place · Nov 2025", logo: null, url: "/certs/mila-hackathon-3rd.jpg", cta: "Award" },
] as { issuer: string; name: string; sub?: string; logo: string | null; url?: string; cta?: string }[];

import { useLang } from "../context/LanguageContext";

interface Item {
  title: string;
  en: string;
  fr: string;
  chips: string[];
  thumb?: { src: string; alt: string };
  links: { label: string; href: string }[];
}

const ITEMS: Item[] = [
  {
    title: "MaVille",
    en: "Municipal roadwork platform. Spring Boot API with real-time WebSocket alerts and role-based access.",
    fr: "Plateforme municipale de travaux routiers. API Spring Boot, alertes WebSocket en temps réel et accès par rôle.",
    chips: ["Spring Boot", "Next.js", "PostgreSQL", "Docker"],
    thumb: { src: "/projects/maville-overview.webp", alt: "MaVille resident dashboard: problem and project counters, activity chart, recent problems" },
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/MaVille-ift2255" }],
  },
  {
    title: "Taskify",
    en: "Task manager split into 4+ Go microservices behind an API gateway, one database per service.",
    fr: "Gestionnaire de tâches en 4+ microservices Go derrière une API gateway, une base par service.",
    chips: ["Go", "Gin", "Next.js", "PostgreSQL"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/Taskify" }],
  },
  {
    title: "BuyBuddy",
    en: "Shopping assistant: LangGraph agents for query understanding, product search and price comparison.",
    fr: "Assistant d'achat : agents LangGraph pour la compréhension, la recherche de produits et la comparaison de prix.",
    chips: ["FastAPI", "React", "LangGraph"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/BuyBuddy" }],
  },
  {
    title: "Emotion Detection",
    en: "CNN trained on FER2013 for 7 emotions, served live over a FastAPI WebSocket and a desktop GUI.",
    fr: "CNN entraîné sur FER2013 (7 émotions), servi en direct via WebSocket FastAPI et une interface de bureau.",
    chips: ["PyTorch", "OpenCV", "FastAPI"],
    thumb: { src: "/projects/emotion-confusion.webp", alt: "Confusion matrix of the emotion classifier on the test set" },
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/EmotionDetectionSystem" }],
  },
  {
    title: "Oil Price Predictor",
    en: "News sentiment (FinBERT) plus time-series features, 68% directional accuracy. Top 7 of 150+ teams at PolyAI Code ML. Team project.",
    fr: "Sentiment des nouvelles (FinBERT) et séries temporelles, 68 % de précision directionnelle. Top 7 sur 150+ équipes à PolyAI Code ML. Projet d'équipe.",
    chips: ["PyTorch", "FinBERT", "XGBoost"],
    links: [{ label: "GitHub (team)", href: "https://github.com/19ndc2/News_Based_Oil_Price_Predictor" }],
  },
];

const MoreWork = () => {
  const { lang, t } = useLang();
  return (
    <div className="mw reveal">
      <div className="mw-head">
        <span>{t("More work", "Autres projets")}</span>
        <span className="line" />
      </div>
      <div className="mw-grid">
        {ITEMS.map((it) => (
          <article className="mcard" key={it.title}>
            {it.thumb && <img className="mcard-thumb" src={it.thumb.src} alt={it.thumb.alt} loading="lazy" decoding="async" width={1000} height={875} />}
            <h3>{it.title}</h3>
            <p>{lang === "fr" ? it.fr : it.en}</p>
            <div className="pcard-chips">{it.chips.map((c) => <span key={c}>{c}</span>)}</div>
            <div className="pcard-links">
              {it.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default MoreWork;

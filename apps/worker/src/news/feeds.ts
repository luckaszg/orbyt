/**
 * RSS/Atom feeds the news server reads. Add or remove lines freely; a story shows up
 * for a topic when its title or summary mentions it.
 */
export const FEEDS: { source: string; url: string }[] = [
  // Tech news
  { source: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index" },
  { source: "The Verge", url: "https://www.theverge.com/rss/index.xml" },
  { source: "TechCrunch", url: "https://techcrunch.com/feed/" },
  { source: "Wired", url: "https://www.wired.com/feed/rss" },
  { source: "The Register", url: "https://www.theregister.com/headlines.atom" },
  { source: "Engadget", url: "https://www.engadget.com/rss.xml" },
  { source: "MIT Technology Review", url: "https://www.technologyreview.com/feed/" },

  // Software development
  { source: "Lobsters", url: "https://lobste.rs/rss" },
  { source: "InfoQ", url: "https://feed.infoq.com/" },
  { source: "The New Stack", url: "https://thenewstack.io/feed/" },
  { source: "Phoronix", url: "https://www.phoronix.com/rss.php" },
  { source: "LWN", url: "https://lwn.net/headlines/rss" },
  { source: "GitHub Blog", url: "https://github.blog/feed/" },
  { source: "Cloudflare Blog", url: "https://blog.cloudflare.com/rss/" },
  { source: "Docker Blog", url: "https://www.docker.com/blog/feed/" },
  { source: "Kubernetes Blog", url: "https://kubernetes.io/feed.xml" },
  { source: "Rust Blog", url: "https://blog.rust-lang.org/feed.xml" },
  { source: "Go Blog", url: "https://go.dev/blog/feed.atom" },
  { source: "Node.js Blog", url: "https://nodejs.org/en/feed/blog.xml" },
  { source: "TypeScript Blog", url: "https://devblogs.microsoft.com/typescript/feed/" },
  { source: "PostgreSQL News", url: "https://www.postgresql.org/news.rss" },
  { source: "web.dev", url: "https://web.dev/static/blog/feed.xml" },
  { source: "Hugging Face", url: "https://huggingface.co/blog/feed.xml" },

  // Security
  { source: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/" },
  { source: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews" },
  { source: "Krebs on Security", url: "https://krebsonsecurity.com/feed/" },

  // World, business, science
  { source: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { source: "BBC Business", url: "https://feeds.bbci.co.uk/news/business/rss.xml" },
  { source: "BBC Technology", url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
  { source: "BBC Science", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
  { source: "ScienceDaily", url: "https://www.sciencedaily.com/rss/all.xml" },
  { source: "Phys.org", url: "https://phys.org/rss-feed/" },
  { source: "Space.com", url: "https://www.space.com/feeds/all" },
  { source: "Canary Media", url: "https://www.canarymedia.com/rss.rss" },
  { source: "Carbon Brief", url: "https://www.carbonbrief.org/feed/" },
]

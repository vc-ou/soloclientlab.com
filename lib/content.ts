import type { TopicTag } from "@/lib/types";

export const siteName = "SoloClientLab.com";
export const siteDescription =
  "One real scene at a time — where it's stuck, what to change first, and what actually happened. Series 01: Listing Autopsy, with the numbers behind every call.";

export const publicSocialProof = {
  newsletterJoinCopy:
    "Field notes on real scenes: where work gets stuck, what I changed first, and what the numbers actually showed. Published as new case files are verified.",
  demandSignalsLabel: "Research status",
  demandSignalsDisplay: "Early field notes"
} as const;

export const topicLabels: Record<TopicTag, string> = {
  manufacturing_social_lead_discovery: "Manufacturing Social Lead Discovery",
  workflow_signal_research: "Workflow Signal Research",
  solo_worker_client_acquisition: "Solo Worker Client Acquisition"
};

export const topicOptions = [
  { value: "all", label: "All topics" },
  { value: "manufacturing_social_lead_discovery", label: topicLabels.manufacturing_social_lead_discovery },
  { value: "workflow_signal_research", label: topicLabels.workflow_signal_research },
  { value: "solo_worker_client_acquisition", label: topicLabels.solo_worker_client_acquisition }
] as const;

export const personaOptions = [
  { value: "solo_consultant", label: "Solo consultant" },
  { value: "freelancer", label: "Freelancer" },
  { value: "fractional_operator", label: "Fractional operator" },
  { value: "small_studio_owner", label: "Small studio owner" },
  { value: "other", label: "Other" }
];

export const waitlistInterestOptions = [
  { value: "finding_leads", label: "Finding leads" },
  { value: "creating_content", label: "Creating content" },
  { value: "validating_offer", label: "Validating an offer" },
  { value: "following_up", label: "Following up" },
  { value: "other", label: "Other" }
];

export const waitlistProjects = {
  "client-acquisition-ai-workflow": {
    slug: "client-acquisition-ai-workflow",
    name: "AI Client Acquisition Workflow",
    headline: "AI Client Acquisition Workflow for Solo Service Businesses",
    subtitle:
      "A practical system for solo professionals who already know they need a clearer way to find leads, create trust-building content, and follow up consistently.",
    fitItems: [
      {
        title: "You rely too much on referrals",
        body: "You want a steadier pipeline, but you do not want to become a full-time content creator."
      },
      {
        title: "You know your work is good",
        body: "The problem is not delivery quality. The problem is turning your expertise into a repeatable client acquisition process."
      },
      {
        title: "You want a workflow, not more theory",
        body: "You are looking for a practical operating system you can run each week with limited time."
      }
    ],
    outcomeItems: [
      "Figure out where your acquisition process is leaking",
      "Choose outreach and content moves that match your business",
      "Start better client conversations with clearer positioning",
      "Follow up with a system instead of memory",
      "Turn scattered effort into a repeatable weekly workflow"
    ],
    whoThisIsFor:
      "Solo consultants, coaches, freelancers, and service providers who already know the issue is not effort alone. They need a clearer system for leads, trust, and follow-up."
  },
  "leadradar-for-tiktok": {
    slug: "leadradar-for-tiktok",
    name: "LeadRadar",
    headline: "LeadRadar Product Access for Manufacturing Teams",
    subtitle:
      "Subscription access and co-build access for CNC and manufacturing teams that want to turn social comments into reviewable, exportable demand signals.",
    fitItems: [
      {
        title: "You already scan comments for leads",
        body: "You know useful signals can appear in TikTok or short-form video comments, but the manual process is tiring and inconsistent."
      },
      {
        title: "You sell a high-context B2B offer",
        body: "Your leads are not always formal form submissions. They often start as informal questions about pricing, sourcing, customization, samples, or suppliers."
      },
      {
        title: "You want a small workflow first",
        body: "You do not need a full CRM or automated outreach system yet. You need a cleaner way to identify, save, filter, and export promising comments."
      }
    ],
    outcomeItems: [
      "Capture visible TikTok comments while preserving the original wording and source",
      "Identify comments that look like buying, sourcing, customization, or quote intent",
      "Filter high-intent comments before spending time on manual follow-up",
      "Export a lightweight lead list for review, research, or sales handoff",
      "Learn which repeated questions should become content, FAQs, or outreach angles"
    ],
    whoThisIsFor:
      "B2B service businesses, custom manufacturing teams, and operators using TikTok or short-form video comments to spot overseas demand before it becomes a formal inquiry."
  },
  "security-deposit-demand-letter": {
    slug: "security-deposit-demand-letter",
    name: "Deposit Rule Checker and Line-by-Line Rebuttal",
    headline: "Deposit Rule Checker and Rebuttal: updates and access",
    subtitle:
      "Tell me your state, the amount the landlord kept, and where you are stuck. Leave your email if you want to hear when the checker adds verified state deposit deadlines and notice rules.",
    fitItems: [
      {
        title: "The deduction list is still sitting there",
        body: "You disagree with the charges but have not sent a written response yet."
      },
      {
        title: "You are not sure what your state requires",
        body: "Whether a deposit deadline or notice rule has been checked against the official statute, and what to do about it."
      },
      {
        title: "You would rather send it yourself",
        body: "You want a rebuttal and a next-step list you can act on without hiring anyone."
      }
    ],
    outcomeItems: [
      "See whether your state's deposit deadline or notice rule has been checked against the official statute",
      "Dispute each deduction line by line",
      "Work through an evidence checklist before mailing",
      "Get a next-step list: mail it yourself, legal aid, small claims court",
      "Copy or download a dispute letter and follow-up letter as byproducts"
    ],
    whoThisIsFor:
      "US renters who moved out, disagree with a landlord's deposit deductions, and want to check the rule and answer each charge themselves."
  }
} as const;

export const waitlistFitItems = [
  {
    title: "You rely too much on referrals",
    body: "You want a steadier pipeline, but you do not want to become a full-time content creator."
  },
  {
    title: "You know your work is good",
    body: "The problem is not delivery quality. The problem is turning your expertise into a repeatable client acquisition process."
  },
  {
    title: "You want a workflow, not more theory",
    body: "You are looking for a practical operating system you can run each week with limited time."
  }
] as const;

export const workflowOutcomeItems = [
  "Figure out where your acquisition process is leaking",
  "Choose outreach and content moves that match your business",
  "Start better client conversations with clearer positioning",
  "Follow up with a system instead of memory",
  "Turn scattered effort into a repeatable weekly workflow"
] as const;

export const homeProofItems = [
  {
    title: "Research real problems",
    body: "We review public conversations, operator notes, and early tool feedback to find problems that show up in real workflows."
  },
  {
    title: "Turn research into next steps",
    body: "We turn repeated pain patterns into product experiments that can be tried, configured, and reviewed."
  },
  {
    title: "Validate before you build",
    body: "We help you validate demand and refine offers before investing time and money into building."
  }
];

export const newsletterBenefits = [
  {
    title: "Diagnose Acquisition Bottlenecks",
    body: "Real client acquisition problems pulled from community conversations, so you can compare them with your own situation."
  },
  {
    title: "Discover Validated Growth Tactics",
    body: "Practical acquisition angles and validation ideas that help you decide what to test next."
  },
  {
    title: "Build Actionable AI Workflows",
    body: "Practical AI workflows and operating frameworks designed to help solo pros research, structure content, and build repeatable acquisition systems."
  }
] as const;

export const resourceHighlights = [
  {
    title: "Spot the real bottleneck",
    body: "Stop burning hours on cold emails that get ignored."
  },
  {
    title: "Recognize the repeated patterns",
    body: "Understand the 3-5 themes that keep blocking growth across different solo service businesses."
  },
  {
    title: "Filter out misleading advice",
    body: "Tired of 'post 3 times a day on LinkedIn' hype? Here is what actually works for introverted experts."
  },
  {
    title: "Choose lower-noise acquisition paths",
    body: "Review client acquisition directions that do not depend on constant posting or building an audience first."
  },
  {
    title: "Map an AI-assisted workflow",
    body: "Use AI for research, content, and validation in a way that supports your existing client work."
  },
  {
    title: "Decide what to do next",
    body: "Use a simple validation checklist to choose the next test before you invest more time or money."
  }
];

export const resourceCategoryTabs = [
  "Research Updates",
  "What You'll Learn",
  "Research Method"
] as const;

export const resourceFeatureCards = [
  {
    eyebrow: "Updates",
    title: "Client Acquisition Updates for Solo Professionals",
    body: "A practical stream of research notes, workflow experiments, and next-step ideas for solo professionals testing better acquisition systems.",
    cta: "Join the list for updates →"
  },
  {
    eyebrow: "Inside",
    title: "What this helps you diagnose and decide",
    body: "Repeated pain themes, lower-noise acquisition paths, AI-assisted workflows, and a validation checklist you can use right away.",
    cta: "See what's inside"
  },
  {
    eyebrow: "Method",
    title: "How SoloClientLab.com does the research",
    body: "We review public discussions, founder notes, article analytics, and small workflow experiments, while separating self-test data from stronger external signals.",
    cta: "Why this is trustworthy"
  }
] as const;

export const aboutStudyAreas = [
  {
    title: "Find useful opportunities",
    body: "Turn scattered public conversations into clearer signals worth a closer look."
  },
  {
    title: "Keep client context together",
    body: "Make it easier to keep decisions, files, and next steps where they can be found."
  },
  {
    title: "Follow up consistently",
    body: "Reduce the small pieces of remembering and re-sorting that make good work harder to run."
  },
  {
    title: "Automate the repetitive",
    body: "Move recurring sorting and handoffs out of your head without adding a giant software suite."
  }
];

export const aboutMethodSteps = [
  {
    step: "1",
    title: "Start with a repeated problem",
    body: "We look for a task that independent professionals already repeat and understand where the context gets lost."
  },
  {
    step: "2",
    title: "Keep the useful context",
    body: "We preserve the source language and the practical detail needed to decide whether a signal is worth acting on."
  },
  {
    step: "3",
    title: "Try a small workflow",
    body: "We test a focused tool or preview before adding more setup, automation, or product surface area."
  },
  {
    step: "4",
    title: "Make the next step clear",
    body: "The result should help someone review, organize, follow up, or decide without needing a new methodology."
  },
  {
    step: "5",
    title: "Keep only what earns its place",
    body: "When a workflow is useful, it becomes a small product with honest limits and a clear path to try it.",
    activeExperiment: "Current product: LeadRadar for CNC / Manufacturing →",
    activeExperimentHref: "/products/leadradar"
  }
];

import { blogPosts } from "./blogs";
import { experienceItems } from "./experience";
import { personalInfo } from "./personal";
import { projects } from "./projects";
import { skillGroups } from "./skills";
import { commitsByYear, stats } from "./stats";

/** What /api/me/[resource] answers with: the same data the page is built from. */
const resources = {
  profile: () => ({
    name: personalInfo.name,
    role: "Software Engineer",
    focus: "Backend",
    location: personalInfo.location,
    currentlyBuilding: [
      "Internal app in the travel industry",
      "Billing platform for an external client",
    ],
    openTo: ["Full-time roles", "Freelance", "Collaborations"],
  }),
  experience: () =>
    experienceItems.map(({ period, title, subtitle, tags }) => ({
      period,
      title,
      company: subtitle.split(" · ")[0],
      stack: tags,
    })),
  stack: () =>
    Object.fromEntries(
      skillGroups.map((group) => [
        group.title,
        group.items.map((item) => item.label),
      ]),
    ),
  projects: () =>
    projects.map(({ title, category, href, tags }) => ({
      title,
      category,
      url: href,
      stack: tags,
    })),
  stats: () => ({
    ...stats,
    commitsByYear: Object.fromEntries(
      commitsByYear.map(({ year, commits }) => [year, commits]),
    ),
  }),
  posts: () =>
    blogPosts.map(({ title, slug, category, readingTime }) => ({
      title,
      category,
      readingTime,
      url: `/blog/${slug}`,
    })),
};

export type ResourceName = keyof typeof resources;

export const resourceNames = Object.keys(resources) as ResourceName[];

export const isResource = (name: unknown): name is ResourceName =>
  resourceNames.includes(name as ResourceName);

export const getResource = (name: ResourceName) => resources[name]();

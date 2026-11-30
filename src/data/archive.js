import { img_v1, img_v2, img_v3, img_v4 } from "./archiveImages";
/*
 * Previous versions of this site, taken from the git history of
 * kamipatel/rasika-patel (branch kamipatel-patch-2, 177 commits, no merges).
 *
 * Every field below can be checked with git:
 *   from / to      date of the first and last commit in the group
 *                  (git log -1 --format=%ad --date=short <hash>)
 *   firstCommit /  short hashes of those two commits
 *   lastCommit
 *   commits        git rev-list --count <first>^..<last>  (v1: git rev-list --count <last>)
 *   theme          the default in src/App.jsx at lastCommit: useState("dark") or
 *                  useState("light"). Commit 585e00d on Nov 26 is
 *                  "Change default theme from 'dark' to 'light'".
 *   messages       commit subjects copied word for word from that group.
 *   image          the home page of lastCommit, built from that commit and
 *                  rendered at 1440x900, then scaled to 1200x750. Fonts were
 *                  served locally with the same three families the commit asks
 *                  Google Fonts for. null means no screenshot is shown.
 *
 * Groups are split where the history has a gap of several weeks or a new
 * design direction is named in the commits. The current version has no
 * screenshot because it keeps changing; it links to the live home page.
 */
export const versions = [
  {
    id: "v1",
    label: "Version 1",
    from: "2026-02-24",
    to: "2026-07-14",
    firstCommit: "aa89d9a",
    lastCommit: "e0ae65d",
    commits: 19,

    theme: "Dark",
    messages: [
      "initial portfolio",
      "contact form",
      "feat: top drink recommendations on coffee carousel cards",
    ],
    image: img_v1,
  },
  {
    id: "v2",
    label: "Version 2",
    from: "2026-09-04",
    to: "2026-09-17",
    firstCommit: "d34953a",
    lastCommit: "2616db1",
    commits: 24,
    theme: "Dark",
    messages: [
      "feat: add /resume page and refresh experience content sitewide",
      "feat: ServiceNow case study at /work/servicenow",
      "feat: proof band directly beneath the hero",
    ],
    image: img_v2,
  },
  {
    id: "v3",
    label: "Version 3",
    from: "2026-11-04",
    to: "2026-11-25",
    firstCommit: "ffd672a",
    lastCommit: "3af0f52",
    commits: 28,

    theme: "Dark",
    messages: [
      "Every project is a card: 2 big, 8 small, Texas Convergent merges HerdUp and Well Water Finders",
      "Redesign Xplore case study: AI workflow, data decisions, Instagram growth",
      "Redesign ServiceNow case study with recreated visuals",
    ],
    image: img_v3,
  },
  {
    id: "v4",
    label: "Version 4",
    from: "2026-11-26",
    to: "2026-11-27",
    firstCommit: "b229c3d",
    lastCommit: "2aabb0f",
    commits: 62,
    theme: "Light",
    messages: [
      "Change default theme from 'dark' to 'light'",
      "Rethink v3: creative interactions",
      "Replace ProjectGrid with WorkRail component",
    ],
    image: img_v4,
  },
  {
    id: "v5",
    label: "Current version",
    from: "2026-11-29",
    to: null,
    firstCommit: "9622401",
    lastCommit: null,
    commits: null,

    theme: "Light",
    messages: [
      "WorkRail: native horizontal scroll strip",
      "Add MatchaCup.jsx",
      "Update WorkRail.jsx: work-first rethink (Claude patch)",
    ],
    image: null,
    current: true,
  },
];

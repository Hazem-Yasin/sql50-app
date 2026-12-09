// One-off helper: refreshes src/data/leetcode75.json from LeetCode's public study plan.
// Not part of the build. Usage: node scripts/fetch-leetcode75.mjs
import fs from "node:fs";

const query = `query plan($slug: String!) { studyPlanV2Detail(planSlug: $slug) {
  planSubGroups { name questions { title titleSlug questionFrontendId difficulty paidOnly topicTags { name } } } } }`;

const res = await fetch("https://leetcode.com/graphql/", {
  method: "POST",
  headers: { "Content-Type": "application/json", Referer: "https://leetcode.com/studyplan/leetcode-75/" },
  body: JSON.stringify({ query, variables: { slug: "leetcode-75" } }),
});
const { data, errors } = await res.json();
if (errors) throw new Error(JSON.stringify(errors));

const groups = data.studyPlanV2Detail.planSubGroups.map((g) => ({
  name: g.name,
  problems: g.questions.map((q) => ({
    id: Number(q.questionFrontendId),
    title: q.title,
    slug: q.titleSlug,
    difficulty: q.difficulty,
    tags: q.topicTags.map((t) => t.name),
  })),
}));

const total = groups.reduce((n, g) => n + g.problems.length, 0);
if (total !== 75) throw new Error(`Expected 75 problems, got ${total}`);
fs.writeFileSync("src/data/leetcode75.json", JSON.stringify({ groups }, null, 2) + "\n");
console.log(`Wrote ${groups.length} groups, ${total} problems.`);

/*
 * AI Proctor — sample scan data.
 * Mirrors the output format of the backend CLI (main.py / moss.py /
 * ai_judge.py / reference.py / same_bug.py).
 *
 * This is demonstration data in the same shape the backend produces,
 * so the dashboard works standalone with no server or API key.
 */

const PROBLEMS = [
  {
    id: "longest_substring",
    title: "Longest Substring Without Repeating Characters",
    run: "AE-4021",
    submissions: 14,
    rule: "common-code filter ON (threshold 0.85)",
    students: [
      { name: "alice",   match: { who: "nikhil", sim: 0.92 }, bug: "bob", ref: 0.71, style: 0.58, flags: ["copy", "same bug"] },
      { name: "bob",     match: { who: "alice", sim: 0.91 }, bug: "alice", ref: 0.66, style: 0.52, flags: ["copy", "same bug"] },
      { name: "chirag",  match: { who: "divya", sim: 0.64 }, bug: null, ref: 0.48, style: 0.41, flags: [] },
      { name: "divya",   match: { who: "chirag", sim: 0.62 }, bug: null, ref: 0.50, style: 0.44, flags: [] },
      { name: "eshan",   match: { who: "meera", sim: 0.81 }, bug: null, ref: 0.88, style: 0.79, flags: ["AI ref", "AI style"] },
      { name: "farah",   match: { who: "gaurav", sim: 0.77 }, bug: "heena", ref: 0.83, style: 0.74, flags: ["AI style", "same bug"] },
      { name: "gaurav",  match: { who: "farah", sim: 0.76 }, bug: null, ref: 0.61, style: 0.55, flags: [] },
      { name: "heena",   match: { who: "ishaan", sim: 0.79 }, bug: "farah", ref: 0.86, style: 0.81, flags: ["AI ref", "AI style", "same bug"] },
      { name: "ishaan",  match: { who: "heena", sim: 0.80 }, bug: null, ref: 0.84, style: 0.77, flags: ["AI ref", "AI style"] },
      { name: "jaya",    match: { who: "eshan", sim: 0.78 }, bug: null, ref: 0.82, style: 0.76, flags: ["AI ref", "AI style"] },
      { name: "karan",   match: { who: "lakshya", sim: 0.58 }, bug: null, ref: 0.45, style: 0.40, flags: [] },
      { name: "lakshya", match: { who: "karan", sim: 0.57 }, bug: null, ref: 0.43, style: 0.38, flags: [] },
      { name: "meera",   match: { who: "nikhil", sim: 0.59 }, bug: null, ref: 0.46, style: 0.42, flags: [] },
      { name: "nikhil",  match: { who: "meera", sim: 0.60 }, bug: null, ref: 0.44, style: 0.39, flags: [] }
    ]
  },
  {
    id: "two_sum",
    title: "Two Sum",
    run: "AE-4022",
    submissions: 14,
    rule: "common-code filter ON (threshold 0.85)",
    students: [
      { name: "alice",   match: { who: "bob", sim: 0.95 }, bug: "bob", ref: 0.74, style: 0.61, flags: ["copy", "same bug"] },
      { name: "bob",     match: { who: "alice", sim: 0.94 }, bug: "alice", ref: 0.70, style: 0.55, flags: ["copy", "same bug"] },
      { name: "chirag",  match: { who: "lakshya", sim: 0.63 }, bug: null, ref: 0.49, style: 0.43, flags: [] },
      { name: "divya",   match: { who: "karan", sim: 0.61 }, bug: null, ref: 0.47, style: 0.40, flags: [] },
      { name: "eshan",   match: { who: "jaya", sim: 0.82 }, bug: null, ref: 0.89, style: 0.80, flags: ["AI ref", "AI style"] },
      { name: "farah",   match: { who: "heena", sim: 0.80 }, bug: "heena", ref: 0.85, style: 0.78, flags: ["AI style", "same bug"] },
      { name: "gaurav",  match: { who: "meera", sim: 0.55 }, bug: null, ref: 0.42, style: 0.36, flags: [] },
      { name: "heena",   match: { who: "farah", sim: 0.81 }, bug: "farah", ref: 0.87, style: 0.82, flags: ["AI ref", "AI style", "same bug"] },
      { name: "ishaan",  match: { who: "eshan", sim: 0.79 }, bug: null, ref: 0.83, style: 0.76, flags: ["AI ref", "AI style"] },
      { name: "jaya",    match: { who: "eshan", sim: 0.83 }, bug: null, ref: 0.88, style: 0.79, flags: ["AI ref", "AI style"] },
      { name: "karan",   match: { who: "divya", sim: 0.60 }, bug: null, ref: 0.46, style: 0.41, flags: [] },
      { name: "lakshya", match: { who: "chirag", sim: 0.62 }, bug: null, ref: 0.48, style: 0.42, flags: [] },
      { name: "meera",   match: { who: "gaurav", sim: 0.56 }, bug: null, ref: 0.44, style: 0.38, flags: [] },
      { name: "nikhil",  match: { who: "divya", sim: 0.54 }, bug: null, ref: 0.41, style: 0.37, flags: [] }
    ]
  }
];

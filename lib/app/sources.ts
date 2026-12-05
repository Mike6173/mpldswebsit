// Where a lead came from, in plain words
export const SOURCES: [string, string][] = [
  ["google_organic", "Google search"],
  ["gbp", "Google Business Profile"],
  ["chatgpt", "ChatGPT"],
  ["perplexity", "Perplexity"],
  ["gemini", "Gemini"],
  ["bing", "Bing"],
  ["facebook", "Facebook / Instagram"],
  ["direct", "Direct"],
  ["referral", "Referral"],
  ["paid", "Paid ads"],
  ["other", "Other"],
];
export const sourceLabel = (s: string) => SOURCES.find(([k]) => k === s)?.[1] ?? s;

import type { Locale, SeniorityBand, Tier } from "../../scripts/lib/types.ts";

export const UI = {
  vi: {
    siteName: "TechJobs Roadmap",
    tagline: "Lộ trình nghề IT tại Việt Nam, dựng từ job đang tuyển",
    homeLabel: "TechJobs Roadmap, trang chủ",
    heroTitle: "Lộ trình nghề IT, dẫn chứng bằng job thật",
    heroText:
      "Mỗi lộ trình được dựng từ các job đang tuyển tại Việt Nam trên techjobs.vn. Mỗi chủ đề cho biết bao nhiêu job yêu cầu nó và trích nguyên văn câu trong JD, kèm link tới tin tuyển dụng.",
    snapshot: "Dữ liệu ngày",
    back: "Tất cả lộ trình",
    basedOn: (jobs: number, companies: number, date: string) =>
      `Dựng từ ${jobs} job đang tuyển tại ${companies} công ty, dữ liệu ngày ${date}.`,
    smallSample: "Mẫu nhỏ: ít job đang tuyển, con số có thể dao động nhiều giữa các lần cập nhật.",
    legend: "Mức độ được tính từ dữ liệu:",
    tier: { core: "Cốt lõi", recommended: "Nên biết", optional: "Điểm cộng" } as Record<Tier, string>,
    personalizeText: "Đăng nhập techjobs.vn, tải CV lên để xem chủ đề nào bạn đã có, chủ đề nào còn thiếu và job nào bạn sắp đủ điều kiện.",
    progress: (done: number, total: number) => `Đã xong ${done}/${total} chủ đề`,
    progressNote: "Tiến độ được lưu trong trình duyệt này.",
    resetProgress: "Xoá tiến độ",
    status: { done: "Đã xong", learning: "Đang học", skip: "Bỏ qua", clear: "Bỏ đánh dấu" },
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Middle",
      senior: "Senior",
      lead_plus: "Lead+",
      unknown: "Không ghi",
    } as Record<SeniorityBand, string>,
    language: "Ngôn ngữ giao diện",
    themeToLight: "Bật sáng",
    themeToDark: "Bật tối",
    themeChange: "Đổi theme",
    footer: {
      discover: "Khám phá",
      jobs: "Việc làm",
      companies: "Công ty",
      project: "Dự án mở",
      source: "Mã nguồn",
      contribute: "Đóng góp",
      license: "Giấy phép MIT",
      note: "Trích dẫn thuộc về tin tuyển dụng gốc. Mã nguồn và nội dung: MIT.",
    },
    jobs: "job",
    companies: "công ty",
    topics: "chủ đề",
    tierHelp: {
      core: "Là yêu cầu bắt buộc trong ít nhất 25% job",
      recommended: "Bắt buộc trong ít nhất 8% job, hoặc được nhắc trong ít nhất 15%",
      optional: "Ít job yêu cầu hơn",
    } as Record<Tier, string>,
    pctRequired: "job yêu cầu",
    personalize: "Cá nhân hóa theo CV của bạn",
    drawer: {
      close: "Đóng",
      demand: "Nhu cầu tuyển dụng",
      required: "Bắt buộc",
      plus: "Điểm cộng",
      ofJobs: (n: number, total: number) => `${n}/${total} job`,
      bySeniority: "Theo cấp bậc (số job có nhắc tới)",
      byRole: "Theo vai trò",
      cities: "Thành phố",
      skills: "Kỹ năng được đếm",
      evidence: "Trích từ JD đang tuyển",
      noQuote: "JD liệt kê kỹ năng này nhưng không có câu riêng để trích.",
      viewJob: "Xem job",
      original: "Tin gốc",
      resources: "Tài liệu",
    },
  },
  en: {
    siteName: "TechJobs Roadmap",
    tagline: "Career roadmaps for tech jobs in Vietnam, built from open jobs",
    homeLabel: "TechJobs Roadmap, home",
    heroTitle: "Career roadmaps, backed by real jobs",
    heroText:
      "Each roadmap is built from the jobs open in Vietnam on techjobs.vn. Every topic shows how many jobs ask for it and quotes the job description, with a link to the posting.",
    snapshot: "Data as of",
    back: "All roadmaps",
    basedOn: (jobs: number, companies: number, date: string) =>
      `Built from ${jobs} open jobs at ${companies} companies, data as of ${date}.`,
    smallSample: "Small sample: few open jobs, so the numbers can move a lot between updates.",
    legend: "Levels are computed from the data:",
    tier: { core: "Core", recommended: "Recommended", optional: "Plus" } as Record<Tier, string>,
    personalizeText: "Sign in on techjobs.vn and upload your CV to see which topics you have, which you lack, and which jobs you nearly qualify for.",
    progress: (done: number, total: number) => `${done} of ${total} topics done`,
    progressNote: "Progress is saved in this browser.",
    resetProgress: "Reset progress",
    status: { done: "Done", learning: "Learning", skip: "Skip", clear: "Clear" },
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Mid",
      senior: "Senior",
      lead_plus: "Lead+",
      unknown: "Not stated",
    } as Record<SeniorityBand, string>,
    language: "Interface language",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    themeChange: "Change theme",
    footer: {
      discover: "Discover",
      jobs: "Jobs",
      companies: "Companies",
      project: "Open project",
      source: "Source code",
      contribute: "Contribute",
      license: "MIT License",
      note: "Quotes belong to the original postings. Code and content: MIT.",
    },
    jobs: "jobs",
    companies: "companies",
    topics: "topics",
    tierHelp: {
      core: "Required in at least 25% of jobs",
      recommended: "Required in at least 8% of jobs, or mentioned in at least 15%",
      optional: "Asked for by fewer jobs",
    } as Record<Tier, string>,
    pctRequired: "of jobs require it",
    personalize: "Personalise with your CV",
    drawer: {
      close: "Close",
      demand: "Hiring demand",
      required: "Required",
      plus: "Plus",
      ofJobs: (n: number, total: number) => `${n} of ${total} jobs`,
      bySeniority: "By seniority (jobs mentioning it)",
      byRole: "By role",
      cities: "Cities",
      skills: "Skills counted",
      evidence: "Quoted from open JDs",
      noQuote: "The JD lists this skill without a sentence to quote.",
      viewJob: "View job",
      original: "Original posting",
      resources: "Resources",
    },
  },
} as const;

export type UIStrings = (typeof UI)[Locale];

/** Each language named in itself, for the language switch. */
export const LANGUAGE_NAME: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

const CITY: Record<string, Record<Locale, string>> = {
  hanoi: { vi: "Hà Nội", en: "Hanoi" },
  "ho-chi-minh-city": { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City" },
  "da-nang": { vi: "Đà Nẵng", en: "Da Nang" },
  "remote-vietnam": { vi: "Remote", en: "Remote" },
  vietnam: { vi: "Việt Nam", en: "Vietnam" },
};

export function cityName(slug: string, locale: Locale): string {
  return CITY[slug]?.[locale] ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-");
  return locale === "vi" ? `${d}/${m}/${y}` : `${y}-${m}-${d}`;
}

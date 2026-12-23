import type { Locale, SeniorityBand, Tier } from "../../scripts/lib/types.ts";

export const UI = {
  vi: {
    siteName: "TechJobs Roadmap",
    tagline: "Lộ trình nghề IT tại Việt Nam, dựng từ job đang tuyển",
    homeLabel: "TechJobs Roadmap, trang chủ",
    heroTitle: "Lộ trình nghề IT",
    heroText:
      "Mỗi lộ trình dựng từ các job đang tuyển trên TechJobs: chủ đề nào được nhiều JD yêu cầu thì nằm ở mức cốt lõi, và bạn đọc được chính câu JD đã yêu cầu nó.",
    snapshot: (roadmaps: number, date: string) => `${roadmaps} lộ trình, dữ liệu ngày ${date}.`,
    openJobs: (count: number) => `${count} job đang tuyển`,
    coreTopics: (topics: string) => `Cốt lõi: ${topics}`,
    savedHeading: "Lộ trình đã lưu",
    startedHeading: "Lộ trình bạn đang theo",
    save: "Lưu lộ trình",
    unsave: "Bỏ lưu lộ trình",
    saveAria: (title: string) => `Lưu lộ trình ${title}`,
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
    heroTitle: "IT career roadmaps",
    heroText:
      "Each roadmap is built from the jobs open on TechJobs: topics many JDs require are core, and you can read the JD lines that ask for them.",
    snapshot: (roadmaps: number, date: string) => `${roadmaps} roadmaps, data as of ${date}.`,
    openJobs: (count: number) => `${count} open jobs`,
    coreTopics: (topics: string) => `Core: ${topics}`,
    savedHeading: "Saved roadmaps",
    startedHeading: "Roadmaps you follow",
    save: "Save roadmap",
    unsave: "Unsave roadmap",
    saveAria: (title: string) => `Save the ${title} roadmap`,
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

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-17" as "17/12/2026" (vi) or "Dec 17, 2026" (en). */
export function formatDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return locale === "vi" ? `${d}/${m}/${y}` : `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

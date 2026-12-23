import type { Locale, SeniorityBand, Tier } from "../../scripts/lib/types.ts";

// Wording follows the Roadmaps messages of techjobs.vn, so both sites name things the same way.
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
      `Dựng từ ${jobs} job tại ${companies} công ty, ảnh chụp ngày ${date}.`,
    smallSample: "Mẫu nhỏ (dưới 40 job): con số chỉ để tham khảo.",
    legend:
      "Mức độ theo tỷ lệ job yêu cầu: cốt lõi khi ít nhất 25% job ghi là bắt buộc; nên học khi ít nhất 8% bắt buộc hoặc 15% có nhắc tới.",
    tier: { core: "Cốt lõi", recommended: "Nên học", optional: "Tùy chọn" } as Record<Tier, string>,
    pctMust: (pct: number) => `${pct}% job bắt buộc`,
    mustNice: (must: number, nice: number) => `${must} job ghi là bắt buộc, ${nice} job ghi là điểm cộng.`,
    personalizeText: "So lộ trình với CV của bạn trên techjobs.vn: thấy ngay chủ đề nào đã có, chủ đề nào còn thiếu và job nào bạn gần đạt.",
    personalizeCta: "Mở trên techjobs.vn",
    progressHeading: "Tiến độ của bạn",
    progress: (done: number, total: number) => `Đã học ${done}/${total} chủ đề`,
    progressNote: "Mở một chủ đề để đánh dấu. Tiến độ được lưu trong trình duyệt này.",
    resetProgress: "Xóa tiến độ",
    markAs: "Đánh dấu",
    clearMark: "Bỏ đánh dấu",
    status: { done: "Đã học", learning: "Đang học", skip: "Bỏ qua" },
    panel: {
      close: "Đóng",
      bySeniority: "Số job yêu cầu theo cấp bậc",
      byRole: "Số job yêu cầu theo vai trò",
      cities: "Thành phố",
      skills: "Kỹ năng được đếm",
      evidence: "JD đang yêu cầu",
      evidenceHint: "Trích nguyên văn từ tin tuyển dụng; bấm để xem job.",
      noQuote: "JD có yêu cầu kỹ năng này nhưng không có câu nào trích được.",
      original: "Tin gốc",
      resources: "Tài liệu",
    },
    kind: { must: "Bắt buộc", nice: "Điểm cộng" },
    resourceType: {
      official: "Chính thức",
      opensource: "Mã nguồn mở",
      article: "Bài viết",
      course: "Khóa học",
      video: "Video",
      book: "Sách",
    } as Record<string, string>,
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Mid",
      senior: "Senior",
      lead_plus: "Lead trở lên",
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
      `Built from ${jobs} jobs at ${companies} companies, snapshot of ${date}.`,
    smallSample: "Small sample (under 40 jobs): treat the numbers as a rough guide.",
    legend:
      "Levels follow the share of jobs asking: core when at least 25% of jobs require it; recommended when at least 8% require it or 15% mention it.",
    tier: { core: "Core", recommended: "Recommended", optional: "Optional" } as Record<Tier, string>,
    pctMust: (pct: number) => `required by ${pct}% of jobs`,
    mustNice: (must: number, nice: number) => `${must} jobs require it, ${nice} list it as a plus.`,
    personalizeText: "Compare this roadmap with your CV on techjobs.vn: see which topics you have, which you lack, and which jobs you nearly match.",
    personalizeCta: "Open on techjobs.vn",
    progressHeading: "Your progress",
    progress: (done: number, total: number) => `${done} of ${total} topics done`,
    progressNote: "Open a topic to mark it. Progress is saved in this browser.",
    resetProgress: "Reset progress",
    markAs: "Mark as",
    clearMark: "Clear",
    status: { done: "Done", learning: "Learning", skip: "Skipped" },
    panel: {
      close: "Close",
      bySeniority: "Jobs asking for it, by level",
      byRole: "Jobs asking for it, by role",
      cities: "Cities",
      skills: "Skills counted",
      evidence: "What open JDs ask",
      evidenceHint: "Quoted from the job posts; select one to open the job.",
      noQuote: "The JD asks for this skill but has no line to quote.",
      original: "Original posting",
      resources: "Resources",
    },
    kind: { must: "Required", nice: "Plus" },
    resourceType: {
      official: "Official",
      opensource: "Open source",
      article: "Article",
      course: "Course",
      video: "Video",
      book: "Book",
    } as Record<string, string>,
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Mid",
      senior: "Senior",
      lead_plus: "Lead and above",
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

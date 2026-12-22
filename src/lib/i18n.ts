import type { Locale, SeniorityBand, Tier } from "../../scripts/lib/types.ts";

export const UI = {
  vi: {
    siteName: "TechJobs Roadmap",
    tagline: "Lộ trình nghề IT tại Việt Nam, dựng từ tin tuyển dụng thật",
    heroTitle: "Lộ trình nghề IT, dẫn chứng bằng job thật",
    heroText:
      "Mỗi lộ trình được dựng từ các job từng mở trong 90 ngày gần nhất tại Việt Nam trên techjobs.vn. Mỗi chủ đề cho biết bao nhiêu job yêu cầu nó và trích nguyên văn câu trong JD, kèm link tới tin tuyển dụng.",
    jobs: "job",
    companies: "công ty",
    topics: "chủ đề",
    snapshot: "Dữ liệu ngày",
    basedOn: (jobs: number, open: number, companies: number, date: string) =>
      `Dựng từ ${jobs} JD từng mở trong 90 ngày (${open} đang mở) của ${companies} công ty, tính đến ${date}.`,
    smallSample: "Mẫu nhỏ: ít JD hoặc ít công ty, nên chỉ ghi tỷ lệ, không xếp mức độ.",
    legend: "Mức độ được tính từ dữ liệu:",
    tier: { core: "Cốt lõi", recommended: "Nên biết", optional: "Điểm cộng" } as Record<Tier, string>,
    tierHelp: {
      core: "Là yêu cầu bắt buộc trong khoảng 25% job trở lên",
      recommended: "Bắt buộc trong khoảng 8% job trở lên, hoặc được nhắc trong khoảng 15%",
      optional: "Ít job yêu cầu hơn",
    } as Record<Tier, string>,
    pctRequired: "job yêu cầu",
    personalize: "Cá nhân hóa theo CV của bạn",
    personalizeText: "Đăng nhập techjobs.vn, tải CV lên để xem chủ đề nào bạn đã có, chủ đề nào còn thiếu và job nào bạn sắp đủ điều kiện.",
    progress: (done: number, total: number) => `Đã xong ${done}/${total} chủ đề`,
    progressNote: "Tiến độ được lưu trong trình duyệt này.",
    resetProgress: "Xoá tiến độ",
    status: { done: "Đã xong", learning: "Đang học", skip: "Bỏ qua", clear: "Bỏ đánh dấu" },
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
      noCitation: "Hiện không có job đang mở nào trên trang tuyển dụng của công ty để trích.",
      viewJob: "Xem job",
      original: "Tin gốc",
      resources: "Tài liệu",
    },
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Middle",
      senior: "Senior",
      lead_plus: "Lead+",
      unknown: "Không ghi",
    } as Record<SeniorityBand, string>,
    switchLang: "English",
    footer:
      "Dữ liệu lấy từ các tin tuyển dụng trên techjobs.vn. Trích dẫn thuộc về tin tuyển dụng gốc. Mã nguồn và nội dung: MIT.",
    allRoadmaps: "Tất cả lộ trình",
    source: "Mã nguồn",
  },
  en: {
    siteName: "TechJobs Roadmap",
    tagline: "Career roadmaps for tech jobs in Vietnam, built from real job postings",
    heroTitle: "Career roadmaps, backed by real jobs",
    heroText:
      "Each roadmap is built from the jobs open in Vietnam during the last 90 days on techjobs.vn. Every topic shows how many jobs ask for it and quotes the job description, with a link to the posting.",
    jobs: "jobs",
    companies: "companies",
    topics: "topics",
    snapshot: "Data as of",
    basedOn: (jobs: number, open: number, companies: number, date: string) =>
      `Built from ${jobs} jobs open in the last 90 days (${open} still open) at ${companies} companies, as of ${date}.`,
    smallSample: "Small sample: few jobs or companies, so shares are shown without levels.",
    legend: "Levels are computed from the data:",
    tier: { core: "Core", recommended: "Recommended", optional: "Plus" } as Record<Tier, string>,
    tierHelp: {
      core: "Required in about 25% of jobs or more",
      recommended: "Required in about 8% of jobs or more, or mentioned in about 15%",
      optional: "Asked for by fewer jobs",
    } as Record<Tier, string>,
    pctRequired: "of jobs require it",
    personalize: "Personalise with your CV",
    personalizeText: "Sign in on techjobs.vn and upload your CV to see which topics you have, which you lack, and which jobs you nearly qualify for.",
    progress: (done: number, total: number) => `${done} of ${total} topics done`,
    progressNote: "Progress is saved in this browser.",
    resetProgress: "Reset progress",
    status: { done: "Done", learning: "Learning", skip: "Skip", clear: "Clear" },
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
      noCitation: "No open job on an employer's own site to quote right now.",
      viewJob: "View job",
      original: "Original posting",
      resources: "Resources",
    },
    seniority: {
      intern_fresher: "Intern/Fresher",
      junior: "Junior",
      mid: "Mid",
      senior: "Senior",
      lead_plus: "Lead+",
      unknown: "Not stated",
    } as Record<SeniorityBand, string>,
    switchLang: "Tiếng Việt",
    footer:
      "Data from job postings on techjobs.vn. Quotes belong to the original postings. Code and content: MIT.",
    allRoadmaps: "All roadmaps",
    source: "Source",
  },
} as const;

export type UIStrings = (typeof UI)[Locale];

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

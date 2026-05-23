// Country code to flag emoji mapping
const countryFlags: Record<string, string> = {
  NO: "🇳🇴",
  US: "🇺🇸",
  CN: "🇨🇳",
  RU: "🇷🇺",
  NL: "🇳🇱",
  IN: "🇮🇳",
  FR: "🇫🇷",
  DE: "🇩🇪",
  ES: "🇪🇸",
  GB: "🇬🇧",
  IT: "🇮🇹",
  BR: "🇧🇷",
  AR: "🇦🇷",
  PL: "🇵🇱",
  UA: "🇺🇦",
  AM: "🇦🇲",
  AZ: "🇦🇿",
  IR: "🇮🇷",
  HU: "🇭🇺",
  CZ: "🇨🇿",
}

export function getCountryFlag(countryCode: string | null): string {
  if (!countryCode) return ""
  return countryFlags[countryCode.toUpperCase()] || countryCode
}

export function getCountryName(countryCode: string | null): string {
  const countryNames: Record<string, string> = {
    NO: "Norway",
    US: "United States",
    CN: "China",
    RU: "Russia",
    NL: "Netherlands",
    IN: "India",
    FR: "France",
    DE: "Germany",
    ES: "Spain",
    GB: "United Kingdom",
    IT: "Italy",
    BR: "Brazil",
    AR: "Argentina",
    PL: "Poland",
    UA: "Ukraine",
    AM: "Armenia",
    AZ: "Azerbaijan",
    IR: "Iran",
    HU: "Hungary",
    CZ: "Czech Republic",
  }
  if (!countryCode) return "Unknown"
  return countryNames[countryCode.toUpperCase()] || countryCode
}

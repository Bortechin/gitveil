export type Language = "en" | "tr";

export const translations = {
  en: {
    appName: "Gitveil",
    tagline: "Scan before you push.",
    subTagline: "Catch what shouldn't leave your machine.",
    privacyBadge: "Your code stays on your machine. Reports are processed locally in your browser.",
    uploadTitle: "Drop your Gitveil report here",
    uploadSubtitle: "Select or drag & drop gitveil-report.json generated via CLI",
    uploadButton: "Browse JSON File",
    loadSample: "Load Sample Report",
    invalidReport: "This doesn't appear to be a valid Gitveil report.",
    clearReport: "Upload New Report",
    exportReport: "Export Filtered JSON",
    exportMarkdown: "Export Markdown Summary",
    howRiskCalculated: "How is risk calculated?",
    riskExplanation:
      "Gitveil calculates risk deterministically from 0 (Clean) to 100 (Critical) based on finding severities, finding counts, and whether findings exist in staged commits. A single critical finding (e.g. private key or live payment token) escalates the score to critical tier (>=75). This score is an explainable heuristic to prioritize review, not an absolute guarantee.",
    riskScore: "Risk Score",
    riskLevel: "Risk Level",
    riskLevels: {
      clean: "Clean",
      low: "Low",
      moderate: "Moderate",
      high: "High",
      critical: "Critical"
    },
    metrics: {
      totalFindings: "Total Findings",
      critical: "Critical",
      high: "High",
      medium: "Medium",
      low: "Low",
      filesScanned: "Files Scanned",
      filesIgnored: "Files Ignored",
      duration: "Duration"
    },
    filter: {
      searchPlaceholder: "Filter by file, rule, or message...",
      allSeverities: "All Severities",
      allCategories: "All Categories",
      showing: "Showing",
      of: "of",
      findings: "findings",
      noMatches: "No findings match the selected filters."
    },
    finding: {
      location: "Location",
      rule: "Rule",
      category: "Category",
      redactedValue: "Redacted Value",
      whyItMatters: "Why This Matters",
      remediation: "Remediation",
      rotationNotice:
        "If this credential has already been pushed to a remote repository, revoke or rotate it immediately. Deleting it from current files does not purge it from Git history.",
      copyFingerprint: "Copy Fingerprint",
      copied: "Copied!"
    },
    categories: {
      secret: "Secret Key",
      token: "API Token",
      "private-key": "Private Key",
      credential: "Cloud Credential",
      env: "Environment File",
      password: "Password",
      "personal-data": "Personal Data",
      path: "Local Path",
      config: "Configuration"
    }
  },
  tr: {
    appName: "Gitveil",
    tagline: "Push etmeden önce tara.",
    subTagline: "Makinenizden çıkmaması gerekenleri yakalayın.",
    privacyBadge: "Kodunuz makinenizde kalır. Raporlar tamamen tarayıcınızda yerel işlenir.",
    uploadTitle: "Gitveil raporunu buraya bırakın",
    uploadSubtitle: "CLI ile oluşturulan gitveil-report.json dosyasını seçin veya sürükleyip bırakın",
    uploadButton: "JSON Dosyası Seç",
    loadSample: "Örnek Raporu Yükle",
    invalidReport: "Bu geçerli bir Gitveil raporu gibi görünmüyor.",
    clearReport: "Yeni Rapor Yükle",
    exportReport: "Filtrelenmiş JSON İndir",
    exportMarkdown: "Markdown Özeti İndir",
    howRiskCalculated: "Risk skoru nasıl hesaplanır?",
    riskExplanation:
      "Gitveil risk skorunu bulguların ciddiyetine, sayısına ve staged durumuna göre 0 (Temiz) ile 100 (Kritik) arasında deterministik olarak hesaplar. Tek bir kritik bulgu (örneğin private key veya canlı API secret) skoru doğrudan kritik seviyeye (>=75) yükseltir. Bu skor bir kesinlik iddiası değil, önceliklendirme rehberidir.",
    riskScore: "Risk Skoru",
    riskLevel: "Risk Seviyesi",
    riskLevels: {
      clean: "Temiz",
      low: "Düşük",
      moderate: "Orta",
      high: "Yüksek",
      critical: "Kritik"
    },
    metrics: {
      totalFindings: "Toplam Bulgu",
      critical: "Kritik",
      high: "Yüksek",
      medium: "Orta",
      low: "Düşük",
      filesScanned: "Taranan Dosya",
      filesIgnored: "Atlanan Dosya",
      duration: "Süre"
    },
    filter: {
      searchPlaceholder: "Dosya, kural veya mesaja göre filtrele...",
      allSeverities: "Tüm Seviyeler",
      allCategories: "Tüm Kategoriler",
      showing: "Gösterilen:",
      of: "/",
      findings: "bulgu",
      noMatches: "Seçili filtrelere uygun bulgu bulunamadı."
    },
    finding: {
      location: "Konum",
      rule: "Kural",
      category: "Kategori",
      redactedValue: "Maskelenmiş Değer",
      whyItMatters: "Neden Önemli?",
      remediation: "Çözüm ve İyileştirme",
      rotationNotice:
        "Eğer bu credential daha önce uzak bir repository'ye push edildiyse derhal revoke edin ve rotate edin. Dosyadan silmek Git geçmişindeki kaydı temizlemez.",
      copyFingerprint: "Fingerprint Kopyala",
      copied: "Kopyalandı!"
    },
    categories: {
      secret: "Secret Key",
      token: "API Token",
      "private-key": "Private Key",
      credential: "Cloud Credential",
      env: "Çevre Dosyası",
      password: "Şifre",
      "personal-data": "Kişisel Veri",
      path: "Yerel Dizin",
      config: "Yapılandırma"
    }
  }
};

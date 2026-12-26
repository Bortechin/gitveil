# gitveil

[English](README.md) · **Türkçe**

[![CI](https://github.com/Bortechin/gitveil/actions/workflows/ci.yml/badge.svg)](https://github.com/Bortechin/gitveil/actions/workflows/ci.yml)

API anahtarın, parolan ya da özel dosyan yanlışlıkla commit'e girmeden seni durdurur. Kendi bilgisayarında çalışır, hiçbir yere bir şey göndermez.

<p align="center">
  <img src="docs/blocked-commit.svg" width="760" alt="gitveil'in durdurduğu bir commit: src/ai.ts içinde bir OpenAI anahtarı ve takip edilen bir .env dosyası bulundu.">
</p>

## Dene

[Node.js](https://nodejs.org) 20 ya da üstü ve Git gerekiyor. Projenin klasöründe terminal aç:

```bash
npx -y github:Bortechin/gitveil scan
```

## Her commit'i korusun

```bash
npx -y github:Bortechin/gitveil install
```

Tarayıcıyı o projenin `.git` klasörüne kopyalar ve commit öncesi çalışacak şekilde ayarlar. Sonrasında her commit internetsiz taranır, commit sırasında hiçbir şey indirilmez. Husky dahil, önceden kurduğun kancalar çalışmaya devam eder. Vazgeçersen:

```bash
npx -y github:Bortechin/gitveil uninstall
```

> npm 12, doğrudan GitHub'dan gelen paketleri engelliyor. `EALLOWGIT` hatası görürsen şöyle yaz: `npx -y --allow-git=all github:Bortechin/gitveil scan`

## Neleri yakalar?

| Önem | Örnekler |
| :--- | :--- |
| Kritik | Özel anahtarlar, GitHub token'ları, canlı Stripe anahtarları |
| Yüksek | OpenAI, Anthropic, Google, AWS ve Slack anahtarları, koda yazılmış parolalar, bearer token'lar, rastgele görünen gizli değerler, `credentials.json` gibi dosyalar |
| Orta | `.env` dosyaları, JSON Web Token'lar |
| Düşük | Kişisel e-posta adresleri, bilgisayarındaki kullanıcı adını gösteren yollar |

Bulunan değerler hiçbir çıktıda açık yazılmaz. Commit **yüksek** ve üstünde durur; değiştirmek için `install --fail-on medium`. 16 kuralın tamamı: [docs/rules.md](docs/rules.md).

## İşine yarayacak komutlar

| Komut | Ne yapar? |
| :--- | :--- |
| `scan --staged` | Yalnız commit'leyeceklerine bakar |
| `scan --verbose` | Her bulgunun parmak izini ve nasıl düzelteceğini de yazar |
| `scan --json`, `scan --format sarif` | Başka araçlar ve GitHub kod taraması için rapor verir |
| `explain private-key` | Bir kuralın neden önemli olduğunu anlatır |
| `allow <parmak-izi>` | Yanlış alarmı bir daha göstermez |
| `baseline` | Bugün bulunanları kabul eder, yalnız yenileri söyler |

Ayarlar `gitveil.config.json` ve `.gitveilignore` içinde: [docs/configuration.md](docs/configuration.md). GitHub Actions: [docs/ci.md](docs/ci.md).

## Aklında olsun

Hiçbir tarayıcı her şeyi bulamaz. Anahtarın çoktan GitHub'a gittiyse koddan silmek yetmez, onu aldığın sitede iptal et.

[Sorun bildir](https://github.com/Bortechin/gitveil/issues) · [Katkıda bulun](CONTRIBUTING.md) · [MIT lisansı](LICENSE)

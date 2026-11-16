# GitHub সেটআপ (বাংলা)

**অবস্থা: সম্পন্ন ✅** — কোড প্রাইভেট রিপোজিটরিতে আপলোড করা হয়েছে।

| বিষয় | মান |
| --- | --- |
| রিপোজিটরি | `https://github.com/jubyarmolla87-dev/FIWFH` |
| দৃশ্যমানতা | **Private** |
| ডিফল্ট ব্রাঞ্চ | `main` |
| ব্রাঞ্চ | `main` ও `fiwfh-visual-redesign` (দুটোই একই কমিটে) |
| সর্বশেষ কমিট | `5559f56` — Visual redesign |

লক্ষ্য: প্রাইভেট রিপোজিটরিতে কোড রাখা, যাতে Cloudflare Pages সেখান থেকে সাইট
বানাতে পারে এবং ইতিহাসের ব্যাকআপ থাকে।

---

## ১. এই মেশিনে যা সেট করা আছে

- **Git Credential Manager** — টোকেন Windows Credential Manager-এ এনক্রিপ্ট করা
  অবস্থায় আছে। `git push` / `git pull` করতে আর টোকেন লিখতে হবে না।
- **`GH_TOKEN`** — ব্যবহারকারীর environment variable-এ সেট করা, যাতে GitHub API
  (issue, release, রিপো রিপোর্ট) স্ক্রিপ্ট থেকে ব্যবহার করা যায়।
- `.git/config`-এ **কোনো টোকেন নেই** — শুধু পরিষ্কার URL:
  `https://github.com/jubyarmolla87-dev/FIWFH.git`

> টোকেন কখনো `docs/`, `src/` বা কোনো কমিট করা ফাইলে রাখবেন না।

---

## ২. ভবিষ্যতে পরিবর্তন পুশ করা

```powershell
cd "D:\OC Ai agent all file\FIWFH all files"
$env:Path = "C:\Program Files\Git\cmd;" + $env:Path

git status                 # কী বদলেছে দেখুন
git add -A
git commit -m "কী বদলালো সংক্ষেপে"
git push
```

কোনো ব্রাঞ্চে কাজ করলে:

```powershell
git checkout fiwfh-visual-redesign
git push -u origin fiwfh-visual-redesign
```

নতুন ব্রাঞ্চ প্রথমবার পুশ করতে `-u` লাগে; পরে শুধু `git push`।

---

## ৩. টোকেন (Personal Access Token)

বর্তমান টোকেনটি **classic PAT** এবং খুব চওড়া অনুমতি নিয়ে তৈরি
(`repo`, `workflow`, `admin:org`, `delete_repo` ইত্যাদি)। এটি কাজ করে, কিন্তু
সর্বোচ্চ অনুমতি — তাই ভবিষ্যতে বদলে ফেলা ভালো।

নিরাপদ বিকল্প — **fine-grained token**:

1. https://github.com/settings/tokens?type=beta → **Generate new token**
2. Repository access → **Only select repositories** → `FIWFH`
3. Permissions:
   - Contents: **Read and write** (push/pull)
   - Metadata: Read (স্বয়ংক্রিয়)
   - Issues / Pull requests: Read and write (দরকার হলে)
   - Actions: Read (ওয়ার্কফ্লো দেখতে)
   - Pages: Read and write (GitHub Pages ব্যবহার করলে)
4. মেয়াদ (expiry) দিন — ৯০ দিন যথেষ্ট
5. নতুন টোকেন দিয়ে পুরনোটা **Revoke** করুন

নতুন টোকেন বসাতে:

```powershell
# Windows Credential Manager থেকে পুরনোটা মুছুন
cmdkey /delete:git:https://github.com

# নতুনটা সেট করুন
setx GH_TOKEN "নতুন_টোকেন"
```

তারপর `git push` করলে Git Credential Manager নতুন টোকেন চাইবে।

> **কেন এখনই বদলাবেন:** টোকেনটি চ্যাটে প্লেইন টেক্সটে লেখা হয়েছে। চ্যাট লগ
> কারো হাতে গেলে সে আপনার সব রিপোতে পূর্ণ প্রবেশ পাবে। কাজ শেষ হলে রিভোক করে
> নতুন টোকেন নেওয়াই নিরাপদ।

---

## ৪. যা কখনো পুশ করবেন না

`.gitignore` ইতিমধ্যে এগুলো বাদ দেয়:

- `node_modules/`
- `dist/`
- `.cache/` (ডাউনলোড করা আসল ছবি)
- `.env` (আসল গোপন তথ্য)
- `.astro/`

কোনো token, পাসওয়ার্ড বা API key কোডে লিখবেন না।

---

## ৫. রিপোজিটরি সেটিংস

GitHub-এ **Settings**-এ গিয়ে যেগুলো নিশ্চিত করবেন:

- **General → Danger Zone**: রিপো Private আছে ✔
- **Branches**: `main` protected করার দরকার নেই (একক মালিকের প্রজেক্ট)
- **Actions → General**: Workflow permissions = "Read repository contents"
  (ডিফল্টই ঠিক আছে)

---

## ৬. দৈনিক রিবিল্ডের সিক্রেট

GitHub-এ: **Settings → Secrets and variables → Actions → New repository secret**

- নাম: `CF_PAGES_DEPLOY_HOOK_URL`
- মান: Cloudflare Pages-এ তৈরি করা Deploy Hook URL

এটি ছাড়া `.github/workflows/daily-rebuild.yml` কিছুই করবে না (নিরাপভাবে
স্কিপ করবে), তাই সাইট ভাঙবে না।

---

## ৭. যাচাই

```powershell
$env:Path = "C:\Program Files\Git\cmd;" + $env:Path
cd "D:\OC Ai agent all file\FIWFH all files"
git remote -v            # origin → github.com/jubyarmolla87-dev/FIWFH.git
git status -sb           # ## main...origin/main  (ahead/behind থাকা যাবে না)
git log --oneline -3
```

ব্রাউজারে `https://github.com/jubyarmolla87-dev/FIWFH` খুলে দেখুন:
- উপরে **Private** লেখা আছে;
- `main` ব্রাঞ্চে ফাইলগুলো দেখা যাচ্ছে;
- **Actions** ট্যাবে "Daily rebuild" ওয়ার্কফ্লো আছে;
- `docs/screenshots/`-এ ১৯৮টি স্ক্রিনশট আছে।

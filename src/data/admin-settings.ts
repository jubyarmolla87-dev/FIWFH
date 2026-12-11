/**
 * Site settings edited through the owner admin panel (/admin/).
 *
 * This file is written by the admin API (`src/lib/admin/settings-validation.mjs`)
 * whenever the owner saves settings, and committed to Git like any other change.
 * Editing it by hand in the same format also works. Empty announcement text hides
 * the homepage banner; a null community URL renders no Join button for that channel.
 */
export interface AdminSettings {
  announcementEn: string;
  announcementBn: string;
  communityUrls: {
    telegram: string | null;
    whatsapp: string | null;
    whatsappCommunity: string | null;
    telegramGroup: string | null;
  };
}

export const ADMIN_SETTINGS: AdminSettings = {
  announcementEn: "",
  announcementBn: "",
  communityUrls: {
    telegram: "https://t.me/fiwfhofficial",
    whatsapp: "https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z",
    whatsappCommunity: "https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3",
    telegramGroup: "https://t.me/+VO3bXku2SJVkYTll",
  },
} as const;

// Full legal texts. The English text is the official version.
export const LEGAL_DATE = '9 December 2026';

type Doc = { title: string; sections: { h: string; p: string }[] };

export const LEGAL: Record<'privacy' | 'terms' | 'health', Doc> = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        h: 'Summary',
        p: 'Kadam is a habit tracker made by DataPips. It has no account, no ads, no analytics and no tracking. The app does not have permission to use the internet, so it cannot send your data anywhere. Everything you enter stays on your phone.',
      },
      {
        h: 'Information stored on your phone',
        p: 'Kadam stores the habits you create, your daily check-ins and history, your tasks, your reminder times and your app settings (such as language, country and theme). This information is saved only in the app’s private storage on your device. DataPips does not receive, see or store any of it. Your phone’s region is read on your device only to suggest your country, which you can change at any time; the country only decides which food ideas and examples you see.',
      },
      {
        h: 'Information we collect',
        p: 'We do not collect any personal information. We do not collect your name, email, location, contacts, photos, device identifiers or usage data. Kadam contains no advertising or analytics tools.',
      },
      {
        h: 'Reminders',
        p: 'Reminders are local notifications that your phone schedules and shows by itself. No server is involved. You can turn notifications off at any time in Kadam or in your phone settings.',
      },
      {
        h: 'Backups',
        p: 'If you choose “Save backup file”, Kadam creates a file with your data and opens your phone’s share menu. You decide where that file goes (for example Google Drive, email or WhatsApp), and that service’s own privacy policy applies to it. If you choose a folder for the weekly backup file, Kadam saves a backup file in that folder on your phone once a week and keeps only the newest few; you can stop this at any time. Progress reports (PDF) are made on your phone and shared only where you choose. If Android backup is turned on in your phone settings, Android may also back up Kadam’s data to your own Google account. This is handled by Google under Google’s privacy policy; DataPips cannot access it.',
      },
      {
        h: 'Deleting your data',
        p: 'You can delete everything at any time with Settings → Delete all data. Uninstalling the app also removes all of its data from your phone.',
      },
      {
        h: 'Children',
        p: 'Kadam is meant for people aged 13 and over. Because we collect no personal information, we do not knowingly collect information from anyone, including children.',
      },
      {
        h: 'Changes to this policy',
        p: 'If this policy changes, the new version will be shown in the app and on our website with a new date.',
      },
      {
        h: 'Contact',
        p: 'DataPips · datapips.app@gmail.com · datapips.net',
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    sections: [
      {
        h: 'Using Kadam',
        p: 'Kadam is a free app that helps you track habits, tasks and simple wellness routines. You may use it for your own personal purposes.',
      },
      {
        h: 'Not medical advice',
        p: 'Kadam offers general wellness habits only. It is not a medical device and does not provide medical advice, diagnosis or treatment. Always talk to a qualified doctor about any health concern and before making major changes to your diet, exercise, sleep or medicines.',
      },
      {
        h: 'Your data',
        p: 'Your data stays on your phone. You are responsible for keeping a backup if you want to move to a new phone or protect against loss. DataPips cannot recover data that was deleted or lost with a device.',
      },
      {
        h: 'No warranty',
        p: 'Kadam is provided “as is”, without warranties of any kind. We work hard to make reminders and statistics reliable, but we cannot guarantee that the app will always be free of errors or that every notification will arrive on time, because phones may limit background activity.',
      },
      {
        h: 'Limitation of liability',
        p: 'To the extent allowed by law, DataPips is not liable for any loss or damage arising from the use of Kadam.',
      },
      {
        h: 'Changes',
        p: 'We may update the app and these terms. The latest version is always available in the app.',
      },
      {
        h: 'Contact',
        p: 'DataPips · datapips.app@gmail.com · datapips.net',
      },
    ],
  },
  health: {
    title: 'Health note',
    sections: [
      {
        h: 'General wellness only',
        p: 'The habits and challenges in Kadam, including the men’s health, calm mind and healthy eating sections, are general lifestyle suggestions such as sleeping well, staying active, getting sunlight, drinking water and eating less sugar. They are not medical advice and they do not diagnose, treat, cure or prevent any disease or condition.',
      },
      {
        h: 'Talk to a doctor',
        p: 'Speak with a qualified doctor before starting a new exercise plan, changing your diet, or if you have any health condition, take medicines, are pregnant, or have concerns about your hormones, sleep, mood or weight. If you feel unwell, stop and get medical help.',
      },
      {
        h: 'Breathing and meditation',
        p: 'Breathing exercises should feel comfortable. If you feel dizzy or short of breath, stop and breathe normally. Do not use the breathing or meditation tools while driving or doing anything that needs your full attention.',
      },
      {
        h: 'Mental health',
        p: 'Kadam is not a substitute for professional mental health care. If you are struggling, please reach out to a doctor, a mental health professional or someone you trust. In an emergency, contact your local emergency number.',
      },
    ],
  },
};

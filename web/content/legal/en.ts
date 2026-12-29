import type { LegalTexts } from "@/lib/legal";

/** Legal documents in English. */
export const en: LegalTexts = {
  privacy: {
    title: "Privacy Policy",
    description: "What data Vada receives and what happens to it.",
    date: "Effective from 30 December 2026.",
    intro:
      "Vada has no ads. The Mac app has no analytics either. Without an account, your bookmarks stay on your device. If you sign in, we store your bookmarks and what we need to let you sign in.",
    sections: [
      {
        heading: "Your bookmarks",
        paragraphs: [
          "Without an account, your bookmarks stay on your computer or in your browser and we do not receive them. With an account, we store them on our server so that you can open them on any device:",
        ],
        items: [
          "the address and the title of each page, its folder and the time you added it;",
          "the names of your folders and their order in the tree.",
        ],
        notes: [
          "Only you see your bookmarks in Vada. They are not end-to-end encrypted, so do not save addresses that contain passwords or secret keys.",
          "When you delete a bookmark or a folder, we delete its record from the database. The app sends the deletion at the next connection.",
        ],
      },
      {
        heading: "Your account",
        paragraphs: [
          "One Plotno account works for all our services. It is kept by [account.plotno.by](https://account.plotno.by).",
        ],
        items: [
          "We store your name, your email and a hash of your password. We do not store the password itself.",
          "For each sign-in we store its time, the IP address and the details of the browser.",
          "Emails that confirm your address or reset your password are sent through Resend. It receives your email address and the text of the email. See its [privacy policy](https://resend.com/legal/privacy-policy).",
        ],
      },
      {
        heading: "The Mac app",
        items: [
          "The app reads the address and the title of the open page only when you press the shortcut or choose to save the page in the menu. It saves them in a file on your computer.",
          "If you are signed in, the app sends its bookmarks and folders to our server and receives the changes you made on other devices. After you sign out, the bookmarks stay on the computer, and new ones are not sent.",
          "In Safari and Chromium browsers it asks macOS for the Automation permission. In other browsers it asks for the Accessibility permission, copies the address through the clipboard and then puts back what was there.",
          "The key that keeps you signed in is in the macOS keychain. The settings are in a file on your computer.",
          "At the start and at regular intervals, the app asks GitHub whether there is a new version and downloads it from there when you agree. GitHub receives your IP address and handles it under its [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).",
        ],
      },
      {
        heading: "Cookies and the site",
        items: [
          "We set cookies only for signing in and for the language. The sign-in cookies work on all plotno.by sites, so you sign in once. When you sign out, they are deleted. One more cookie remembers the language for a year. All plotno.by sites share it. If you are signed in, the language is also kept in your account.",
          "In a browser, Vada keeps your bookmarks and folders on your device, and your name and email if you are signed in, so that it works offline. When you sign out, all of this is deleted. Without an account, you can delete the data in the settings of Vada.",
          "The local storage of your browser keeps a mark that you have closed the message about cookies.",
          "To know how many people visit the site and download the apps, we count page visits and clicks on the download buttons. Umami does this on our server. It stores the address of the page, the site that you came from, your browser, system, device type, screen size, language, country, region and city. The location comes from your IP address, and the IP address itself is not stored. Umami recognizes repeated visits by a code that it computes from the IP address and the data about the browser. The code changes once a month. Your bookmarks do not get into the statistics.",
          "The website is served through our server in Russia. It passes encrypted requests to the main server and sees your IP address, but not the contents of the requests.",
        ],
      },
      {
        heading: "Deleting your data",
        paragraphs: [
          "You can delete bookmarks and folders yourself. The bookmarks of the Mac app are in the folder ~/Library/Application Support/by.plotno.vada: delete it to remove them from the computer. Bookmarks in a browser are deleted in the settings of Vada or when you sign out. There is no button that deletes the account yet: [write to us](https://github.com/rus-inozemtsev/vada/issues) and we will delete it with all its data.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Write to us through [GitHub issues](https://github.com/rus-inozemtsev/vada/issues). Issues are public, so do not put your email or your bookmarks there: say what you need, and we will agree on how to continue in private.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "If the way we handle data changes, we will update this page and the date at the top.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    description: "The rules for using Vada and its Mac app.",
    date: "Effective from 24 December 2026.",
    intro:
      "These terms cover this site, the Vada service and the Mac app. By using them, you agree to these terms.",
    sections: [
      {
        heading: "The service and its code",
        paragraphs: [
          "All features of Vada are free. A Plotno account has 500 MB of storage for all products together, and you can get more space with a [plan](https://plotno.by/pricing). The source code of Vada is public in [our GitHub account](https://github.com/rus-inozemtsev) under the [PolyForm Strict License 1.0.0](https://polyformproject.org/licenses/strict/1.0.0) with [additional permissions](https://github.com/rus-inozemtsev/vada/blob/main/ADDITIONAL-PERMISSIONS.md). These terms do not limit the rights that the license gives you.",
        ],
      },
      {
        heading: "Your account",
        items: [
          "Vada works without an account. You need a Plotno account to have the same bookmarks on all your devices. Without it, the bookmarks are only on your device, and the browser may erase them. Give an email that you can open: we send the confirmation there.",
          "Keep your password secret. You are responsible for what is done under your account.",
        ],
      },
      {
        heading: "Your bookmarks",
        items: [
          "Your bookmarks stay yours. You allow us to store them and show them to you on your devices.",
          "Do not use Vada to break the law or to disrupt the service.",
          "We may close an account that breaks these rules.",
          "We do not promise to store bookmarks forever. Keep your own copy of what matters to you.",
          "What data we store is described in the [Privacy Policy](/legal/privacy).",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "The site, the service and the app are provided “as is”. We do not guarantee that they will work without errors and interruptions. To the extent permitted by law, we are not liable for losses caused by using them.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "We may change the site, the service, the app and these terms, or stop the service. We will publish new terms on this page and update the date at the top.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Write to us through [GitHub issues](https://github.com/rus-inozemtsev/vada/issues). Issues are public, so do not put personal data there.",
        ],
      },
    ],
  },
};

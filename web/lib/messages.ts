import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";

/** Texts of the bookmark manager. */
interface ManagerMessages {
  about: string;
  account: string;
  add: string;
  addBookmark: string;
  address: string;
  all: string;
  cancel: string;
  deleted: string;
  clearSearch: string;
  emptyFolder: string;
  emptyHint: string;
  notFound: string;
  edit: string;
  exists: string;
  failed: string;
  folder: string;
  folders: string;
  invalidUrl: string;
  /** Descriptions of the keys. */
  keys: {
    close: string;
    done: string;
    move: string;
    open: string;
    search: string;
    switchList: string;
  };
  loading: string;
  more: string;
  name: string;
  newFolder: string;
  noFolder: string;
  parent: string;
  remove: string;
  save: string;
  search: string;
  shortcuts: string;
  signOut: string;
  subfolder: string;
  topLevel: string;
  undo: string;
}

/** Advantage on the landing page. */
interface Feature {
  illustration: IllustrationName;
  title: string;
  text: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  start: string;
  signIn: string;
  openBookmarks: string;
  download: string;
  docs: string;
  languages: string;
  /** Bookmarks in the picture of the app. */
  preview: { title: string; details: string }[];
  /** Texts of the page for an address that does not exist. */
  notFound: { title: string; text: string; home: string };
  /** Texts of the message about cookies. */
  cookies: { title: string; text: string; more: string; close: string };
  /** Advantages that all products share. */
  commonFeatures: Feature[];
  /** The most prominent advantage. */
  mainFeature: Feature;
  /** Other advantages of the product. */
  ownFeatures: Feature[];
  manager: ManagerMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Vada — менеджар закладак",
    description:
      "Адны закладкі для ўсіх браўзераў, акаўнтаў і прылад. З дрэвам папак, пошукам і кіраваннем з клавіятуры.",
    headline: "Адны закладкі для ўсіх браўзераў і\u00a0акаўнтаў",
    lead: "Праца ў адным браўзеры, асабістае ў другім, яшчэ тры профілі ў трэцім. Закладкі ў Vada агульныя для ўсіх і заўсёды пад рукой.",
    start: "Пачаць",
    signIn: "Увайсці",
    openBookmarks: "Адкрыць закладкі",
    download: "Спампаваць для Mac",
    docs: "Дакументацыя",
    languages: "Мова",
    preview: [
      { title: "Лён — Вікіпедыя", details: "be.wikipedia.org · Арнаменты" },
      { title: "Bun Documentation", details: "bun.com · Праца" },
      { title: "OpenStreetMap", details: "openstreetmap.org" },
      { title: "MDN Web Docs", details: "developer.mozilla.org · Праца" },
    ],
    notFound: {
      title: "Старонка не знойдзена",
      text: "Такога адраса ў Vada няма. Праверце яго або пачніце з галоўнай.",
      home: "На галоўную",
    },
    cookies: {
      title: "Паведамленне пра cookie",
      text: "Мы ставім cookie толькі для ўваходу. Рэкламы і аналітыкі ў нас няма.",
      more: "Падрабязней",
      close: "Зразумела",
    },
    commonFeatures: [
      {
        illustration: "code",
        title: "Адкрыты код",
        text: "Код праграмы і сэрвісу ляжыць на GitHub па ліцэнзіі Apache 2.0.",
      },
      {
        illustration: "keyboard",
        title: "Усё з клавіятуры",
        text: "На Mac націсніце ⌃⌥⌘L, і старонка ўжо ў закладках. Шукаць, адкрываць і раскладаць па папках таксама можна без мышы, а ўсе клавішы пакажа «?».",
      },
      {
        illustration: "light",
        title: "Мала важыць",
        text: "Праграма для Mac спампоўваецца адным файлам, меншым за 5 МБ.",
      },
      {
        illustration: "fast",
        title: "Працуе імгненна",
        text: "Пошук у праграме для Mac па 10 000 закладак займае менш за 0,1 секунды.",
      },
    ],
    mainFeature: {
      illustration: "browsers",
      title: "Любы браўзер, любы акаўнт",
      text: "Закладкі жывуць у Vada, а не ў профілі браўзера. Перайшлі ў іншы, і нічога не згубілася.",
    },
    ownFeatures: [
      {
        illustration: "computer",
        title: "Без інтэрнэту і рэгістрацыі",
        text: "Праграма для Mac захоўвае закладкі на вашым камп’ютары. Захоўваць, шукаць і правіць іх можна без сеткі і без акаўнта.",
      },
      {
        illustration: "devices",
        title: "На ўсіх прыладах",
        text: "З акаўнтам тыя ж закладкі адкрываюцца на сайце з тэлефона, планшэта і любога камп’ютара.",
      },
      {
        illustration: "search",
        title: "Лёгка знайсці",
        text: "Папкі ўнутры папак і пошук па назве і адрасе.",
      },
    ],
    manager: {
      about: "Пра Vada",
      account: "Акаўнт",
      add: "Стварыць",
      addBookmark: "Новая закладка",
      address: "Адрас",
      all: "Усе закладкі",
      cancel: "Скасаваць",
      deleted: "Выдалена",
      clearSearch: "Ачысціць пошук",
      emptyFolder:
        "Тут пакуль пуста. Стварыце закладку або перацягніце яе сюды.",
      emptyHint: "Тут будуць вашы закладкі.",
      notFound: "Нічога не знайшлося",
      edit: "Змяніць",
      exists: "Такая закладка ўжо ёсць.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      folder: "Папка",
      folders: "Папкі",
      invalidUrl: "Праверце адрас: ён павінен пачынацца з http або https.",
      keys: {
        close: "Ачысціць пошук або закрыць акно",
        done: "Гатова",
        move: "Рухацца па спісе",
        open: "Адкрыць",
        search: "Пошук",
        switchList: "Перайсці да папак або закладак",
      },
      loading: "Загрузка…",
      more: "Паказаць яшчэ",
      name: "Назва",
      newFolder: "Новая папка",
      noFolder: "Без папкі",
      parent: "Унутры папкі",
      remove: "Выдаліць",
      save: "Захаваць",
      search: "Пошук па ўсіх закладках",
      shortcuts: "Клавішы",
      signOut: "Выйсці",
      subfolder: "Папка ўнутры",
      topLevel: "На верхнім узроўні",
      undo: "Вярнуць",
    },
  },
  ru: {
    title: "Vada — менеджер закладок",
    description:
      "Одни закладки для всех браузеров, аккаунтов и устройств. С деревом папок, поиском и управлением с клавиатуры.",
    headline: "Одни закладки для всех браузеров и\u00a0аккаунтов",
    lead: "Работа в одном браузере, личное в другом, ещё три профиля в третьем. Закладки в Vada общие для всех и всегда под рукой.",
    start: "Начать",
    signIn: "Войти",
    openBookmarks: "Открыть закладки",
    download: "Скачать для Mac",
    docs: "Документация",
    languages: "Язык",
    preview: [
      { title: "Лён — Википедия", details: "ru.wikipedia.org · Орнаменты" },
      { title: "Bun Documentation", details: "bun.com · Работа" },
      { title: "OpenStreetMap", details: "openstreetmap.org" },
      { title: "MDN Web Docs", details: "developer.mozilla.org · Работа" },
    ],
    notFound: {
      title: "Страница не найдена",
      text: "Такого адреса в Vada нет. Проверьте его или начните с главной.",
      home: "На главную",
    },
    cookies: {
      title: "Сообщение о cookie",
      text: "Мы ставим cookie только для входа. Рекламы и аналитики у нас нет.",
      more: "Подробнее",
      close: "Понятно",
    },
    commonFeatures: [
      {
        illustration: "code",
        title: "Открытый код",
        text: "Код приложения и сервиса лежит на GitHub по лицензии Apache 2.0.",
      },
      {
        illustration: "keyboard",
        title: "Всё с клавиатуры",
        text: "На Mac нажмите ⌃⌥⌘L, и страница уже в закладках. Искать, открывать и раскладывать по папкам тоже можно без мыши, а все клавиши покажет «?».",
      },
      {
        illustration: "light",
        title: "Мало весит",
        text: "Приложение для Mac скачивается одним файлом меньше 5 МБ.",
      },
      {
        illustration: "fast",
        title: "Работает мгновенно",
        text: "Поиск в приложении для Mac по 10 000 закладок занимает меньше 0,1 секунды.",
      },
    ],
    mainFeature: {
      illustration: "browsers",
      title: "Любой браузер, любой аккаунт",
      text: "Закладки живут в Vada, а не в профиле браузера. Перешли в другой, и ничего не потерялось.",
    },
    ownFeatures: [
      {
        illustration: "computer",
        title: "Без интернета и регистрации",
        text: "Приложение для Mac хранит закладки на вашем компьютере. Сохранять, искать и править их можно без сети и без аккаунта.",
      },
      {
        illustration: "devices",
        title: "На всех устройствах",
        text: "С аккаунтом те же закладки открываются на сайте с телефона, планшета и любого компьютера.",
      },
      {
        illustration: "search",
        title: "Легко найти",
        text: "Папки внутри папок и поиск по названию и адресу.",
      },
    ],
    manager: {
      about: "О Vada",
      account: "Аккаунт",
      add: "Создать",
      addBookmark: "Новая закладка",
      address: "Адрес",
      all: "Все закладки",
      cancel: "Отмена",
      deleted: "Удалено",
      clearSearch: "Очистить поиск",
      emptyFolder:
        "Здесь пока пусто. Создайте закладку или перетащите её сюда.",
      emptyHint: "Здесь будут ваши закладки.",
      notFound: "Ничего не нашлось",
      edit: "Изменить",
      exists: "Такая закладка уже есть.",
      failed: "Не получилось. Попробуйте ещё раз.",
      folder: "Папка",
      folders: "Папки",
      invalidUrl: "Проверьте адрес: он должен начинаться с http или https.",
      keys: {
        close: "Очистить поиск или закрыть окно",
        done: "Готово",
        move: "Двигаться по списку",
        open: "Открыть",
        search: "Поиск",
        switchList: "Перейти к папкам или закладкам",
      },
      loading: "Загрузка…",
      more: "Показать ещё",
      name: "Название",
      newFolder: "Новая папка",
      noFolder: "Без папки",
      parent: "Внутри папки",
      remove: "Удалить",
      save: "Сохранить",
      search: "Поиск по всем закладкам",
      shortcuts: "Клавиши",
      signOut: "Выйти",
      subfolder: "Папка внутри",
      topLevel: "На верхнем уровне",
      undo: "Вернуть",
    },
  },
  en: {
    title: "Vada — bookmark manager",
    description:
      "One set of bookmarks for all your browsers, accounts and devices. With nested folders, search and full keyboard control.",
    headline: "One set of bookmarks for every browser and\u00a0account",
    lead: "Work in one browser, personal in another, three more profiles in a third. Vada keeps one set of bookmarks for all of them, always at hand.",
    start: "Get started",
    signIn: "Sign in",
    openBookmarks: "Open bookmarks",
    download: "Download for Mac",
    docs: "Docs",
    languages: "Language",
    preview: [
      { title: "Linen — Wikipedia", details: "en.wikipedia.org · Ornaments" },
      { title: "Bun Documentation", details: "bun.com · Work" },
      { title: "OpenStreetMap", details: "openstreetmap.org" },
      { title: "MDN Web Docs", details: "developer.mozilla.org · Work" },
    ],
    notFound: {
      title: "Page not found",
      text: "There is no such address in Vada. Check it or start from the home page.",
      home: "Go to the home page",
    },
    cookies: {
      title: "Cookie notice",
      text: "We set cookies only for signing in. We have no ads and no analytics.",
      more: "Learn more",
      close: "Got it",
    },
    commonFeatures: [
      {
        illustration: "code",
        title: "Open source",
        text: "The code of the app and the service is on GitHub under the Apache 2.0 license.",
      },
      {
        illustration: "keyboard",
        title: "Keyboard friendly",
        text: "On a Mac, press ⌃⌥⌘L and the page is in your bookmarks. Search, open and sort into folders without a mouse too, and press “?” to see all the keys.",
      },
      {
        illustration: "light",
        title: "Lightweight",
        text: "The Mac app is a single download of less than 5 MB.",
      },
      {
        illustration: "fast",
        title: "Blazing fast",
        text: "In the Mac app, a search through 10,000 bookmarks takes less than 0.1 seconds.",
      },
    ],
    mainFeature: {
      illustration: "browsers",
      title: "Any browser, any account",
      text: "Bookmarks live in Vada, not in a browser profile. Switch to another one and nothing is lost.",
    },
    ownFeatures: [
      {
        illustration: "computer",
        title: "Offline, no sign-up",
        text: "The Mac app keeps your bookmarks on your computer. Save, search and edit them without a network or an account.",
      },
      {
        illustration: "devices",
        title: "On all your devices",
        text: "With an account, the same bookmarks open on the website from a phone, a tablet or any computer.",
      },
      {
        illustration: "search",
        title: "Easy to find",
        text: "Folders inside folders, and search by title and address.",
      },
    ],
    manager: {
      about: "About Vada",
      account: "Account",
      add: "Create",
      addBookmark: "New bookmark",
      address: "Address",
      all: "All bookmarks",
      cancel: "Cancel",
      deleted: "Deleted",
      clearSearch: "Clear the search",
      emptyFolder: "Nothing here yet. Create a bookmark or drag one here.",
      emptyHint: "Your bookmarks will be here.",
      notFound: "Nothing found",
      edit: "Edit",
      exists: "This bookmark already exists.",
      failed: "Something went wrong. Please try again.",
      folder: "Folder",
      folders: "Folders",
      invalidUrl: "Check the address: it has to start with http or https.",
      keys: {
        close: "Clear the search or close the window",
        done: "Done",
        move: "Move through the list",
        open: "Open",
        search: "Search",
        switchList: "Go to the folders or the bookmarks",
      },
      loading: "Loading…",
      more: "Show more",
      name: "Name",
      newFolder: "New folder",
      noFolder: "No folder",
      parent: "Inside folder",
      remove: "Delete",
      save: "Save",
      search: "Search all bookmarks",
      shortcuts: "Keys",
      signOut: "Sign out",
      subfolder: "Folder inside",
      topLevel: "At the top level",
      undo: "Undo",
    },
  },
};

/** Returns the text of an API error for the user. */
export function errorText(texts: ManagerMessages, code: string): string {
  switch (code) {
    case "invalid_url":
      return texts.invalidUrl;
    case "bookmark_exists":
      return texts.exists;
    default:
      return texts.failed;
  }
}

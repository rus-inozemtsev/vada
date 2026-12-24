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
  clearSearch: string;
  deleteBookmark: string;
  deleteBookmarkHint: string;
  deleteFolder: string;
  deleteFolderHint: string;
  emptyFolder: string;
  emptyFolderHint: string;
  emptyHint: string;
  emptyTitle: string;
  notFound: string;
  notFoundHint: string;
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
  languages: string;
  ornament: string;
  /** Texts of the message about cookies. */
  cookies: { title: string; text: string; more: string; close: string };
  features: { title: string; text: string }[];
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
    languages: "Мова",
    ornament: "Арнамент «Вада»: тры хвалі з чырвоных крыжыкаў",
    cookies: {
      title: "Паведамленне пра cookie",
      text: "Мы ставім cookie толькі для ўваходу. Рэкламы і аналітыкі ў нас няма.",
      more: "Падрабязней",
      close: "Зразумела",
    },
    features: [
      {
        title: "Любы браўзер, любы акаўнт",
        text: "Закладкі жывуць у Vada, а не ў профілі браўзера. Перайшлі ў іншы, і нічога не згубілася.",
      },
      {
        title: "Усё з клавіятуры",
        text: "На Mac націсніце ⌃⌥⌘L, і старонка ўжо ў закладках. У праграме і на сайце пошук, папкі і закладкі таксама працуюць без мышы.",
      },
      {
        title: "Без інтэрнэту і рэгістрацыі",
        text: "Праграма для Mac захоўвае закладкі на вашым камп’ютары. Захоўваць, шукаць і правіць іх можна без сеткі і без акаўнта.",
      },
      {
        title: "На ўсіх прыладах",
        text: "З акаўнтам тыя ж закладкі адкрываюцца на сайце з тэлефона, планшэта і любога камп’ютара.",
      },
      {
        title: "Лёгка знайсці",
        text: "Папкі ўнутры папак і пошук па назве і адрасе.",
      },
      {
        title: "Адкрыты код",
        text: "Код сэрвісу і праграмы адкрыты па ліцэнзіі Apache 2.0.",
      },
    ],
    manager: {
      about: "Пра Vada",
      account: "Акаўнт",
      add: "Дадаць",
      addBookmark: "Новая закладка",
      address: "Адрас",
      all: "Усе закладкі",
      cancel: "Скасаваць",
      clearSearch: "Ачысціць пошук",
      deleteBookmark: "Выдаліць закладку?",
      deleteBookmarkHint: "Вярнуць яе будзе нельга.",
      deleteFolder: "Выдаліць папку?",
      deleteFolderHint: "Закладкі і папкі з яе пяройдуць на ўзровень вышэй.",
      emptyFolder: "Тут пакуль пуста",
      emptyFolderHint: "Дадайце закладку або перацягніце яе сюды са спіса.",
      emptyHint:
        "Дадайце першую старонку ўручную або ўсталюйце праграму для Mac: яна захоўвае адкрытую старонку па ⌃⌥⌘L.",
      emptyTitle: "Тут будуць вашы закладкі",
      notFound: "Нічога не знайшлося",
      notFoundHint: "Паспрабуйце іншае слова з назвы або адраса.",
      edit: "Змяніць",
      exists: "Такая закладка ўжо ёсць.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      folder: "Папка",
      folders: "Папкі",
      invalidUrl: "Праверце адрас: ён павінен пачынацца з http або https.",
      keys: {
        close: "Закрыць акно",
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
    languages: "Язык",
    ornament: "Орнамент «Вада»: три волны из красных крестиков",
    cookies: {
      title: "Сообщение о cookie",
      text: "Мы ставим cookie только для входа. Рекламы и аналитики у нас нет.",
      more: "Подробнее",
      close: "Понятно",
    },
    features: [
      {
        title: "Любой браузер, любой аккаунт",
        text: "Закладки живут в Vada, а не в профиле браузера. Перешли в другой, и ничего не потерялось.",
      },
      {
        title: "Всё с клавиатуры",
        text: "На Mac нажмите ⌃⌥⌘L, и страница уже в закладках. В приложении и на сайте поиск, папки и закладки тоже работают без мыши.",
      },
      {
        title: "Без интернета и регистрации",
        text: "Приложение для Mac хранит закладки на вашем компьютере. Сохранять, искать и править их можно без сети и без аккаунта.",
      },
      {
        title: "На всех устройствах",
        text: "С аккаунтом те же закладки открываются на сайте с телефона, планшета и любого компьютера.",
      },
      {
        title: "Легко найти",
        text: "Папки внутри папок и поиск по названию и адресу.",
      },
      {
        title: "Открытый код",
        text: "Код сервиса и приложения открыт по лицензии Apache 2.0.",
      },
    ],
    manager: {
      about: "О Vada",
      account: "Аккаунт",
      add: "Добавить",
      addBookmark: "Новая закладка",
      address: "Адрес",
      all: "Все закладки",
      cancel: "Отмена",
      clearSearch: "Очистить поиск",
      deleteBookmark: "Удалить закладку?",
      deleteBookmarkHint: "Вернуть её будет нельзя.",
      deleteFolder: "Удалить папку?",
      deleteFolderHint: "Закладки и папки из неё перейдут на уровень выше.",
      emptyFolder: "Здесь пока пусто",
      emptyFolderHint: "Добавьте закладку или перетащите её сюда из списка.",
      emptyHint:
        "Добавьте первую страницу вручную или установите приложение для Mac: оно сохраняет открытую страницу по ⌃⌥⌘L.",
      emptyTitle: "Здесь будут ваши закладки",
      notFound: "Ничего не нашлось",
      notFoundHint: "Попробуйте другое слово из названия или адреса.",
      edit: "Изменить",
      exists: "Такая закладка уже есть.",
      failed: "Не получилось. Попробуйте ещё раз.",
      folder: "Папка",
      folders: "Папки",
      invalidUrl: "Проверьте адрес: он должен начинаться с http или https.",
      keys: {
        close: "Закрыть окно",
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
    languages: "Language",
    ornament: "The “Vada” ornament: three waves of red cross-stitches",
    cookies: {
      title: "Cookie notice",
      text: "We set cookies only for signing in. We have no ads and no analytics.",
      more: "Learn more",
      close: "Got it",
    },
    features: [
      {
        title: "Any browser, any account",
        text: "Bookmarks live in Vada, not in a browser profile. Switch to another one and nothing is lost.",
      },
      {
        title: "Keyboard friendly",
        text: "On a Mac, press ⌃⌥⌘L and the page is in your bookmarks. In the app and on the website, search, folders and bookmarks work without a mouse too.",
      },
      {
        title: "Offline, no sign-up",
        text: "The Mac app keeps your bookmarks on your computer. Save, search and edit them without a network or an account.",
      },
      {
        title: "On all your devices",
        text: "With an account, the same bookmarks open on the website from a phone, a tablet or any computer.",
      },
      {
        title: "Easy to find",
        text: "Folders inside folders, and search by title and address.",
      },
      {
        title: "Open source",
        text: "The code of the service and the app is open under the Apache 2.0 license.",
      },
    ],
    manager: {
      about: "About Vada",
      account: "Account",
      add: "Add",
      addBookmark: "New bookmark",
      address: "Address",
      all: "All bookmarks",
      cancel: "Cancel",
      clearSearch: "Clear the search",
      deleteBookmark: "Delete this bookmark?",
      deleteBookmarkHint: "You cannot undo this.",
      deleteFolder: "Delete this folder?",
      deleteFolderHint: "Its bookmarks and folders will move one level up.",
      emptyFolder: "Nothing here yet",
      emptyFolderHint: "Add a bookmark or drag one here from the list.",
      emptyHint:
        "Add the first page by hand, or get the Mac app: it saves the open page with ⌃⌥⌘L.",
      emptyTitle: "Your bookmarks will be here",
      notFound: "Nothing found",
      notFoundHint: "Try another word from the title or the address.",
      edit: "Edit",
      exists: "This bookmark already exists.",
      failed: "Something went wrong. Please try again.",
      folder: "Folder",
      folders: "Folders",
      invalidUrl: "Check the address: it has to start with http or https.",
      keys: {
        close: "Close the window",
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
      shortcuts: "Keyboard shortcuts",
      signOut: "Sign out",
      subfolder: "Folder inside",
      topLevel: "At the top level",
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

import type { Locale } from "@/lib/locales";
import type { Theme } from "@/lib/theme";

/** Texts of the bookmark manager on the website and in the Mac app. */
export interface ManagerMessages {
  about: string;
  account: string;
  add: string;
  addBookmark: string;
  address: string;
  all: string;
  bookmarks: string;
  cancel: string;
  deleted: string;
  clearSearch: string;
  emptyFolder: string;
  emptyHint: string;
  /** Title of the results of the search. */
  found: string;
  notFound: string;
  edit: string;
  exists: string;
  failed: string;
  folder: string;
  folders: string;
  invalidUrl: string;
  /** Action that makes the side panel narrow. */
  compactPanel: string;
  /** Descriptions of the keys. */
  keys: {
    close: string;
    done: string;
    move: string;
    open: string;
    search: string;
    sidebar: string;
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
  settings: string;
  signOut: string;
  subfolder: string;
  /** Name of the menu of the account while the user is signed out. */
  signedOut: string;
  /** Names of the color themes. */
  theme: Record<Theme | "title", string>;
  topLevel: string;
  undo: string;
  /** Action that makes the side panel wide. */
  widePanel: string;
}

/** Texts of the bookmark manager in each language. */
export const managerMessages: Record<Locale, ManagerMessages> = {
  be: {
    about: "Пра Vada",
    account: "Акаўнт",
    add: "Стварыць",
    addBookmark: "Новая закладка",
    address: "Адрас",
    all: "Усе закладкі",
    bookmarks: "Закладкі",
    cancel: "Скасаваць",
    deleted: "Выдалена",
    clearSearch: "Ачысціць пошук",
    emptyFolder: "Тут пакуль пуста. Стварыце закладку або перацягніце яе сюды.",
    emptyHint: "Тут будуць вашы закладкі.",
    found: "Знойдзенае",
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
      sidebar: "Вузкая або шырокая панэль",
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
    settings: "Налады",
    signOut: "Выйсці",
    signedOut: "Без уваходу",
    subfolder: "Папка ўнутры",
    theme: {
      title: "Тэма",
      dark: "Цёмная",
      light: "Светлая",
      system: "Як у сістэме",
    },
    topLevel: "На верхнім узроўні",
    undo: "Вярнуць",
    widePanel: "Пашырыць панэль",
    compactPanel: "Звузіць панэль",
  },
  ru: {
    about: "О Vada",
    account: "Аккаунт",
    add: "Создать",
    addBookmark: "Новая закладка",
    address: "Адрес",
    all: "Все закладки",
    bookmarks: "Закладки",
    cancel: "Отмена",
    deleted: "Удалено",
    clearSearch: "Очистить поиск",
    emptyFolder: "Здесь пока пусто. Создайте закладку или перетащите её сюда.",
    emptyHint: "Здесь будут ваши закладки.",
    found: "Найденное",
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
      sidebar: "Узкая или широкая панель",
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
    settings: "Настройки",
    signOut: "Выйти",
    signedOut: "Без входа",
    subfolder: "Папка внутри",
    theme: {
      title: "Тема",
      dark: "Тёмная",
      light: "Светлая",
      system: "Как в системе",
    },
    topLevel: "На верхнем уровне",
    undo: "Вернуть",
    widePanel: "Расширить панель",
    compactPanel: "Сузить панель",
  },
  en: {
    about: "About Vada",
    account: "Account",
    add: "Create",
    addBookmark: "New bookmark",
    address: "Address",
    all: "All bookmarks",
    bookmarks: "Bookmarks",
    cancel: "Cancel",
    deleted: "Deleted",
    clearSearch: "Clear the search",
    emptyFolder: "Nothing here yet. Create a bookmark or drag one here.",
    emptyHint: "Your bookmarks will be here.",
    found: "Results",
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
      sidebar: "Narrow or wide panel",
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
    settings: "Settings",
    signOut: "Sign out",
    signedOut: "Not signed in",
    subfolder: "Folder inside",
    theme: {
      title: "Theme",
      dark: "Dark",
      light: "Light",
      system: "System",
    },
    topLevel: "At the top level",
    undo: "Undo",
    widePanel: "Make the panel wide",
    compactPanel: "Make the panel narrow",
  },
};

import type { Locale } from "@/lib/locales";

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
  settings: string;
  signOut: string;
  subfolder: string;
  topLevel: string;
  undo: string;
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
    settings: "Налады",
    signOut: "Выйсці",
    subfolder: "Папка ўнутры",
    topLevel: "На верхнім узроўні",
    undo: "Вярнуць",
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
    settings: "Настройки",
    signOut: "Выйти",
    subfolder: "Папка внутри",
    topLevel: "На верхнем уровне",
    undo: "Вернуть",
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
    settings: "Settings",
    signOut: "Sign out",
    subfolder: "Folder inside",
    topLevel: "At the top level",
    undo: "Undo",
  },
};

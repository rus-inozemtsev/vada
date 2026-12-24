/**
 * Pictures of the advantages as cross-stitch patterns.
 *
 * Every pattern has the same number of rows and columns. The letter X marks a cross of the main
 * color, the letter o marks a cross of the outline, and a dot marks an empty cell.
 */
export const ILLUSTRATIONS = {
  /** Two browser windows with one bookmark. */
  browsers: [
    "ooooooooo....",
    "o.o.o...o....",
    "ooooooooo....",
    "o.......o....",
    "o...ooooooooo",
    "o...o.o.o...o",
    "o...ooooooooo",
    "o...o..XXX..o",
    "ooooo..XXX..o",
    "....o..XXX..o",
    "....o..X.X..o",
    "....o.......o",
    "....ooooooooo",
  ],
  /** Command sign from the keyboard. */
  keyboard: [
    ".ooo.....ooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooooooooooo.",
    "....oXXXo....",
    "....oX.Xo....",
    "....oXXXo....",
    ".ooooooooooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooo.....ooo.",
  ],
  /** Computer with the waves of the product inside. */
  computer: [
    ".............",
    ".ooooooooooo.",
    ".o.........o.",
    ".oX...X...Xo.",
    ".o.X.X.X.X.o.",
    ".o..X...X..o.",
    ".oX...X...Xo.",
    ".o.X.X.X.X.o.",
    ".o..X...X..o.",
    ".o.........o.",
    ".ooooooooooo.",
    "ooooooooooooo",
    ".............",
  ],
  /** Computer and phone with the same content. */
  devices: [
    ".............",
    "ooooooooooo..",
    "o.........o..",
    "o.XXXXX...o..",
    "o.......ooooo",
    "o.XXX...o...o",
    "o.......o.X.o",
    "o.XXXXX.o.X.o",
    "o.......o.X.o",
    "ooooooooo...o",
    "........o...o",
    "ooooooo.ooooo",
    ".............",
  ],
  /** Folder under a magnifying glass. */
  search: [
    ".oooo........",
    "o....o.......",
    "o.....oooooo.",
    "o...........o",
    "o....XXX....o",
    "o...X...X...o",
    "o..X.....X..o",
    "o..X.....X..o",
    "o..X.....X..o",
    "o...X...X...o",
    "o....XXX.X..o",
    ".ooooooooXXo.",
    "..........XX.",
  ],
  /** Brackets of a program. */
  code: [
    ".............",
    ".............",
    ".......X.....",
    "..oo...X.oo..",
    ".oo....X..oo.",
    "oo....X....oo",
    "o.....X.....o",
    "oo....X....oo",
    ".oo..X....oo.",
    "..oo.X...oo..",
    ".....X.......",
    ".............",
    ".............",
  ],
  /** Feather. */
  light: [
    ".........ooo.",
    ".......oo..oo",
    "......o...o.o",
    ".....o...o..o",
    "....o...X..o.",
    "...o...X...o.",
    "...o..X..oo..",
    "...o.X..o....",
    "...oX.oo.....",
    "...Xoo.......",
    "..X..........",
    ".X...........",
    "X............",
  ],
  /** Lightning bolt with traces of speed. */
  fast: [
    ".......XXXX..",
    "......XXXX...",
    "oooo..XXX....",
    ".....XXX.....",
    "....XXXX.....",
    "oo..XXXXXXX..",
    "....XXXXXX...",
    "......XXX....",
    "ooo...XX.....",
    ".....XX......",
    ".....X.......",
    "....X........",
    ".............",
  ],
};

/** Name of a picture. */
export type IllustrationName = keyof typeof ILLUSTRATIONS;

/** Number of rows and columns of every pattern. */
export const GRID = 13;

/**
 * Space Invaders: a small arcade game that plays itself. Rows of aliens march and drop bombs, the
 * cannon hunts them from behind its shields, and a new wave comes when the last one is gone.
 *
 * The game (`newGame`, `stepGame`) is plain data on a 136×68 grid of fine pixels, with no DOM, so
 * it can be tested. The drawing only moves and hides elements, which is cheap at every step.
 */
import { SCENE_COLS, SCENE_ROWS, type Grid, type Tone, toPixels } from "./scene";
import { CH, CW, FINE, glyphsSvg, pixelsSvg, rng, type Art } from "./svg";

export const GAME_W = (SCENE_COLS * CW) / FINE;
export const GAME_H = (SCENE_ROWS * CH) / FINE;

const ALIENS: { tone: Tone; points: number; frames: [string[], string[]] }[] = [
  {
    tone: "alien-a",
    points: 30,
    frames: [
      ["....###....", "...#####...", "..#######..", ".##.###.##.", ".#########.", "...#.#.#...", "..#.....#..", "...#...#..."],
      ["....###....", "...#####...", "..#######..", ".##.###.##.", ".#########.", "...#.#.#...", "..#..#..#..", ".#.......#."],
    ],
  },
  {
    tone: "alien-b",
    points: 20,
    frames: [
      ["#.........#", ".#..###..#.", "..#######..", ".##.#.#.##.", "###########", ".####.####.", "..#.....#..", "##.......##"],
      ["...........", "##..###..##", "..#######..", ".##.#.#.##.", "###########", ".####.####.", "..#.....#..", "...##.##..."],
    ],
  },
  {
    tone: "alien-c",
    points: 10,
    frames: [
      ["...#####...", ".#########.", "##..###..##", "##..###..##", "###########", ".#..#.#..#.", "#..#...#..#", ".#..#.#..#."],
      ["...#####...", ".#########.", "##..###..##", "##..###..##", "###########", "#..#...#..#", ".#..#.#..#.", "#..#...#..#"],
    ],
  },
];
const UFO = [".....#####.....", "...#########...", "..###########..", ".##.##.#.##.##.", "###############", "..###..#..###.."];
const CANNON = [".....#.....", "....###....", ".#########.", "###########", "###########"];
const SHIELD = ["..##########..", ".############.", "##############", "##############", "##############", "####......####", "###........###"];
const BOOM = ["#...#...#..", ".#..#..#...", "...........", "##.......##", "...........", ".#..#..#...", "#...#...#..", "..........."];

const COLS = 6;
const ALIEN_W = 11;
const ALIEN_H = 8;
const STEP_X = ALIEN_W + 4;
const STEP_Y = ALIEN_H + 3;
const WAVE_W = COLS * STEP_X - 4;
const TOP = 14;
const LOWEST = 19;
const SHIELD_Y = 52;
export const SHIELDS = [13, 45, 77, 109];
const CANNON_Y = 61;
/** Frames between two marching steps. */
const MARCH = 4;

export interface Game {
  t: number;
  /** The wave's top left corner, its direction, and which of the two poses the aliens are in. */
  x: number;
  y: number;
  dir: 1 | -1;
  pose: 0 | 1;
  /** Row by row. */
  alive: boolean[];
  /** The cannon's centre. */
  cannon: number;
  shot: { x: number; y: number } | null;
  bomb: { x: number; y: number } | null;
  boom: { x: number; y: number; left: number } | null;
  score: number;
}

const wave = () => ALIENS.flatMap(() => Array.from({ length: COLS }, () => true));

export const newGame = (): Game => ({
  t: 0,
  x: 24,
  y: TOP,
  dir: 1,
  pose: 0,
  alive: wave(),
  cannon: 67,
  shot: { x: 67, y: 53 },
  bomb: { x: 38, y: 48 },
  boom: null,
  score: 0,
});

const place = (g: Game, i: number) => ({ x: g.x + (i % COLS) * STEP_X, y: g.y + Math.floor(i / COLS) * STEP_Y });
const underShield = (x: number) => SHIELDS.some((s) => x >= s - 1 && x <= s + SHIELD[0]!.length);

/** Advances the game by one frame. */
export function stepGame(g: Game, rand: () => number): void {
  g.t++;
  if (g.boom && --g.boom.left <= 0) g.boom = null;

  if (g.t % MARCH === 0) {
    g.pose = g.pose ? 0 : 1;
    const next = g.x + g.dir * 2;
    if (next < 4 || next + WAVE_W > GAME_W - 4) {
      g.dir = g.dir === 1 ? -1 : 1;
      g.y = Math.min(g.y + 1, LOWEST);
    } else g.x = next;
  }

  if (g.shot) {
    g.shot.y -= 5;
    const { x, y } = g.shot;
    const hit = g.alive.findIndex((on, i) => {
      const a = place(g, i);
      return on && x >= a.x && x < a.x + ALIEN_W && y < a.y + ALIEN_H && y + 4 > a.y;
    });
    if (hit >= 0) {
      g.alive[hit] = false;
      g.score = (g.score + ALIENS[Math.floor(hit / COLS)]!.points) % 10000;
      g.boom = { ...place(g, hit), left: 4 };
      g.shot = null;
    } else if (y < 6) g.shot = null;
  }
  if (!g.alive.includes(true) && !g.boom) {
    g.alive = wave();
    g.y = TOP;
  }

  // The cannon goes for the nearest of the lowest aliens, aiming at where it will be.
  const targets = g.alive.flatMap((on, i) => (on && !g.alive.some((o, j) => o && j > i && j % COLS === i % COLS) ? [place(g, i)] : []));
  if (targets.length) {
    const aims = targets.map((a) => a.x + 5 + g.dir * Math.round((CANNON_Y - a.y - ALIEN_H) / 5 / MARCH) * 2);
    const clear = aims.filter((x) => !underShield(x));
    const aim = (clear.length ? clear : aims).reduce((a, b) => (Math.abs(b - g.cannon) < Math.abs(a - g.cannon) ? b : a));
    g.cannon += Math.max(-2, Math.min(2, aim - g.cannon));
    if (!g.shot && Math.abs(aim - g.cannon) <= 1 && !underShield(g.cannon)) g.shot = { x: g.cannon, y: CANNON_Y - 4 };
  }

  if (g.bomb) {
    g.bomb.y += 2;
    if (g.bomb.y + 3 >= (underShield(g.bomb.x) ? SHIELD_Y : GAME_H - 2)) g.bomb = null;
  } else if (targets.length && rand() < 0.06) {
    // Never right above the cannon: nobody is there to press "continue".
    const from = targets.filter((a) => Math.abs(a.x + 5 - g.cannon) > 18 || underShield(a.x + 5));
    const a = from[Math.floor(rand() * from.length)];
    if (a) g.bomb = { x: a.x + 5, y: a.y + ALIEN_H };
  }
}

// ── Drawing ───────────────────────────────────────────────────────────────────

const STARS = [[4, 3], [11, 6], [19, 2], [27, 9], [35, 5], [48, 8], [53, 3], [61, 6], [65, 11], [2, 10], [41, 12], [23, 13]] as const;

/** The score line and the stars. */
function hud(score: number): string {
  const grid: Grid = Array.from({ length: SCENE_ROWS }, () => Array.from({ length: SCENE_COLS }, () => ({ ch: " ", tone: null })));
  const write = (x: number, text: string, tone: Tone) => [...text].forEach((ch, i) => (grid[0]![x + i] = { ch, tone }));
  write(1, "SCORE", "hud-dim");
  write(7, String(score).padStart(4, "0"), "hud");
  write(SCENE_COLS - 14, "HI-SCORE", "hud-dim");
  write(SCENE_COLS - 5, "9990", "hud");
  for (const [x, y] of STARS) grid[y]![x] = { ch: "·", tone: "star" };
  return glyphsSvg(grid);
}

const draw = (map: string[], tone: Tone) => pixelsSvg(toPixels(map, { "#": tone }), FINE);
const at = (x: number, y: number) => `translate(${x * FINE} ${y * FINE})`;
const hide = (on: unknown) => (on ? "" : ' display="none"');

export const space: Art = {
  label: "Pixel art: rows of aliens march across space while a cannon behind four shields shoots at them, and a flying saucer passes by",
  markup() {
    const g = newGame();
    const aliens = g.alive
      .map((_, i) => {
        const kind = ALIENS[Math.floor(i / COLS)]!;
        const p = place({ ...g, x: 0, y: 0 }, i);
        return `<g data-alien="${i}" transform="${at(p.x, p.y)}">${kind.frames.map((f, n) => `<g data-pose="${n}"${hide(n === 0)}>${draw(f, kind.tone)}</g>`).join("")}</g>`;
      })
      .join("");
    return (
      `<g class="hero-glyphs">${hud(g.score)}</g>` +
      `<g shape-rendering="crispEdges">` +
      `<g class="hero-ufo"><g transform="${at(0, 6)}">${draw(UFO, "ufo")}</g></g>` +
      SHIELDS.map((x) => `<g transform="${at(x, SHIELD_Y)}">${draw(SHIELD, "shield")}</g>`).join("") +
      `<rect class="t-shield" x="0" y="${(GAME_H - 1) * FINE}" width="${GAME_W * FINE}" height="${FINE}"/>` +
      `<g data-part="wave" transform="${at(g.x, g.y)}">${aliens}</g>` +
      `<g data-part="cannon" transform="${at(g.cannon - 5, CANNON_Y)}">${draw(CANNON, "cannon")}</g>` +
      `<g data-part="shot" transform="${at(g.shot!.x, g.shot!.y)}"><rect class="t-laser" width="${FINE}" height="${FINE * 4}"/></g>` +
      `<g data-part="bomb" transform="${at(g.bomb!.x - 1, g.bomb!.y)}">${draw([".#", "#.", ".#"], "bomb")}</g>` +
      `<g data-part="boom" display="none">${draw(BOOM, "laser")}</g>` +
      `</g>`
    );
  },
  mount(svg) {
    const g = newGame();
    const rand = rng(11);
    const part = (name: string) => svg.querySelector(`[data-part="${name}"]`)!;
    const [waveEl, cannon, shot, bomb, boom] = ["wave", "cannon", "shot", "bomb", "boom"].map(part) as [Element, Element, Element, Element, Element];
    const aliens = [...svg.querySelectorAll("[data-alien]")];
    const poses = [...svg.querySelectorAll("[data-pose]")];
    const text = svg.querySelector(".hero-glyphs")!;
    const show = (el: Element, on: boolean) => (on ? el.removeAttribute("display") : el.setAttribute("display", "none"));
    const move = (el: Element, p: { x: number; y: number } | null, dx = 0) => {
      show(el, !!p);
      if (p) el.setAttribute("transform", at(p.x + dx, p.y));
    };
    return () => {
      const { score, pose } = g;
      stepGame(g, rand);
      move(waveEl, g);
      move(cannon, { x: g.cannon - 5, y: CANNON_Y });
      move(shot, g.shot);
      move(bomb, g.bomb, -1);
      move(boom, g.boom);
      aliens.forEach((el, i) => show(el, g.alive[i]!));
      if (g.pose !== pose) for (const el of poses) show(el, el.getAttribute("data-pose") === String(g.pose));
      if (g.score !== score) text.innerHTML = hud(g.score);
    };
  },
};

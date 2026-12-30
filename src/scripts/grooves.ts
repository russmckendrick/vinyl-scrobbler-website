// The app's grooves, for the page: fine lines round a sun that ripple from the middle out.
// The sums are those in src/ui/scene.rs. Sizes are in points of the app's window, which is
// 460 wide, so the lines here can meet the ones in a picture of it.

const WINDOW = 460;
const POINTS = 96;
const BEND = 10;
const KEPT = 220;
const MOMENT = 1000 / 30;

type Colour = [number, number, number];

const read = (style: CSSStyleDeclaration, name: string): Colour => {
  const [r = 0, g = 0, b = 0] = (style.getPropertyValue(name).match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b];
};
const mix = (from: Colour, to: Colour, t: number) =>
  from.map((part, at) => Math.round(part + (to[at] - part) * t)).join(' ');

/** A steady beat and some of what goes on between, from 0 to 1. */
const music = (moment: number) => {
  const beat = Math.abs(Math.sin(moment * 0.105));
  const between = Math.sin(moment * 0.29) * Math.sin(moment * 0.12);
  return Math.min(1, 0.16 + 0.55 * beat ** 5 + 0.3 * Math.abs(between));
};

class Grooves {
  private pen: CanvasRenderingContext2D;
  private around: HTMLElement;
  private levels: number[] = [];
  private moment = 0;
  private last = 0;
  private born = 0;
  private seen = false;
  private frame = 0;
  private colours!: Record<'near' | 'far' | 'from' | 'to', Colour>;
  private still = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private canvas: HTMLCanvasElement) {
    this.pen = canvas.getContext('2d')!;
    this.around = document.querySelector<HTMLElement>(canvas.dataset.around!)!;
    this.recolour();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.go();
    }).observe(canvas);
    const redress = () => {
      this.recolour();
      this.paint(performance.now());
    };
    new MutationObserver(redress).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    this.still.addEventListener('change', () => this.go());
    document.addEventListener('visibilitychange', () => this.go());
  }

  private recolour() {
    const style = getComputedStyle(this.canvas);
    this.colours = {
      near: read(style, '--near'), far: read(style, '--far'),
      from: read(style, '--sun-from'), to: read(style, '--sun-to'),
    };
  }

  private resize() {
    const fine = Math.min(devicePixelRatio, 2);
    this.canvas.width = this.canvas.clientWidth * fine;
    this.canvas.height = this.canvas.clientHeight * fine;
    this.pen.setTransform(fine, 0, 0, fine, 0, 0);
    this.paint(performance.now());
  }

  /** A frame is asked for only while there is somebody to see it move. */
  private go() {
    cancelAnimationFrame(this.frame);
    if (!this.seen || document.hidden) return;
    if (this.still.matches) {
      this.levels = [];
      return this.paint(performance.now());
    }
    this.frame = requestAnimationFrame((now) => {
      if (now - this.last >= MOMENT - 2) {
        this.last = now;
        this.hear();
        this.paint(now);
      }
      this.go();
    });
  }

  private hear() {
    this.moment += 1;
    const level = music(this.moment);
    const last = this.levels[0] ?? 0;
    // Quick to rise and slow to fall, and never a jump: one line would cross the next.
    this.levels.unshift(last + (level - last) * (level > last ? 0.5 : 0.16));
    this.levels.length = Math.min(this.levels.length, KEPT);
  }

  private at(line: number) {
    const moment = Math.floor(line * 1.5);
    return ((this.levels[moment - 1] ?? 0) + (this.levels[moment] ?? 0) + (this.levels[moment + 1] ?? 0)) / 3;
  }

  private paint(now: number) {
    const { pen, canvas } = this;
    const { clientWidth: width, clientHeight: height } = canvas;
    const set = (name: string) => Number(canvas.dataset[name]);
    const here = canvas.getBoundingClientRect();
    const there = this.around.getBoundingClientRect();
    const scale = there.width / WINDOW;
    const x = there.left - here.left + there.width / 2;
    const y = there.top - here.top + there.height * set('y');
    const [first, gap] = [set('first') * scale, set('gap') * scale];
    const colours = set('lines');
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    const lines = Math.ceil((reach - first) / gap);

    this.born ||= now;
    const risen = this.still.matches ? 1 : 1 - (1 - Math.min(1, (now - this.born) / 1500)) ** 3;

    pen.clearRect(0, 0, width, height);
    for (let line = 0; line < lines; line += 1) {
      const out = Math.min(1, line / (colours - 1));
      const come = Math.min(1, Math.max(0, risen * 1.7 - (line / lines) * 0.7));
      if (come <= 0) break;
      // Past the app's last line they go on fading, to nothing at the edge of the page.
      const past = Math.max(0, line - colours) / Math.max(1, lines - colours);
      const radius = first + line * gap - (1 - come) * 18 * scale;
      const held = 0.45 + 0.55 * Math.min(1, line / 4);
      const bend = BEND * scale * set('loud') * this.at(line) * held * (1 - 0.45 * out);
      const wave = this.moment * 0.035 + line * 0.33;
      const points: [number, number][] = [];
      for (let point = 0; point < POINTS; point += 1) {
        const turn = (point / POINTS) * Math.PI * 2;
        const wobble = 0.6 * Math.sin(turn * 5 + wave) + 0.4 * Math.sin(turn * 8 - wave * 1.7);
        const from = radius + bend * wobble;
        points.push([x + from * Math.cos(turn), y + from * Math.sin(turn)]);
      }
      pen.beginPath();
      points.forEach((point, at) => {
        const next = points[(at + 1) % POINTS];
        const half: [number, number] = [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2];
        if (at === 0) {
          const before = points[POINTS - 1];
          pen.moveTo((before[0] + point[0]) / 2, (before[1] + point[1]) / 2);
        }
        pen.quadraticCurveTo(...point, ...half);
      });
      pen.closePath();
      pen.lineWidth = Math.max(0.75, (2.1 - 1.1 * out) * scale);
      pen.strokeStyle = `rgb(${mix(this.colours.near, this.colours.far, out)} / ${(1 - 0.72 * out) * come * (1 - past)})`;
      pen.stroke();
    }

    const swell = 1 + 0.07 * set('loud') * this.at(0);
    const sun = set('sun') * scale * swell * (0.8 + 0.2 * risen);
    const light = pen.createLinearGradient(0, y - sun, 0, y + sun);
    light.addColorStop(0, `rgb(${this.colours.from.join(' ')})`);
    light.addColorStop(1, `rgb(${this.colours.to.join(' ')})`);
    pen.fillStyle = light;
    pen.beginPath();
    pen.arc(x, y, sun, 0, Math.PI * 2);
    pen.fill();
  }
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-grooves]').forEach((canvas) => new Grooves(canvas));

import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

// Exercise the actual pointer and click handlers without requiring a Supabase session.
const source = readFileSync(new URL('../components/LiquidGlassAgenda.tsx', import.meta.url), 'utf8');
const dragSource = source.slice(source.indexOf('  const startDrag ='), source.indexOf('  const [pressingSlot'));
const clickSource = source.match(/aria-label=\{isMobile \? "Appointment options"[\s\S]*?onClick=\{(\(e\) => \{[\s\S]*?\n                            \})\}/)?.[1];
if (!clickSource) throw new Error('Appointment handle click handler was not found');
const transpiler = new Bun.Transpiler({ loader: 'ts' });

function handle(isMobile) {
  const listeners = new Map();
  const sheets = [];
  const menus = [];
  const drops = [];
  const env = {
    isMobile,
    window: {
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: name => listeners.delete(name),
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {},
    },
    document: { addEventListener() {}, removeEventListener() {} },
    clearLongPressTimer() {}, haptic() {},
    dragRef: { current: null }, dropHoverRef: { current: null },
    autoScrollFrameRef: { current: null }, scrollRef: { current: null },
    setDrag() {}, setDropHover() {},
    findDropTarget: () => ({ time: '10:00' }),
    performDrop: (...args) => drops.push(args),
    setSlotSheetAppointment: apt => sheets.push(apt),
    openAppointmentInfo: (...args) => menus.push(args),
    apt: { id: 'booking-1' },
  };
  const names = Object.keys(env);
  const compiled = transpiler.transformSync(`${dragSource}\nconst click = ${clickSource};`);
  const handlers = new Function(...names, `${compiled}\nreturn { startDrag, click };`)(...Object.values(env));
  const event = (x = 100, y = 100) => ({ clientX: x, clientY: y, pointerId: 1,
    currentTarget: {}, stopPropagation() {}, preventDefault() {} });
  return {
    run(dx = 0) {
      handlers.startDrag(event(), env.apt);
      if (dx) listeners.get('pointermove')(event(100 + dx));
      listeners.get('pointerup')(event(100 + dx));
      handlers.click(event(100 + dx));
    },
    sheets, menus, drops,
  };
}

test('phone handle tap opens only appointment options, never both overlays', () => {
  const h = handle(true); h.run();
  expect(h.menus).toHaveLength(1);
  expect(h.sheets).toHaveLength(0);
  expect(h.drops).toHaveLength(0);
});

test('phone handle drag performs a drop without opening either overlay on click', () => {
  const h = handle(true); h.run(30);
  expect(h.drops).toHaveLength(1);
  expect(h.menus).toHaveLength(0);
  expect(h.sheets).toHaveLength(0);
});

test('desktop handle tap keeps the existing booking sheet', () => {
  const h = handle(false); h.run();
  expect(h.sheets).toHaveLength(1);
  expect(h.menus).toHaveLength(0);
});
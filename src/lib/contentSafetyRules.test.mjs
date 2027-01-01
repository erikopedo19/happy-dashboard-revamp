import { expect, test } from 'bun:test';
import { buildReport, canHide, withoutHidden } from './contentSafetyRules.ts';

test('a report records what was reported, whose it is and why', () => {
  expect(buildReport({ type: 'story', id: 's1', authorId: 'barber', reason: 'spam', details: '  ad  ', reporterId: 'me' })).toEqual({
    content_type: 'story', content_id: 's1', author_id: 'barber', reason: 'spam', details: 'ad', reporter_id: 'me',
  });
});
test('a guest can report without an account', () => {
  expect(buildReport({ type: 'review', id: 'r1', reason: 'other' }).reporter_id).toBeNull();
});
test('a report needs a reason and a target', () => {
  expect(() => buildReport({ type: 'event', id: 'e1', reason: 'nope' })).toThrow();
  expect(() => buildReport({ type: 'event', id: '', reason: 'spam' })).toThrow();
});
test('hiding an account removes its content at once and leaves the rest', () => {
  const items = [{ id: 1, by: 'a' }, { id: 2, by: 'b' }, { id: 3, by: null }];
  expect(withoutHidden(items, new Set(['a']), (i) => i.by).map((i) => i.id)).toEqual([2, 3]);
});
test('nobody can hide their own account', () => {
  expect(canHide('me', 'me')).toBe(false);
  expect(canHide('me', 'other')).toBe(true);
  expect(canHide(null, 'other')).toBe(true);
  expect(canHide('me', null)).toBe(false);
});

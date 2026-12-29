import fs from 'fs';
import path from 'path';
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import BackToTop from './components/BackToTop';
import NewsPostItem from './components/NewsPostItem';
import SearchBar from './components/SearchBar';
import { news } from '../api/info.json';
import { routes } from '../vercel.json';

test('searching does not leave the page', () => {
  render(<SearchBar />);
  const form = screen.getByPlaceholderText('Search').closest('form');
  const submit = createEvent.submit(form);
  fireEvent(form, submit);
  expect(submit.defaultPrevented).toBe(true);
});

test('scrolling does not pile up listeners', () => {
  const active = new Set();
  const add = jest.spyOn(window, 'addEventListener').mockImplementation((type, f) => {
    if (type === 'scroll') active.add(f);
  });
  const remove = jest.spyOn(window, 'removeEventListener').mockImplementation((type, f) => active.delete(f));

  const { unmount } = render(<BackToTop />);
  for (const y of [50, 150, 250]) {
    window.scrollY = y;
    act(() => [...active].forEach(f => f()));
  }
  expect(screen.getByRole('button')).toHaveClass('active');
  expect(active.size).toBe(1);

  unmount();
  expect(active.size).toBe(0);
  add.mockRestore();
  remove.mockRestore();
});

test('every news photo is a file that gets published', () => {
  for (const item of news) {
    const { unmount } = render(<NewsPostItem item={item} />);
    const url = screen.getByAltText(item.title).getAttribute('src');
    expect(fs.existsSync(path.join(__dirname, '../public', url))).toBe(true);
    // Vercel stops at the first match: a route before the files would hide the photo
    const first = routes.find(route => route.handle === 'filesystem' || new RegExp(`^${route.src}$`).test(url));
    expect(first).toEqual({ handle: 'filesystem' });
    unmount();
  }
});

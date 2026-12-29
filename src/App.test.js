import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import info from '../api/info.json';

// jsdom has no canvas or ResizeObserver, so the chart libraries are replaced
jest.mock('react-apexcharts', () => () => null);
jest.mock('echarts', () => ({
  init: () => ({ setOption() {}, resize() {}, dispose() {}, on() {} }),
}));

test('shows the cards, orders, activity and news that the API returns', async () => {
  global.fetch = async url => ({
    ok: true,
    json: async () => info[url.split('/').pop()],
  });
  render(<App />);

  for (const card of info.cards) {
    expect(await screen.findByRole('heading', { name: new RegExp(`^${card.name} ?\\| Today$`) })).toBeInTheDocument();
  }
  expect(screen.getByRole('heading', { name: '145' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '$3,246' })).toBeInTheDocument();
  for (const order of info.recentorders) {
    const row = (await screen.findByText(order.number)).closest('tr');
    expect(row).toHaveTextContent(`${order.number}${order.customer}${order.product}$${order.price.toFixed(2)}${order.status}`);
  }
  for (const activity of info.recentactivity) {
    const [item] = (await screen.findAllByText(activity.time)).map(time => time.closest('.activity-item'));
    expect(item).toHaveTextContent(`${activity.time}${activity.content}`);
  }
  for (const news of info.news) {
    expect(await screen.findByText(news.title)).toBeInTheDocument();
  }
});

test('if the orders fail to load, the rest of the page stays', async () => {
  global.fetch = async url => {
    const resource = url.split('/').pop();
    const ok = resource !== 'recentorders';
    return { ok, json: async () => (ok ? info[resource] : { error: 'Internal Server Error' }) };
  };
  render(<App />);

  expect(await screen.findByText(info.news[0].title)).toBeInTheDocument();
  expect(screen.getByText('Customer')).toBeInTheDocument();
  expect(screen.queryByText(info.recentorders[0].number)).not.toBeInTheDocument();
});

test('every side menu entry that scrolls has somewhere to go', () => {
  global.fetch = async () => ({ ok: true, json: async () => [] });
  const { container } = render(<App />);
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});

  const names = ['Recent Sales', 'Top Selling', 'Budget Chart', 'Web Traffic', 'News Updates'];
  for (const name of names) {
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
    const entry = [...container.querySelectorAll('#sidebar button')].find(button => button.textContent === name);
    fireEvent.click(entry);
  }
  expect(scrollTo).toHaveBeenCalledTimes(names.length);
});

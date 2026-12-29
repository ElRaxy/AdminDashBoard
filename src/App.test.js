import { render, screen } from '@testing-library/react';
import App from './App';
import info from '../api/info.json';

// jsdom has no canvas or ResizeObserver, so the chart libraries are replaced
jest.mock('react-apexcharts', () => () => null);
jest.mock('echarts', () => ({
  init: () => ({ setOption() {}, resize() {}, dispose() {}, on() {} }),
}));

test('shows the cards, orders, activity and news that the API returns', async () => {
  global.fetch = async url => ({
    json: async () => info[url.split('/').pop()],
  });
  render(<App />);

  for (const card of info.cards) {
    expect(await screen.findByRole('heading', { name: new RegExp(`^${card.name} ?\\| Today$`) })).toBeInTheDocument();
  }
  for (const order of info.recentorders) {
    expect(await screen.findByText(order.number)).toBeInTheDocument();
  }
  for (const activity of info.recentactivity) {
    expect(await screen.findAllByText(activity.time)).not.toHaveLength(0);
  }
  for (const news of info.news) {
    expect(await screen.findByText(news.title)).toBeInTheDocument();
  }
});

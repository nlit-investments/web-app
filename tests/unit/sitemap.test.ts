import sitemap from '@/app/sitemap';

describe('sitemap', () => {
  it('lists only public pages that can be indexed', () => {
    expect(sitemap().map(({ url }) => new URL(url).pathname)).toEqual([
      '/',
      '/download/',
      '/contact/',
      '/legal/terms/',
      '/legal/privacy/',
    ]);
  });
});

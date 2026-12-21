import { catalogUrl, packPagePath, parseCatalog } from '@/services/contentPacks';

const BASE = 'https://content.example.com';
const page = (id: string, url = `${BASE}/pages/${id}.png`) => ({ id, title: 'Dino', category: 'fantasy', url });

describe('content packs', () => {
  it('parses a valid catalog', () => {
    const c = parseCatalog({ version: 1, pages: [page('dino_1')] }, BASE);
    expect(c?.pages.map((p) => p.id)).toEqual(['dino_1']);
  });
  it('rejects bad shapes and ids', () => {
    expect(parseCatalog({ version: 1, pages: [{ ...page('Bad Id!') }] }, BASE)).toBeNull();
    expect(parseCatalog({ pages: [] }, BASE)).toBeNull();
    expect(parseCatalog({ version: 1, pages: [{ ...page('a'), category: 'weapons' }] }, BASE)).toBeNull();
  });
  it('drops pages hosted anywhere but our content host', () => {
    const c = parseCatalog({ version: 1, pages: [page('ok'), page('evil', 'https://evil.example.com/x.png')] }, BASE);
    expect(c?.pages.map((p) => p.id)).toEqual(['ok']);
  });
  it('builds paths and the catalog URL', () => {
    expect(packPagePath('dino_1')).toBe('content/pages/dino_1.png');
    process.env.EXPO_PUBLIC_CONTENT_URL = `${BASE}/`;
    expect(catalogUrl()).toBe(`${BASE}/catalog.json`);
    delete process.env.EXPO_PUBLIC_CONTENT_URL;
    expect(catalogUrl()).toBeNull();
  });
});

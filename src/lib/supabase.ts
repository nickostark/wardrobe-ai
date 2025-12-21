import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient, Session, User } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export type WardrobeItem = {
  id: string;
  user_id: string;
  name: string;
  category: 'top' | 'bottom' | 'dress' | 'outerwear' | 'shoes' | 'accessories' | 'accessory';
  color: string;
  season: string[];
  formality: 'casual' | 'business casual' | 'formal' | 'athletic' | 'smart casual' | 'business' | 'sport';
  image_url: string;
  created_at: string;
  occasions: string[];
  colors_csv: string;
  warmth: number;
  waterproof: boolean;
  notes: string;
  normalized_colors: string[];
};

export type OutfitIdea = {
  id: string;
  user_id: string;
  name: string;
  wardrobe_item_ids: string[];
  occasion: 'work' | 'casual' | 'formal' | 'date' | 'athletic' | 'smart-casual';
  image_url?: string;
  created_at: string;
  target_occasion: string;
  colors_csv: string;
  seasonality: string;
  notes: string;
  normalized_colors: string[];
};

export type Recommendation = {
  id: string;
  user_id: string;
  occasion: string;
  weather: 'hot' | 'warm' | 'cool' | 'cold' | 'rainy';
  recommended_outfit_id: string | null;
  created_at: string;
  weather_data: any;
  items: string[];
  colors_used: string[];
  score: number;
  explanation: string;
};

export type ColorCombination = {
  id: string;
  colors: string[];
  label?: string;
};

export const DEFAULT_COLOR_COMBINATIONS: ColorCombination[] = [
  { id: 'combo-1', colors: ['white', 'tan', 'brown'] },
  { id: 'combo-2', colors: ['white', 'gray', 'black'] },
  { id: 'combo-3', colors: ['tan', 'brown', 'black'] },
  { id: 'combo-4', colors: ['white', 'olive', 'tan'] },
  { id: 'combo-5', colors: ['tan', 'navy', 'brown'] },
  { id: 'combo-6', colors: ['navy', 'burgundy', 'yellow'] },
  { id: 'combo-7', colors: ['navy', 'green', 'white'] },
  { id: 'combo-8', colors: ['brown', 'olive', 'white'] },
  { id: 'combo-9', colors: ['gray', 'tan', 'burgundy'] },
  { id: 'combo-10', colors: ['gray', 'navy', 'white'] },
  { id: 'combo-11', colors: ['green', 'white', 'yellow'] },
  { id: 'combo-12', colors: ['olive', 'brown', 'tan'] },
  { id: 'combo-13', colors: ['blue', 'gray', 'white'] },
  { id: 'combo-14', colors: ['green', 'brown', 'white'] },
  { id: 'combo-15', colors: ['gray', 'white', 'tan'] },
  { id: 'combo-16', colors: ['navy', 'white', 'yellow'] },
  { id: 'combo-17', colors: ['white', 'tan', 'blue'] },
  { id: 'combo-18', colors: ['white', 'tan', 'navy'] },
  { id: 'combo-19', colors: ['blue', 'tan', 'white'] },
  { id: 'combo-20', colors: ['navy', 'green', 'white'] },
  { id: 'combo-21', colors: ['burgundy', 'black', 'yellow'] },
  { id: 'combo-22', colors: ['green', 'brown', 'black'] },
  { id: 'combo-23', colors: ['gray', 'burgundy', 'white'] },
  { id: 'combo-24', colors: ['navy', 'brown', 'gray'] },
  { id: 'combo-25', colors: ['black', 'tan', 'white'] },
];

type MockTableName = 'wardrobe_items' | 'outfit_ideas' | 'recommendations' | 'color_combinations';

const DEMO_USER_EMAIL = 'demo@wardrobe.ai';
const DEMO_USER_ID = 'demo-user';

const createDemoUser = (email: string = DEMO_USER_EMAIL): User => ({
  id: DEMO_USER_ID,
  email,
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: new Date().toISOString(),
} as unknown as User);

export const demoUser: User = createDemoUser();

const demoWardrobe: WardrobeItem[] = [
  {
    id: 'demo-bottom-1',
    user_id: DEMO_USER_ID,
    name: 'Slim Khaki Chinos',
    category: 'bottom',
    color: 'tan',
    season: ['spring', 'summer', 'fall'],
    formality: 'business casual',
    image_url: 'https://dummyimage.com/640x480/cbd5f5/1f2937&text=Khaki+Chinos',
    created_at: '2024-01-12T09:30:00.000Z',
    occasions: ['work', 'smart-casual', 'casual'],
    colors_csv: 'khaki, tan',
    warmth: 1,
    waterproof: false,
    notes: 'Stretch cotton with ankle taper.',
    normalized_colors: ['tan'],
  },
  {
    id: 'demo-bottom-2',
    user_id: DEMO_USER_ID,
    name: 'Dark Wash Jeans',
    category: 'bottom',
    color: 'indigo',
    season: ['spring', 'fall', 'winter'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/0f172a/e5e7eb&text=Dark+Jeans',
    created_at: '2024-01-14T11:25:00.000Z',
    occasions: ['casual', 'smart-casual', 'date'],
    colors_csv: 'indigo, navy',
    warmth: 3,
    waterproof: false,
    notes: 'Slim-straight fit.',
    normalized_colors: ['navy'],
  },
  {
    id: 'demo-top-1',
    user_id: DEMO_USER_ID,
    name: 'Navy Oxford Shirt',
    category: 'top',
    color: 'navy',
    season: ['spring', 'fall', 'winter'],
    formality: 'smart casual',
    image_url: 'https://dummyimage.com/640x480/1f2937/e5e7eb&text=Navy+Oxford',
    created_at: '2024-01-13T10:15:00.000Z',
    occasions: ['work', 'smart-casual', 'date'],
    colors_csv: 'navy, white buttons',
    warmth: 2,
    waterproof: false,
    notes: 'Button-down collar.',
    normalized_colors: ['navy', 'white'],
  },
  {
    id: 'demo-top-2',
    user_id: DEMO_USER_ID,
    name: 'White Crew Tee',
    category: 'top',
    color: 'white',
    season: ['spring', 'summer', 'fall'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/f9fafb/111827&text=White+Tee',
    created_at: '2024-01-14T08:02:00.000Z',
    occasions: ['casual', 'smart-casual', 'athletic'],
    colors_csv: 'white',
    warmth: 1,
    waterproof: false,
    notes: 'Heavyweight cotton.',
    normalized_colors: ['white'],
  },
  {
    id: 'demo-bottom-2',
    user_id: DEMO_USER_ID,
    name: 'Navy',
    category: 'bottom',
    color: 'indigo',
    season: ['spring', 'fall', 'winter'],
    formality: 'casual',
    image_url: 'https://www.careofcarl.com/bilder/artiklar/zoom/28774211r_3.jpg?m=1741706953',
    created_at: '2024-01-14T11:25:00.000Z',
    occasions: ['casual', 'smart-casual', 'date'],
    colors_csv: 'indigo, navy',
    warmth: 2,
    waterproof: false,
    notes: 'Slim-straight fit.',
    normalized_colors: ['navy'],
  },
  {
    id: 'demo-shoes-1',
    user_id: DEMO_USER_ID,
    name: 'White Leather Sneakers',
    category: 'shoes',
    color: 'white',
    season: ['spring', 'summer', 'fall'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/f8fafc/0f172a&text=White+Sneakers',
    created_at: '2024-01-15T09:00:00.000Z',
    occasions: ['casual', 'smart-casual', 'date'],
    colors_csv: 'white',
    warmth: 1,
    waterproof: false,
    notes: 'Minimalist cupsole.',
    normalized_colors: ['white'],
  },
  {
    id: 'demo-outer-1',
    user_id: DEMO_USER_ID,
    name: 'Black Rain Jacket',
    category: 'outerwear',
    color: 'black',
    season: ['spring', 'fall'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/111827/e5e7eb&text=Rain+Jacket',
    created_at: '2024-01-16T08:40:00.000Z',
    occasions: ['casual', 'smart-casual', 'work'],
    colors_csv: 'black',
    warmth: 3,
    waterproof: true,
    notes: 'Seam-sealed, packable hood.',
    normalized_colors: ['black'],
  },
  {
    id: 'demo-shoes-2',
    user_id: DEMO_USER_ID,
    name: 'Brown Derby Shoes',
    category: 'shoes',
    color: 'brown',
    season: ['spring', 'fall', 'winter'],
    formality: 'business',
    image_url: 'https://dummyimage.com/640x480/78350f/fef3c7&text=Brown+Derbies',
    created_at: '2024-01-16T12:05:00.000Z',
    occasions: ['smart-casual', 'work', 'formal', 'date'],
    colors_csv: 'chestnut, brown',
    warmth: 1,
    waterproof: false,
    notes: 'Open lacing, leather sole.',
    normalized_colors: ['brown'],
  },
  {
    id: 'demo-top-3',
    user_id: DEMO_USER_ID,
    name: 'Beige Sweater',
    category: 'top',
    color: 'beige',
    season: ['fall', 'winter'],
    formality: 'business casual',
    image_url: 'https://www.lardini.com/cdn/shop/files/AALMML439_AA65014_150-01_27c001a7-5fcf-4ca5-b806-8b439309eb49.jpg?v=1758203812&width=2459',
    created_at: '2024-01-17T07:50:00.000Z',
    occasions: ['work', 'smart-casual', 'date'],
    colors_csv: 'beige',
    warmth: 4,
    waterproof: false,
    notes: '',
    normalized_colors: ['tan'],
  },
  {
    id: 'demo-outer-2',
    user_id: DEMO_USER_ID,
    name: 'Navy Coat',
    category: 'outerwear',
    color: 'navy',
    season: ['fall', 'winter'],
    formality: 'business',
    image_url: 'https://img01.ztat.net/article/spp-media-p1/960b87ce9cd34b309ef95c5655e23ae4/2708d3fab0ed4f13ac9ff5f1e89b9eed.jpg?imwidth=762',
    created_at: '2024-01-18T10:10:00.000Z',
    occasions: ['work', 'smart-casual', 'date', 'formal'],
    colors_csv: 'navy',
    warmth: 4,
    waterproof: false,
    notes: '',
    normalized_colors: ['navy'],
  },
  {
    id: 'demo-accessory-1',
    user_id: DEMO_USER_ID,
    name: 'Brown Leather Belt',
    category: 'accessory',
    color: 'brown',
    season: ['spring', 'summer', 'fall', 'winter'],
    formality: 'business casual',
    image_url: 'https://dummyimage.com/640x480/92400e/fef3c7&text=Brown+Belt',
    created_at: '2024-01-18T11:20:00.000Z',
    occasions: ['work', 'smart-casual', 'casual'],
    colors_csv: 'brown',
    warmth: 0,
    waterproof: false,
    notes: 'Matches brown shoes.',
    normalized_colors: ['brown'],
  },
  {
    id: 'demo-top-4',
    user_id: DEMO_USER_ID,
    name: 'Light Blue Dress Shirt',
    category: 'top',
    color: 'light blue',
    season: ['spring', 'summer', 'fall'],
    formality: 'business',
    image_url: 'https://dummyimage.com/640x480/dbeafe/0f172a&text=Blue+Dress+Shirt',
    created_at: '2024-01-19T09:25:00.000Z',
    occasions: ['work', 'formal', 'smart-casual'],
    colors_csv: 'light-blue, sky, blue',
    warmth: 1,
    waterproof: false,
    notes: 'Spread collar.',
    normalized_colors: ['blue'],
  },
  {
    id: 'demo-bottom-3',
    user_id: DEMO_USER_ID,
    name: 'Charcoal Dress Trousers',
    category: 'bottom',
    color: 'charcoal',
    season: ['fall', 'winter', 'spring'],
    formality: 'business',
    image_url: 'https://dummyimage.com/640x480/374151/e5e7eb&text=Charcoal+Trousers',
    created_at: '2024-01-19T10:45:00.000Z',
    occasions: ['work', 'formal', 'smart-casual'],
    colors_csv: 'charcoal, gray',
    warmth: 4,
    waterproof: false,
    notes: 'Flat-front wool.',
    normalized_colors: ['gray'],
  },
  {
    id: 'demo-shoes-3',
    user_id: DEMO_USER_ID,
    name: 'Black Oxford Shoes',
    category: 'shoes',
    color: 'black',
    season: ['fall', 'winter', 'spring'],
    formality: 'formal',
    image_url: 'https://dummyimage.com/640x480/0b0b0b/e5e7eb&text=Black+Oxfords',
    created_at: '2024-01-20T08:00:00.000Z',
    occasions: ['formal', 'work'],
    colors_csv: 'black',
    warmth: 1,
    waterproof: false,
    notes: 'Closed lacing, cap toe.',
    normalized_colors: ['black'],
  },
  {
    id: 'demo-top-5',
    user_id: DEMO_USER_ID,
    name: 'Athletic Dri-Fit Tee',
    category: 'top',
    color: 'gray',
    season: ['spring', 'summer'],
    formality: 'sport',
    image_url: 'https://thumblr.uniid.it/product/384516/fd99c20d37e7.jpg?width=3840&format=webp&q=75',
    created_at: '2024-01-21T09:10:00.000Z',
    occasions: ['athletic', 'casual'],
    colors_csv: 'gray',
    warmth: 1,
    waterproof: false,
    notes: 'Breathable mesh panels.',
    normalized_colors: ['gray'],
  },
  {
    id: 'demo-bottom-4',
    user_id: DEMO_USER_ID,
    name: 'Athletic Running Shorts',
    category: 'bottom',
    color: 'black',
    season: ['summer'],
    formality: 'sport',
    image_url: 'https://dummyimage.com/640x480/111827/e5e7eb&text=Running+Shorts',
    created_at: '2024-01-21T09:12:00.000Z',
    occasions: ['athletic', 'casual'],
    colors_csv: 'black',
    warmth: 1,
    waterproof: false,
    notes: '5-inch inseam.',
    normalized_colors: ['black'],
  },
  {
    id: 'demo-shoes-4',
    user_id: DEMO_USER_ID,
    name: 'Road Running Shoes',
    category: 'shoes',
    color: 'blue/white',
    season: ['spring', 'summer', 'fall'],
    formality: 'sport',
    image_url: 'https://dummyimage.com/640x480/93c5fd/0f172a&text=Running+Shoes',
    created_at: '2024-01-21T09:14:00.000Z',
    occasions: ['athletic'],
    colors_csv: 'blue, white',
    warmth: 1,
    waterproof: false,
    notes: 'Neutral cushioning.',
    normalized_colors: ['blue', 'white'],
  },
  {
    id: 'demo-outer-3',
    user_id: DEMO_USER_ID,
    name: 'Down Puffer Jacket',
    category: 'outerwear',
    color: 'forest green',
    season: ['winter'],
    formality: 'casual',
    image_url: 'https://pulsarnv.com/cdn/shop/products/PL99048_IMG_MAIN_1000.jpg?v=1679040361',
    created_at: '2024-01-22T07:55:00.000Z',
    occasions: ['casual', 'smart-casual'],
    colors_csv: 'forest green, green',
    warmth: 5,
    waterproof: false,
    notes: '700-fill, very warm.',
    normalized_colors: ['green'],
  },
  {
    id: 'demo-outer-4',
    user_id: DEMO_USER_ID,
    name: 'Lightweight Windbreaker',
    category: 'outerwear',
    color: 'olive',
    season: ['spring', 'summer', 'fall'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/475569/e5e7eb&text=Windbreaker',
    created_at: '2024-01-22T08:10:00.000Z',
    occasions: ['casual', 'smart-casual', 'athletic'],
    colors_csv: 'olive',
    warmth: 2,
    waterproof: true,
    notes: 'DWR finish, packs small.',
    normalized_colors: ['olive'],
  },
  {
    id: 'demo-accessory-2',
    user_id: DEMO_USER_ID,
    name: 'Wool Scarf',
    category: 'accessory',
    color: 'burgundy/gray',
    season: ['fall', 'winter'],
    formality: 'smart casual',
    image_url: 'https://dummyimage.com/640x480/7f1d1d/e5e7eb&text=Wool+Scarf',
    created_at: '2024-01-22T09:00:00.000Z',
    occasions: ['smart-casual', 'work', 'date'],
    colors_csv: 'burgundy, charcoal',
    warmth: 5,
    waterproof: false,
    notes: 'Soft lambswool.',
    normalized_colors: ['burgundy', 'gray'],
  },
  // {
  //   id: 'demo-top-6',
  //   user_id: DEMO_USER_ID,
  //   name: 'Black Turtleneck',
  //   category: 'top',
  //   color: 'black',
  //   season: ['fall', 'winter'],
  //   formality: 'smart casual',
  //   image_url: 'https://dummyimage.com/640x480/0f172a/e5e7eb&text=Black+Turtleneck',
  //   created_at: '2024-01-23T10:20:00.000Z',
  //   occasions: ['date', 'smart-casual', 'work'],
  //   colors_csv: 'black',
  //   warmth: 3,
  //   waterproof: false,
  //   notes: 'Fine merino knit.',
  //   normalized_colors: ['black'],
  // },
  {
    id: 'demo-bottom-5',
    user_id: DEMO_USER_ID,
    name: 'Pleated Wool Trousers',
    category: 'bottom',
    color: 'mid gray',
    season: ['fall', 'winter'],
    formality: 'formal',
    image_url: 'https://www.stuartslondon.com/images/portuguese-flannel-pleated-wool-trousers-grey-p66406-1021178_image.jpg',
    created_at: '2024-01-23T11:05:00.000Z',
    occasions: ['formal', 'work'],
    colors_csv: 'mid-gray, gray',
    warmth: 5,
    waterproof: false,
    notes: 'High rise, double pleats.',
    normalized_colors: ['gray'],
  },
  {
    id: 'demo-shoes-5',
    user_id: DEMO_USER_ID,
    name: 'Waterproof Leather Boots',
    category: 'shoes',
    color: 'brown',
    season: ['fall', 'winter'],
    formality: 'casual',
    image_url: 'https://xcdn.next.co.uk/common/items/default/default/itemimages/3_4Ratio/product/lge/A42434s.jpg?im=Resize,width=750',
    created_at: '2024-01-24T09:30:00.000Z',
    occasions: ['smart casual', 'work', 'smart-casual'],
    colors_csv: 'dark brown, brown',
    warmth: 4,
    waterproof: false,
    notes: 'Sealed seams, breathable membrane, lug sole.',
    normalized_colors: ['brown'],
  },
  {
    id: 'demo-bottom-2',
    user_id: DEMO_USER_ID,
    name: 'Dark Wash Jeans',
    category: 'bottom',
    color: 'indigo',
    season: ['spring', 'fall', 'winter'],
    formality: 'casual',
    image_url: 'https://dummyimage.com/640x480/0f172a/e5e7eb&text=Dark+Jeans',
    created_at: '2024-01-14T11:25:00.000Z',
    occasions: ['casual', 'smart-casual', 'date'],
    colors_csv: 'indigo, navy',
    warmth: 3,
    waterproof: false,
    notes: 'Slim-straight fit.',
    normalized_colors: ['navy'],
  },
];

const demoOutfits: OutfitIdea[] = [
  {
    id: 'demo-outfit-1',
    user_id: DEMO_USER_ID,
    name: 'Smart Casual Friday',
    wardrobe_item_ids: ['demo-top-1', 'demo-bottom-1', 'demo-shoes-1'],
    occasion: 'smart-casual',
    created_at: '2024-03-01T10:00:00.000Z',
    target_occasion: 'work',
    colors_csv: 'navy, tan, white',
    seasonality: 'all-season',
    notes: 'Relaxed but office appropriate.',
    normalized_colors: ['navy', 'tan', 'white'],
  },

];

const demoRecommendations: Recommendation[] = [];

const demoColorCombinations: ColorCombination[] = DEFAULT_COLOR_COMBINATIONS;

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const generateId = () => `demo-${Math.random().toString(36).slice(2, 10)}`;

const mockTables: Record<MockTableName, any[]> = {
  wardrobe_items: deepClone(demoWardrobe),
  outfit_ideas: deepClone(demoOutfits),
  recommendations: deepClone(demoRecommendations),
  color_combinations: deepClone(demoColorCombinations),
};

type ThenableResponse<T> = {
  then: Promise<T>['then'];
  catch: Promise<T>['catch'];
  order: (column: string, options?: { ascending?: boolean }) => Promise<T>;
};

const createThenable = <T>(payload: T, table: MockTableName): ThenableResponse<T> => {
  const promise = Promise.resolve(payload);
  return {
    then: promise.then.bind(promise),
    catch: promise.catch.bind(promise),
    order: (column: string, options?: { ascending?: boolean }) => {
      const ascending = options?.ascending ?? true;
      const sorted = deepClone(mockTables[table]).sort((a, b) => {
        const valueA = a[column];
        const valueB = b[column];
        if (valueA === valueB) return 0;
        if (valueA === undefined || valueA === null) return ascending ? -1 : 1;
        if (valueB === undefined || valueB === null) return ascending ? 1 : -1;
        return (valueA > valueB ? 1 : -1) * (ascending ? 1 : -1);
      });
      return Promise.resolve(deepClone({ ...payload, data: sorted }));
    },
  };
};

const createMockSupabase = (): SupabaseClient => {
  let currentUser: User | null = demoUser;
  let currentSession: Session | null = (currentUser ? { user: currentUser } : null) as Session | null;
  const listeners: Array<(event: string, session: Session | null) => void> = [];

  const notify = (event: string) => listeners.forEach(listener => listener(event, currentSession));

  return {
    auth: {
      async getSession() {
        return {
          data: { session: currentSession },
          error: null,
        };
      },
      onAuthStateChange(callback: (event: string, session: Session | null) => void) {
        listeners.push(callback);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                const index = listeners.indexOf(callback);
                if (index >= 0) listeners.splice(index, 1);
              },
            },
          },
          error: null,
        };
      },
      async signUp({ email }: { email: string }) {
        currentUser = createDemoUser(email);
        currentSession = { user: currentUser } as Session;
        notify('SIGNED_IN');
        return { data: { user: currentUser, session: currentSession }, error: null };
      },
      async signInWithPassword({ email }: { email: string }) {
        currentUser = createDemoUser(email);
        currentSession = { user: currentUser } as Session;
        notify('SIGNED_IN');
        return { data: { user: currentUser, session: currentSession }, error: null };
      },
      async signOut() {
        currentUser = null;
        currentSession = null;
        notify('SIGNED_OUT');
        return { error: null };
      },
    },
    from(tableName: string) {
      const table = tableName as MockTableName;
      if (!(table in mockTables)) {
        throw new Error(`Mock Supabase: Unknown table "${tableName}"`);
      }

      return {
        select: () => {
          const payload = {
            data: deepClone(mockTables[table]),
            error: null,
          };
          return createThenable(payload, table);
        },
        insert: async (payload: any) => {
          const rows = Array.isArray(payload) ? payload : [payload];
          const inserted = rows.map(row => {
            const next = { ...row };
            if (!next.id) next.id = generateId();
            if (!next.created_at) next.created_at = new Date().toISOString();
            return next;
          });
          mockTables[table] = [...inserted, ...mockTables[table]];
          return { data: deepClone(inserted), error: null };
        },
        delete: () => ({
          eq: async (column: string, value: unknown) => {
            mockTables[table] = mockTables[table].filter(row => row[column] !== value);
            return { data: null, error: null };
          },
        }),
      };
    },
    storage: {
      from: () => ({
        upload: async (path: string, _file: File) => ({ data: { path }, error: null }),
        getPublicUrl: (path: string) => ({
          data: { publicUrl: path.startsWith('http') ? path : `https://placeholder.cdn.local/${path}` },
          error: null,
        }),
      }),
    },
  } as unknown as SupabaseClient;
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : createMockSupabase();

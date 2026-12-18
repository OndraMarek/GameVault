export interface LibraryFilters {
  search: string;
  platforms: string[];
  status: string;
  ownership: string;
  sortBy: string;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  search: '',
  platforms: [],
  status: 'All',
  ownership: 'All',
  sortBy: 'Platform',
};

export const DEFAULT_PLATFORM_ORDER = [
  'Steam',
  'EpicGames',
  'PlayStation',
  'Xbox',
  'GOG',
  'Nintendo',
  'UbisoftConnect',
  'BattleNet',
  'Other',
] as const;

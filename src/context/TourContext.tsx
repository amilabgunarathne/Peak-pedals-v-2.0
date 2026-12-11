import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';

export interface Tour {
  id: string;
  name: string;
  category: string;
  duration: string;
  difficulty: string;
  price: string | number;
  originalPrice?: string | number;
  image: string;
  gallery?: string | string[];
  rating?: number | string;
  reviews?: number | string;
  maxPeople?: number | string;
  location: string;
  description: string;
  highlights?: string | string[];
  includes?: string | string[];
  itinerary?: string | unknown[];
  whatToBring?: string | string[];
  difficulty_details?: string | Record<string, string>;
  most_popular?: string;
  available: boolean;
}

interface TourContextType {
  tours: Tour[];
  popularTours: Tour[];
  loading: boolean;
  error: string | null;
  fetchTours: () => Promise<void>;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

export const useTours = () => {
  const context = useContext(TourContext);
  if (context === undefined) {
    throw new Error('useTours must be used within a TourProvider');
  }
  return context;
};

interface TourProviderProps {
  children: ReactNode;
}

const TOURS_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbw6k_STSNcKQSsNFEe38OjV_rI72PfTs6cECGbdNwV1sXCDTJJqZ31dxi3x5xtkxe4T/exec';

const normalizeAvailability = (value: unknown) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value === 1;
  }

  return typeof value === 'string'
    && ['yes', 'true', '1', 'available'].includes(value.trim().toLowerCase());
};

const normalizeTour = (value: unknown, index: number): Tour => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Tour at index ${index} is not an object`);
  }

  const row = value as Record<string, unknown>;
  const idKey = Object.keys(row).find((key) => key.trim().toLowerCase() === 'id');
  const rawId = idKey ? row[idKey] : row[''];
  const id = rawId === undefined || rawId === null || rawId === ''
    ? String(index + 1)
    : String(rawId);

  return {
    ...row,
    id,
    name: String(row.name ?? ''),
    category: String(row.category ?? ''),
    duration: String(row.duration ?? ''),
    difficulty: String(row.difficulty ?? ''),
    price: row.price as string | number,
    image: String(row.image ?? ''),
    location: String(row.location ?? ''),
    description: String(row.description ?? ''),
    available: normalizeAvailability(row.available),
  } as Tour;
};

export const TourProvider: React.FC<TourProviderProps> = ({ children }) => {
  const [tours, setTours] = useState<Tour[]>(
   () => {
    const cached = sessionStorage.getItem("tours");
    return cached ? JSON.parse(cached) : [];
  });
  const [popularTours, setPopularTours] = useState<Tour[]>(() => {
    const cached = sessionStorage.getItem("popularTours");
    return cached ? JSON.parse(cached) : [];
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasCachedTours = useRef(tours.length > 0 || popularTours.length > 0);
  const fetchInProgress = useRef(false);

  const fetchTours = useCallback(async () => {
    if (fetchInProgress.current) {
      return;
    }

    fetchInProgress.current = true;
    setLoading(!hasCachedTours.current);
    setError(null);

    try {
      const response = await fetch(`${TOURS_ENDPOINT}?t=${Date.now()}`, {
        cache: 'no-store',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: unknown = await response.json();
      
      if (!Array.isArray(data)) {
        throw new Error('Data is not an array');
      }

      const fetchedTours = data.map(normalizeTour);
      setTours(fetchedTours);
      sessionStorage.setItem("tours", JSON.stringify(fetchedTours));
      // Filter popular tours
      const popular = fetchedTours.filter(
        (tour) => tour.available && tour.most_popular === 'Yes'
      );
      setPopularTours(popular);
      sessionStorage.setItem("popularTours", JSON.stringify(popular));
      hasCachedTours.current = true;
      
      console.log('Tours cached successfully:', fetchedTours.length, 'tours,', popular.length, 'popular');
    } catch (err) {
      console.error('Error fetching tours:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch tours');
    } finally {
      setLoading(false);
      fetchInProgress.current = false;
    }
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    void fetchTours();
  }, [fetchTours]);

  const value: TourContextType = {
    tours,
    popularTours,
    loading,
    error,
    fetchTours
  };

  return (
    <TourContext.Provider value={value}>
      {children}
    </TourContext.Provider>
  );
};

export const SUPABASE_URL = "https://ogudjreprkvqseixgnpj.supabase.co";
export const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ndWRqcmVwcmt2cXNlaXhnbnBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwMTMyOTMsImV4cCI6MjA5NjU4OTI5M30.zDb9RnaDgCGM5SrYQtCe2r38PJS5yPwv8-OdLYnCXXw";

export const IMGBB_API_KEY = "a951d451f47b977445b2bb3fddd5e2d6";

export const PRODUCTS_TABLE = "products";
export const VISITORS_TABLE = "visitors";
export const CATEGORY_IMAGES_TABLE = "category_images";

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  is_active: boolean;
  created_at?: string;
}

export interface CategoryImage {
  id?: string;
  category_name: string;
  image_url: string;
  updated_at?: string;
}

export const supabaseFetch = async (path: string, options: RequestInit = {}) => {
  const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Supabase API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  if (response.status === 204) return null;

  return response.json();
};

export const trackVisit = (page: string) => {
  fetch(`${SUPABASE_URL}/rest/v1/${VISITORS_TABLE}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify({ page }),
  }).catch(() => {});
};

export const fetchCategoryImages = async (): Promise<CategoryImage[]> => {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${CATEGORY_IMAGES_TABLE}?select=*`, {
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
      },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
};

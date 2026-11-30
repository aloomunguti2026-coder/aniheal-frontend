import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { API_BASE_URL } from '../services/api';
import { subscribeToContentUpdates } from '../services/eventBus';
import defaultContent from '../data/defaultContent.json';

const CACHE_KEY = 'aniheal_persisted_content_v3';

export const ContentContext = createContext(null);

export function ContentProvider({ value, children }) {
  return React.createElement(ContentContext.Provider, { value }, children);
}

const loadCache = () => {
  if (typeof window === 'undefined') return null;
  if (window.__ANIHEAL_INITIAL_CONTENT__) {
    return window.__ANIHEAL_INITIAL_CONTENT__;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Unable to parse cached content:', e);
  }
  return null;
};

const saveCache = (content) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(content));
  } catch (e) {
    console.warn('Unable to persist content to cache:', e);
  }
};

export function useContent() {
  const contextValue = useContext(ContentContext);
  if (contextValue) {
    return {
      refreshContent: async () => {},
      ...contextValue,
    };
  }

  const initialCache = useRef(loadCache()).current;

  const [data, setData] = useState({
    settings: initialCache?.settings || defaultContent?.settings || null,
    blocks: initialCache?.blocks || defaultContent?.blocks || {},
    services: Array.isArray(initialCache?.services) ? initialCache.services : [],
    products: Array.isArray(initialCache?.products) ? initialCache.products : [],
    pricing: Array.isArray(initialCache?.pricing) ? initialCache.pricing : [],
    team: Array.isArray(initialCache?.team) ? initialCache.team : [],
    hubs: Array.isArray(initialCache?.hubs) ? initialCache.hubs : [],
    faqs: Array.isArray(initialCache?.faqs) ? initialCache.faqs : [],
    research: Array.isArray(initialCache?.research) ? initialCache.research : [],
    collaborations: Array.isArray(initialCache?.collaborations) ? initialCache.collaborations : [],
    loading: !initialCache,
    teamLoading: !Array.isArray(initialCache?.team),
    error: null,
  });

  const fetchAllContent = useCallback(async () => {
    if (typeof window === 'undefined') return;

    try {
      const response = await fetch(`${API_BASE_URL}/public/bootstrap`);
      if (!response.ok) {
        throw new Error(`Public content request failed with status ${response.status}`);
      }

      const json = await response.json();
      const content = json?.data;
      const collections = [
        'services',
        'products',
        'pricing',
        'team',
        'hubs',
        'faqs',
        'research',
        'collaborations',
      ];
      if (
        !json?.success ||
        !content ||
        !content.settings ||
        !content.blocks ||
        typeof content.blocks !== 'object' ||
        collections.some((key) => !Array.isArray(content[key]))
      ) {
        throw new Error('Public content API returned an invalid response');
      }

      setData((prev) => {
        const nextData = {
          ...content,
          loading: false,
          teamLoading: false,
          error: null,
        };

        saveCache(nextData);
        return nextData;
      });
    } catch (err) {
      console.warn('AniHeal Public API fetch error, preserving local cache:', err);
      setData((prev) => ({ ...prev, loading: false, teamLoading: false, error: err }));
    }
  }, []);

  useEffect(() => {
    fetchAllContent();

    // Subscribe to cross-tab and in-window content update broadcasts
    const unsubscribe = subscribeToContentUpdates(() => {
      fetchAllContent();
    });

    return () => {
      unsubscribe();
    };
  }, [fetchAllContent]);

  return { ...data, refreshContent: fetchAllContent };
}

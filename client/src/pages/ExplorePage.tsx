import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import SearchBar from '../components/common/SearchBar';
import TweetCard from '../components/tweet/TweetCard';
import UserCard from '../components/user/UserCard';
import type { SearchResults, Tweet } from '../types';
import api from '../api/axios';
import toast from 'react-hot-toast';

type TabType = 'tweets' | 'people';

const ExplorePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState<SearchResults>({ users: [], tweets: [] });
  const [exploreTweets, setExploreTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('tweets');

  const fetchSearch = useCallback(async (query: string) => {
    if (!query) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(data);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExploreTweets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tweets?limit=30');
      setExploreTweets(data);
    } catch {
      toast.error('Failed to load tweets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (q) {
      fetchSearch(q);
    } else {
      fetchExploreTweets();
    }
  }, [q, fetchSearch, fetchExploreTweets]);

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800 px-4 py-3">
        <SearchBar />
      </div>

      {q ? (
        <>
          {/* Tabs */}
          <div className="flex border-b border-slate-800">
            {(['tweets', 'people'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? 'text-slate-100 border-b-2 border-sky-500'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeTab === 'tweets' ? (
            results.tweets.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-slate-400">No tweets found for "{q}"</p>
              </div>
            ) : (
              results.tweets.map((tweet) => (
                <TweetCard key={tweet._id} tweet={tweet} />
              ))
            )
          ) : (
            results.users.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-slate-400">No users found for "{q}"</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {results.users.map((user) => (
                  <UserCard key={user._id} user={user} />
                ))}
              </div>
            )
          )}
        </>
      ) : (
        <>
          <div className="px-4 py-4 border-b border-slate-800">
            <h1 className="text-xl font-bold text-slate-100">Explore</h1>
          </div>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            exploreTweets.map((tweet) => (
              <TweetCard key={tweet._id} tweet={tweet} />
            ))
          )}
        </>
      )}
    </Layout>
  );
};

export default ExplorePage;

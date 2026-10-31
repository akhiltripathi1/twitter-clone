import React, { useEffect, useState } from 'react';
import SearchBar from '../common/SearchBar';
import UserCard from '../user/UserCard';
import api from '../../api/axios';
import type { User } from '../../types';

const RightSidebar: React.FC = () => {
  const [suggestions, setSuggestions] = useState<User[]>([]);

  useEffect(() => {
    api.get('/users/suggestions')
      .then(({ data }) => setSuggestions(data))
      .catch(() => {});
  }, []);

  return (
    <div className="sticky top-0 h-screen overflow-y-auto py-4 px-4 space-y-4">
      <SearchBar />

      {suggestions.length > 0 && (
        <div className="bg-slate-900 rounded-2xl overflow-hidden">
          <h2 className="text-slate-100 font-bold text-lg p-4 pb-2">Who to follow</h2>
          <div className="divide-y divide-slate-800">
            {suggestions.map((user) => (
              <UserCard key={user._id} user={user} />
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-900 rounded-2xl p-4">
        <h2 className="text-slate-100 font-bold text-lg mb-3">Trending</h2>
        <div className="space-y-3">
          {['#TypeScript', '#React', '#MERN', '#WebDev', '#JavaScript'].map((tag) => (
            <div key={tag} className="hover:bg-slate-800 -mx-4 px-4 py-2 cursor-pointer transition-colors">
              <p className="text-slate-500 text-xs">Trending in Tech</p>
              <p className="text-slate-100 font-semibold text-sm">{tag}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-slate-600 text-xs px-2">
        © 2024 XClone · Built with MERN + TypeScript
      </p>
    </div>
  );
};

export default RightSidebar;

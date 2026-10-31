import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axios';
import toast from 'react-hot-toast';

interface FollowButtonProps {
  userId: string;
  initialFollowing: boolean;
  onToggle?: (following: boolean) => void;
  size?: 'sm' | 'md';
}

const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  initialFollowing,
  onToggle,
  size = 'md',
}) => {
  const { user } = useAuthStore();
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  if (user?._id === userId) return null;

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please login first');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post(`/users/${userId}/follow`);
      setFollowing(data.following);
      onToggle?.(data.following);
      toast.success(data.following ? 'Following!' : 'Unfollowed');
    } catch {
      toast.error('Failed to follow user');
    } finally {
      setLoading(false);
    }
  };

  const baseClass = size === 'sm' ? 'px-3 py-1 text-sm' : 'px-4 py-2 text-sm';

  return (
    <button
      onClick={handleFollow}
      disabled={loading}
      className={`${baseClass} rounded-full font-semibold transition-colors ${
        following
          ? 'bg-transparent border border-slate-600 text-slate-100 hover:border-red-500 hover:text-red-500'
          : 'bg-sky-500 text-white hover:bg-sky-400'
      } disabled:opacity-50`}
    >
      {loading ? '...' : following ? 'Following' : 'Follow'}
    </button>
  );
};

export default FollowButton;

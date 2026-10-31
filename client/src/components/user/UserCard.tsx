import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../common/Avatar';
import FollowButton from '../common/FollowButton';
import { User } from '../../types';
import { useAuthStore } from '../../store/authStore';

interface UserCardProps {
  user: User;
}

const UserCard: React.FC<UserCardProps> = ({ user }) => {
  const { user: currentUser } = useAuthStore();
  const isFollowing = currentUser
    ? (user.followers as string[]).includes(currentUser._id)
    : false;

  return (
    <div className="flex items-center justify-between p-3 hover:bg-slate-800/50 rounded-xl transition-colors">
      <Link to={`/profile/${user.username}`} className="flex items-center gap-3 flex-1 min-w-0">
        <Avatar src={user.avatar} name={user.name} size="md" />
        <div className="min-w-0">
          <p className="text-slate-100 font-semibold text-sm truncate">{user.name}</p>
          <p className="text-slate-500 text-sm truncate">@{user.username}</p>
          {user.bio && (
            <p className="text-slate-400 text-xs truncate mt-0.5">{user.bio}</p>
          )}
        </div>
      </Link>
      <FollowButton userId={user._id} initialFollowing={isFollowing} size="sm" />
    </div>
  );
};

export default UserCard;

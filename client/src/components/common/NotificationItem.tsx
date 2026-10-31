import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Repeat2, UserPlus, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Notification } from '../../types';
import Avatar from '../common/Avatar';

interface NotificationItemProps {
  notification: Notification;
}

const icons = {
  like: <Heart className="w-4 h-4 text-pink-500" />,
  retweet: <Repeat2 className="w-4 h-4 text-green-400" />,
  follow: <UserPlus className="w-4 h-4 text-sky-400" />,
  reply: <MessageCircle className="w-4 h-4 text-sky-400" />,
};

const messages = {
  like: 'liked your tweet',
  retweet: 'retweeted your tweet',
  follow: 'followed you',
  reply: 'replied to your tweet',
};

const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  return (
    <div className={`flex gap-3 p-4 border-b border-slate-800 hover:bg-slate-900/50 transition-colors ${!notification.read ? 'bg-sky-500/5' : ''}`}>
      <div className="flex-shrink-0 mt-1">{icons[notification.type]}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Link to={`/profile/${notification.sender.username}`}>
            <Avatar src={notification.sender.avatar} name={notification.sender.name} size="sm" />
          </Link>
        </div>
        <p className="text-slate-200 text-sm">
          <Link
            to={`/profile/${notification.sender.username}`}
            className="font-semibold hover:underline"
          >
            {notification.sender.name}
          </Link>{' '}
          {messages[notification.type]}
        </p>
        {notification.tweet && (
          <p className="text-slate-500 text-sm mt-1 truncate">
            {notification.tweet.content}
          </p>
        )}
        <p className="text-slate-600 text-xs mt-1">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>
      {!notification.read && (
        <div className="w-2 h-2 rounded-full bg-sky-500 flex-shrink-0 mt-2" />
      )}
    </div>
  );
};

export default NotificationItem;

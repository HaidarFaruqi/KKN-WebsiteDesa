// Langganan notifikasi.
import { hdel, hget, hset, hvals } from './db';

const KEY = 'piket:subs';

export const saveSubscription = (name, subscription) => hset(KEY, subscription.endpoint, { name, subscription });
export const removeSubscription = (endpoint) => hdel(KEY, endpoint);
export const getSubscription = (endpoint) => hget(KEY, endpoint);
export const listSubscriptions = () => hvals(KEY);

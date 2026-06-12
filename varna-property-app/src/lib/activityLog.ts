export type ActivityType =
  | "payment"
  | "expense"
  | "document"
  | "contact"
  | "info"
  | "system";

export type ActivityItem = {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  date: string;
};

const ACTIVITY_KEY = "varna_activity_log";

export const getActivities = (): ActivityItem[] => {
  try {
    const saved = localStorage.getItem(ACTIVITY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const addActivity = (
  activity: Omit<ActivityItem, "id" | "date">
) => {
  const newActivity: ActivityItem = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    ...activity,
  };

  const current = getActivities();
  const updated = [newActivity, ...current].slice(0, 50);

  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("varna-activity-updated"));

  return updated;
};

export const clearActivities = () => {
  localStorage.removeItem(ACTIVITY_KEY);
  window.dispatchEvent(new Event("varna-activity-updated"));
};
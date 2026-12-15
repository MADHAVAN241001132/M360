import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function RecreationWorkspace() {
  return (
    <ModuleCrudPage
      moduleId="recreation"
      title="Entertainment & Recreation"
      subtitle="Watchlist, hobbies, travel plans, digital detox & protected leisure (rest is never penalized)"
      tableName="rec_items"
      fields={[
        { key: 'title', label: 'Title / Activity / Destination', type: 'text', required: true },
        {
          key: 'item_type',
          label: 'Category',
          type: 'select',
          options: [
            { value: 'movie', label: 'Movie' },
            { value: 'series', label: 'Series' },
            { value: 'music', label: 'Music / Playlist' },
            { value: 'hobby', label: 'Hobby / Creative' },
            { value: 'trip', label: 'Trip / Travel' },
            { value: 'game', label: 'Game / Sport' },
            { value: 'detox', label: 'Digital Detox' },
          ],
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { value: 'wishlist', label: 'Wishlist' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
          ],
        },
        { key: 'rating', label: 'Rating (1-10)', type: 'number' },
        { key: 'planned_date', label: 'Planned Date', type: 'date' },
      ]}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'item_type', label: 'Category' },
        { key: 'status', label: 'Status' },
        { key: 'rating', label: 'Rating', isNumeric: true },
        { key: 'planned_date', label: 'Planned' },
      ]}
    />
  );
}

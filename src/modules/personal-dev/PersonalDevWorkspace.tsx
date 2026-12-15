import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function PersonalDevWorkspace() {
  return (
    <ModuleCrudPage
      moduleId="personal-dev"
      title="Personal Development & Reading Tracker"
      subtitle="Leadership, emotional intelligence, books, summaries & comfort-zone challenges"
      tableName="pdv_books"
      fields={[
        { key: 'title', label: 'Book / Course / Challenge', type: 'text', required: true },
        { key: 'author', label: 'Author / Source', type: 'text' },
        { key: 'category', label: 'Focus Area', type: 'text', placeholder: 'leadership, mindset, negotiation' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { value: 'reading', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
            { value: 'wishlist', label: 'Wishlist' },
          ],
        },
        { key: 'progress_percent', label: 'Progress %', type: 'number' },
        { key: 'key_takeaways', label: 'Key Takeaways', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'author', label: 'Author' },
        { key: 'category', label: 'Area' },
        { key: 'status', label: 'Status' },
        { key: 'progress_percent', label: 'Progress %', isNumeric: true },
      ]}
    />
  );
}

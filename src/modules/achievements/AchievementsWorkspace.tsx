import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function AchievementsWorkspace() {
  return (
    <ModuleCrudPage
      moduleId="achievements"
      title="Achievements & Milestones"
      subtitle="Verified lifetime achievements, STAR interview stories & resume bullets (never fabricated)"
      tableName="ach_achievements"
      fields={[
        { key: 'title', label: 'Achievement Title', type: 'text', required: true },
        {
          key: 'category',
          label: 'Category',
          type: 'select',
          options: [
            { value: 'academic', label: 'Academic' },
            { value: 'business', label: 'Business (ZENTRO)' },
            { value: 'coding', label: 'Coding' },
            { value: 'hackathon', label: 'Hackathon' },
            { value: 'teaching', label: 'Teaching (RM Tuition / EduSpark)' },
            { value: 'fitness', label: 'Fitness' },
            { value: 'communication', label: 'Communication' },
            { value: 'financial', label: 'Financial' },
            { value: 'personal', label: 'Personal' },
          ],
        },
        { key: 'achieved_date', label: 'Date', type: 'date' },
        { key: 'resume_bullet', label: 'Resume Bullet', type: 'text' },
        { key: 'star_story', label: 'STAR Story', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Achievement' },
        { key: 'category', label: 'Category' },
        { key: 'achieved_date', label: 'Date' },
        { key: 'resume_bullet', label: 'Resume Bullet' },
      ]}
    />
  );
}

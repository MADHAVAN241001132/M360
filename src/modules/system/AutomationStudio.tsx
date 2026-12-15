import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function AutomationStudio() {
  return (
    <ModuleCrudPage
      moduleId="ai"
      title="Automation Studio"
      subtitle="Scheduled briefings, reminders & trigger-based workflows (Level 4 disabled by default)"
      tableName="sys_automations"
      fields={[
        { key: 'name', label: 'Workflow Name', type: 'text', required: true },
        {
          key: 'trigger_type',
          label: 'Trigger',
          type: 'select',
          options: [
            { value: 'daily_cron', label: 'Daily Schedule' },
            { value: 'weekly_cron', label: 'Weekly Schedule' },
            { value: 'task_overdue', label: 'Task Overdue' },
            { value: 'webhook', label: 'Verified Webhook' },
          ],
        },
        { key: 'target_module', label: 'Target Module', type: 'text', required: true },
        { key: 'schedule_cron', label: 'Cron (e.g., 0 7 * * *)', type: 'text' },
      ]}
      columns={[
        { key: 'name', label: 'Workflow' },
        { key: 'trigger_type', label: 'Trigger' },
        { key: 'target_module', label: 'Module' },
        { key: 'schedule_cron', label: 'Schedule' },
      ]}
    />
  );
}

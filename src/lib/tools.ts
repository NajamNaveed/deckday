export type Tool = { id: string; name: string; summary: string; href?: string };

export const tools: Tool[] = [
  { id: 'F1', name: 'PPT transitions', summary: 'Add transitions to every slide.', href: '/ppt-transitions' },
  { id: 'F4', name: 'PPT compressor', summary: 'Make a large deck small enough to send.' },
  { id: 'F5', name: 'PDF merge and split', summary: 'Join files or pull out pages.' },
  { id: 'F6', name: 'Study calculators', summary: 'GPA, percentage and attendance.' },
  { id: 'F8', name: 'Study planner', summary: 'Tasks and exam countdowns.' },
];

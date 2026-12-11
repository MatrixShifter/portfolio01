import React from 'react';
import {
  BarChart3,
  BookOpen,
  Box,
  Brain,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Dumbbell,
  Globe,
  GraduationCap,
  Laptop,
  Layers,
  Rocket,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';

export const CMS_ICON_OPTIONS = [
  'Code2',
  'Layers',
  'BarChart3',
  'Brain',
  'BookOpen',
  'Laptop',
  'Box',
  'GraduationCap',
  'Dumbbell',
  'Rocket',
  'Target',
  'Sparkles',
  'Globe',
  'Cpu',
  'Terminal',
  'Compass',
  'Briefcase',
] as const;

export function renderCmsIcon(
  iconName: string,
  size = 18,
  strokeWidth = 1.7,
): React.ReactNode {
  switch (iconName) {
    case 'Code2':
      return <Code2 size={size} strokeWidth={strokeWidth} />;
    case 'Layers':
      return <Layers size={size} strokeWidth={strokeWidth} />;
    case 'BarChart3':
      return <BarChart3 size={size} strokeWidth={strokeWidth} />;
    case 'Brain':
      return <Brain size={size} strokeWidth={strokeWidth} />;
    case 'BookOpen':
      return <BookOpen size={size} strokeWidth={strokeWidth} />;
    case 'Laptop':
      return <Laptop size={size} strokeWidth={strokeWidth} />;
    case 'Box':
      return <Box size={size} strokeWidth={strokeWidth} />;
    case 'GraduationCap':
      return <GraduationCap size={size} strokeWidth={strokeWidth} />;
    case 'Dumbbell':
      return <Dumbbell size={size} strokeWidth={strokeWidth} />;
    case 'Rocket':
      return <Rocket size={size} strokeWidth={strokeWidth} />;
    case 'Target':
      return <Target size={size} strokeWidth={strokeWidth} />;
    case 'Sparkles':
      return <Sparkles size={size} strokeWidth={strokeWidth} />;
    case 'Globe':
      return <Globe size={size} strokeWidth={strokeWidth} />;
    case 'Cpu':
      return <Cpu size={size} strokeWidth={strokeWidth} />;
    case 'Terminal':
      return <Terminal size={size} strokeWidth={strokeWidth} />;
    case 'Compass':
      return <Compass size={size} strokeWidth={strokeWidth} />;
    case 'Briefcase':
      return <Briefcase size={size} strokeWidth={strokeWidth} />;
    default:
      return <Sparkles size={size} strokeWidth={strokeWidth} />;
  }
}

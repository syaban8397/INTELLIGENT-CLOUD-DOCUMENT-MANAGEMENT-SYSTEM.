import {
  FileText,
  FileSpreadsheet,
  FileImage,
  FileType2,
  Paperclip,
  Presentation,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type FileIconSize = 'sm' | 'md' | 'lg';

const sizeClasses: Record<FileIconSize, { box: string; icon: string }> = {
  sm: { box: 'w-8 h-8 rounded-md', icon: 'w-4 h-4' },
  md: { box: 'w-10 h-10 rounded-lg', icon: 'w-5 h-5' },
  lg: { box: 'w-12 h-12 rounded-lg', icon: 'w-6 h-6' },
};

function getFileStyle(mimeType: string) {
  if (mimeType === 'application/pdf') {
    return { Icon: FileText, classes: 'bg-red-50 text-red-600' };
  }
  if (mimeType.includes('wordprocessingml')) {
    return { Icon: FileType2, classes: 'bg-blue-50 text-blue-600' };
  }
  if (mimeType.includes('spreadsheetml')) {
    return { Icon: FileSpreadsheet, classes: 'bg-green-50 text-green-600' };
  }
  if (mimeType.includes('presentationml')) {
    return { Icon: Presentation, classes: 'bg-orange-50 text-orange-600' };
  }
  if (mimeType.startsWith('image/')) {
    return { Icon: FileImage, classes: 'bg-purple-50 text-purple-600' };
  }
  if (mimeType === 'text/plain') {
    return { Icon: FileText, classes: 'bg-gray-100 text-gray-600' };
  }
  return { Icon: Paperclip, classes: 'bg-gray-100 text-gray-500' };
}

interface FileIconProps {
  mimeType: string;
  size?: FileIconSize;
  className?: string;
}

export function FileIcon({ mimeType, size = 'md', className }: FileIconProps) {
  const { Icon, classes } = getFileStyle(mimeType);
  const s = sizeClasses[size];

  return (
    <span
      className={cn(
        'inline-flex flex-shrink-0 items-center justify-center',
        s.box,
        classes,
        className
      )}
      aria-hidden="true"
    >
      <Icon className={s.icon} strokeWidth={1.75} />
    </span>
  );
}

import { cn } from '../../lib/utils.js';

export function Table({ children, className, minWidth = 'min-w-[720px]' }) {
  return (
    <div className={cn('scrollbar-thin overflow-x-auto', className)}>
      <table className={cn('w-full border-collapse', minWidth)}>{children}</table>
    </div>
  );
}

export function Th({ children, className, ...props }) {
  return (
    <th className={cn('th', className)} {...props}>
      {children}
    </th>
  );
}

export function Td({ children, className, ...props }) {
  return (
    <td className={cn('td', className)} {...props}>
      {children}
    </td>
  );
}

export function Tr({ children, className, ...props }) {
  return (
    <tr className={cn('table-row', className)} {...props}>
      {children}
    </tr>
  );
}

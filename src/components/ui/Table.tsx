import React from "react";

export function Table({
  children,
  className = "",
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={`w-full text-left border-collapse text-sm text-neutral-900 ${className}`.trim()}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={`bg-neutral-25 border-b border-neutral-200 text-xs font-semibold uppercase tracking-wider text-neutral-500 select-none ${className}`.trim()}
      {...props}
    >
      {children}
    </thead>
  );
}

export function TableBody({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={`divide-y divide-neutral-200 bg-neutral-0 ${className}`.trim()}
      {...props}
    >
      {children}
    </tbody>
  );
}

export function TableRow({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={`h-13 transition-colors hover:bg-neutral-25 ${className}`.trim()}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableHead({
  children,
  className = "",
  isNumeric = false,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { isNumeric?: boolean }) {
  return (
    <th
      scope="col"
      className={`h-11 px-4 text-xs font-semibold ${
        isNumeric ? "text-right" : "text-left"
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className = "",
  isNumeric = false,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & { isNumeric?: boolean }) {
  return (
    <td
      className={`px-4 py-3.5 text-sm text-neutral-700 ${
        isNumeric ? "num text-right font-medium text-neutral-900" : "text-left"
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </td>
  );
}

export default Table;


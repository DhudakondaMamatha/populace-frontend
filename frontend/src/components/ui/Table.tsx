import React, { useState } from 'react';
import { tables } from '../../theme';

interface Column<T> {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  compact?: boolean;
  emptyMessage?: string;
}

export function Table<T>({
  columns,
  data,
  keyField,
  compact = false,
  emptyMessage = 'No data available',
}: TableProps<T>) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const headerCellStyle = compact
    ? { ...tables.headerCell, ...tables.compact.headerCell }
    : tables.headerCell;

  const bodyCellStyle = compact
    ? { ...tables.bodyCell, ...tables.compact.bodyCell }
    : tables.bodyCell;

  return (
    <div style={tables.container as React.CSSProperties}>
      <table style={tables.table as React.CSSProperties}>
        <thead>
          <tr style={tables.headerRow as React.CSSProperties}>
            {columns.map((column) => (
              <th
                key={String(column.key)}
                style={headerCellStyle as React.CSSProperties}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={tables.emptyState as React.CSSProperties}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => {
              const rowKey = String(row[keyField]);
              const isHovered = rowKey === hoveredRow;

              const rowStyle: React.CSSProperties = {
                ...tables.bodyRow,
                ...(isHovered ? tables.bodyRowHover : {}),
              };

              return (
                <tr
                  key={rowKey}
                  style={rowStyle}
                  onMouseEnter={() => setHoveredRow(rowKey)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      style={bodyCellStyle as React.CSSProperties}
                    >
                      {column.render
                        ? column.render(row[column.key], row)
                        : String(row[column.key] ?? '')}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

import { TimeBlock, BlockType } from '../../models/timeblock.types';
import styles from './TimeBlocksTable.module.css';

interface TimeBlocksTableProps {
  blocks: TimeBlock[];
  isLoading: boolean;
}

export function TimeBlocksTable({ blocks, isLoading }: TimeBlocksTableProps) {
  if (isLoading) {
    return <div className={styles.loading}>Loading time blocks...</div>;
  }

  if (blocks.length === 0) {
    return <div className={styles.empty}>No time blocks assigned</div>;
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Staff</th>
            <th>Role</th>
            <th>Start</th>
            <th>End</th>
            <th>Type</th>
            <th>Cover Up</th>
          </tr>
        </thead>
        <tbody>
          {blocks.map((block) => (
            <tr key={block.id}>
              <td>{block.staffName}</td>
              <td>{block.roleName}</td>
              <td>{formatTime(block.startTime)}</td>
              <td>{formatTime(block.endTime)}</td>
              <td>
                <span className={getBlockTypeClass(block.blockType, styles)}>
                  {formatBlockType(block.blockType)}
                </span>
              </td>
              <td>{block.blockType === 'cover_up' ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatTime(time: string): string {
  if (!time) return '';
  const parts = time.split('T');
  if (parts.length > 1) {
    return parts[1].substring(0, 5);
  }
  return time.substring(0, 5);
}

function formatBlockType(type: BlockType): string {
  switch (type) {
    case 'work':
      return 'Work';
    case 'break_period':
      return 'Break';
    case 'travel':
      return 'Travel';
    default:
      return type;
  }
}

function getBlockTypeClass(type: BlockType, styles: Record<string, string>): string {
  switch (type) {
    case 'work':
      return styles.work;
    case 'break_period':
      return styles.breakPeriod;
    case 'travel':
      return styles.travel;
    default:
      return '';
  }
}

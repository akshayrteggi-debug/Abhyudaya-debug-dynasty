import { COMPLAINT_STATUSES } from '../data/bengaluruData';

export default function StatusBadge({ status }) {
  const meta = COMPLAINT_STATUSES[status] || COMPLAINT_STATUSES.REPORTED;
  return (
    <span className={`badge ${meta.badgeClass}`}>
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: 'currentColor',
        }}
      />
      {meta.label}
    </span>
  );
}

import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { useShiftTemplateStore } from '../../../stores/shiftTemplate.store';
import { GenerateShiftsResponse } from '../../../models/shiftTemplate.types';
import { format, addDays, nextMonday } from 'date-fns';

interface GenerateShiftsModalProps {
  onClose: () => void;
}

function getNextMonday(): Date {
  const today = new Date();
  return nextMonday(today);
}

function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function GenerateShiftsModal({ onClose }: GenerateShiftsModalProps) {
  const { generateShifts } = useShiftTemplateStore();

  const defaultStart = getNextMonday();
  const defaultEnd = addDays(defaultStart, 6);

  const [startDate, setStartDate] = useState(formatDate(defaultStart));
  const [endDate, setEndDate] = useState(formatDate(defaultEnd));
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerateShiftsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyPreset = (weeks: number) => {
    const start = getNextMonday();
    const end = addDays(start, weeks * 7 - 1);
    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await generateShifts(startDate, endDate);
      setResult(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate shifts');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Generate Shifts from Template"
      size="md"
      footer={
        result ? (
          <button onClick={onClose} style={btnStyle}>
            Done
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button onClick={onClose} style={btnSecondaryStyle}>
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !startDate || !endDate}
              style={{
                ...btnStyle,
                opacity: isGenerating ? 0.6 : 1,
              }}
            >
              {isGenerating ? 'Generating...' : 'Generate Shifts'}
            </button>
          </div>
        )
      }
    >
      {result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              padding: '16px',
              background: '#f0fdf4',
              borderRadius: '8px',
              border: '1px solid #bbf7d0',
            }}
          >
            <div style={{ fontWeight: 600, color: '#166534', marginBottom: '8px' }}>
              Shifts Generated Successfully
            </div>
            <div style={{ fontSize: '14px', color: '#15803d' }}>
              {result.shiftsCreated} shifts created
              {result.shiftsSkipped > 0 && (
                <>, {result.shiftsSkipped} skipped (duplicates)</>
              )}
            </div>
          </div>
          {result.skippedDates.length > 0 && (
            <div style={{ fontSize: '13px', color: '#6b7280' }}>
              Skipped dates: {result.skippedDates.join(', ')}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Quick presets */}
          <div>
            <label style={labelStyle}>Quick Presets</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => applyPreset(1)} style={presetBtnStyle}>
                Next Week
              </button>
              <button onClick={() => applyPreset(2)} style={presetBtnStyle}>
                Next 2 Weeks
              </button>
              <button onClick={() => applyPreset(4)} style={presetBtnStyle}>
                Next 4 Weeks
              </button>
            </div>
          </div>

          {/* Date range */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {error && (
            <div style={{ color: '#dc2626', fontSize: '14px' }}>{error}</div>
          )}
        </div>
      )}
    </Modal>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 500,
  color: '#374151',
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '14px',
  boxSizing: 'border-box',
};

const btnStyle: React.CSSProperties = {
  padding: '8px 20px',
  background: '#2563eb',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const btnSecondaryStyle: React.CSSProperties = {
  padding: '8px 20px',
  background: 'white',
  color: '#374151',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const presetBtnStyle: React.CSSProperties = {
  padding: '6px 14px',
  background: '#f3f4f6',
  color: '#374151',
  border: '1px solid #e5e7eb',
  borderRadius: '6px',
  fontSize: '13px',
  cursor: 'pointer',
};

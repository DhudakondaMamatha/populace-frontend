import { useState } from 'react';
import { spacing } from '../theme';
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  StatusChip,
  Tabs,
  Table,
  FormField,
  SelectField,
  Modal,
} from '../components/ui';
import { PageLayout } from '../components/ui/PageLayout';

/**
 * Example page showing how to use the theme system
 * All components consume values from the theme configuration
 */
export function ThemeExamplePage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
  });

  const tabItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'reports', label: 'Reports' },
  ];

  const sampleAllocations = [
    { id: 1, staffName: 'John Smith', role: 'Shift Manager', status: 'confirmed' as const },
    { id: 2, staffName: 'Jane Doe', role: 'Cashier', status: 'allocated' as const },
    { id: 3, staffName: 'Bob Wilson', role: 'Assistant', status: 'pending' as const },
    { id: 4, staffName: 'Alice Brown', role: 'Cashier', status: 'declined' as const },
  ];

  const tableColumns = [
    { key: 'staffName' as const, header: 'Staff Member' },
    { key: 'role' as const, header: 'Role' },
    {
      key: 'status' as const,
      header: 'Status',
      render: (value: string | number) => (
        <StatusChip status={String(value) as 'confirmed' | 'allocated' | 'pending' | 'declined'} showDot />
      ),
    },
  ];

  return (
    <PageLayout
      title="Theme Example"
      subtitle="Demonstrating the global light theme system"
      headerAction={
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          Add New
        </Button>
      }
    >
      {/* Tabs Section */}
      <div style={{ marginBottom: spacing.lg }}>
        <Tabs
          items={tabItems}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      {/* Cards Grid */}
      <div style={gridStyle}>
        {/* Buttons Card */}
        <Card>
          <CardHeader title="Buttons" />
          <CardBody>
            <div style={buttonRowStyle}>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
            </div>
            <div style={{ ...buttonRowStyle, marginTop: spacing.md }}>
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="md">Medium</Button>
              <Button variant="primary" size="lg">Large</Button>
            </div>
          </CardBody>
        </Card>

        {/* Status Chips Card */}
        <Card>
          <CardHeader title="Status Chips" />
          <CardBody>
            <div style={chipRowStyle}>
              <StatusChip status="allocated" />
              <StatusChip status="confirmed" />
              <StatusChip status="pending" />
              <StatusChip status="declined" />
              <StatusChip status="cancelled" />
            </div>
            <div style={{ ...chipRowStyle, marginTop: spacing.md }}>
              <StatusChip status="confirmed" showDot size="sm" />
              <StatusChip status="confirmed" showDot size="md" />
              <StatusChip status="confirmed" showDot size="lg" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Form Card */}
      <Card style={{ marginTop: spacing.lg }}>
        <CardHeader title="Form Fields" />
        <CardBody>
          <div style={formGridStyle}>
            <FormField
              label="Staff Name"
              name="name"
              value={formData.name}
              onChange={(v) => setFormData({ ...formData, name: v })}
              placeholder="Enter staff name"
              required
            />
            <SelectField
              label="Role"
              name="role"
              value={formData.role}
              onChange={(v) => setFormData({ ...formData, role: v })}
              options={[
                { value: '', label: 'Select a role' },
                { value: 'manager', label: 'Shift Manager' },
                { value: 'cashier', label: 'Cashier' },
                { value: 'assistant', label: 'Assistant' },
              ]}
              required
            />
          </div>
        </CardBody>
        <CardFooter>
          <Button variant="secondary">Cancel</Button>
          <Button variant="primary">Save</Button>
        </CardFooter>
      </Card>

      {/* Table Card */}
      <Card style={{ marginTop: spacing.lg }}>
        <CardHeader title="Allocations Table" />
        <CardBody>
          <Table
            columns={tableColumns}
            data={sampleAllocations}
            keyField="id"
          />
        </CardBody>
      </Card>

      {/* Modal Example */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Allocation"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <FormField
          label="Staff Member"
          name="modalStaff"
          value=""
          onChange={() => {}}
          placeholder="Search for staff..."
        />
        <SelectField
          label="Shift"
          name="modalShift"
          value=""
          onChange={() => {}}
          options={[
            { value: '', label: 'Select a shift' },
            { value: '1', label: 'Morning - 6:00 AM to 2:00 PM' },
            { value: '2', label: 'Afternoon - 2:00 PM to 10:00 PM' },
          ]}
        />
      </Modal>
    </PageLayout>
  );
}

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: spacing.lg,
};

const buttonRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: spacing.sm,
  flexWrap: 'wrap',
};

const chipRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: spacing.sm,
  flexWrap: 'wrap',
  alignItems: 'center',
};

const formGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: spacing.md,
};

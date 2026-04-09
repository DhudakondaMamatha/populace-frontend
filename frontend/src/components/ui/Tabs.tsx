import React, { useState } from 'react';
import { tabs } from '../../theme';

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  items: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'underline';
}

export function Tabs({
  items,
  activeTab,
  onTabChange,
  variant = 'default',
}: TabsProps) {
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const isUnderline = variant === 'underline';
  const containerStyle = isUnderline ? tabs.underline.container : tabs.container;
  const baseTabStyle = isUnderline ? tabs.underline.tab : tabs.tab;
  const activeTabStyle = isUnderline ? tabs.underline.tabActive : tabs.tabActive;

  return (
    <div style={containerStyle as React.CSSProperties}>
      {items.map((item) => {
        const isActive = item.id === activeTab;
        const isHovered = item.id === hoveredTab;

        const tabStyle: React.CSSProperties = {
          ...baseTabStyle,
          ...(isActive ? activeTabStyle : {}),
          ...(isHovered && !isActive ? tabs.tabHover : {}),
        };

        return (
          <button
            key={item.id}
            style={tabStyle}
            onClick={() => onTabChange(item.id)}
            onMouseEnter={() => setHoveredTab(item.id)}
            onMouseLeave={() => setHoveredTab(null)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

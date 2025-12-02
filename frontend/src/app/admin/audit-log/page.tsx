'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Download, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuditLog, AuditLogEntry } from '@/components/admin/AuditLog';

// Demo data - normalde API'den gelir
const demoEntries: AuditLogEntry[] = [
  {
    id: '1',
    action: 'login',
    resource: 'Kullanıcı Oturumu',
    userId: 'user-1',
    userName: 'Ahmet Yılmaz',
    userEmail: 'ahmet@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    ipAddress: '192.168.1.100',
  },
  {
    id: '2',
    action: 'create',
    resource: 'Template',
    resourceId: 'tmpl-123',
    userId: 'user-2',
    userName: 'Mehmet Demir',
    userEmail: 'mehmet@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    ipAddress: '192.168.1.101',
    details: { templateName: 'Cyberpunk Portrait' },
  },
  {
    id: '3',
    action: 'update',
    resource: 'Kullanıcı Profili',
    resourceId: 'user-3',
    userId: 'user-3',
    userName: 'Ayşe Kaya',
    userEmail: 'ayse@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    ipAddress: '192.168.1.102',
    changes: [
      { field: 'displayName', oldValue: 'Ayşe', newValue: 'Ayşe Kaya' },
      { field: 'bio', oldValue: '', newValue: 'AI Artist' },
    ],
  },
  {
    id: '4',
    action: 'delete',
    resource: 'Koleksiyon',
    resourceId: 'col-456',
    userId: 'user-1',
    userName: 'Ahmet Yılmaz',
    userEmail: 'ahmet@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    ipAddress: '192.168.1.100',
  },
  {
    id: '5',
    action: 'settings_change',
    resource: 'Sistem Ayarları',
    userId: 'admin-1',
    userName: 'Admin',
    userEmail: 'admin@fluxai.pro',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
    ipAddress: '192.168.1.1',
    changes: [
      { field: 'aiSuggestions', oldValue: 'false', newValue: 'true' },
    ],
  },
  {
    id: '6',
    action: 'permission_change',
    resource: 'Kullanıcı Yetkileri',
    resourceId: 'user-4',
    userId: 'admin-1',
    userName: 'Admin',
    userEmail: 'admin@fluxai.pro',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
    ipAddress: '192.168.1.1',
    changes: [
      { field: 'role', oldValue: 'user', newValue: 'moderator' },
    ],
  },
  {
    id: '7',
    action: 'logout',
    resource: 'Kullanıcı Oturumu',
    userId: 'user-2',
    userName: 'Mehmet Demir',
    userEmail: 'mehmet@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
    ipAddress: '192.168.1.101',
  },
  {
    id: '8',
    action: 'view',
    resource: 'API Anahtarları',
    userId: 'user-1',
    userName: 'Ahmet Yılmaz',
    userEmail: 'ahmet@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
    ipAddress: '192.168.1.100',
  },
];

export default function AdminAuditLogPage() {
  const [entries, setEntries] = useState<AuditLogEntry[]>(demoEntries);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const handleRefresh = async () => {
    setLoading(true);
    // API call simulation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
  };

  const handleExport = () => {
    const csv = [
      ['ID', 'Action', 'Resource', 'User', 'Email', 'Timestamp', 'IP'],
      ...entries.map((e) => [
        e.id,
        e.action,
        e.resource,
        e.userName,
        e.userEmail,
        e.timestamp.toISOString(),
        e.ipAddress || '',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // API call for pagination
  };

  return (
    <div className="min-h-screen bg-surface-0 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-strong">Denetim Günlüğü</h1>
            <p className="text-text-muted mt-1">
              Sistem aktivitelerini izleyin ve denetleyin
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Yenile
            </Button>
          </div>
        </div>

        {/* Audit Log Component */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AuditLog
            entries={entries}
            loading={loading}
            totalEntries={entries.length}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onExport={handleExport}
          />
        </motion.div>
      </div>
    </div>
  );
}

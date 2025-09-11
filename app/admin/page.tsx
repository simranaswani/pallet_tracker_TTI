'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import AdminPanel from '@/components/AdminPanel';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <AdminPanel />
      </main>
    </div>
  );
}

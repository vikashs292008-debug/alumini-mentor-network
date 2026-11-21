import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center p-4">
      <div className="bg-[#0C0C0C] p-8 rounded-2xl border border-[#262626] shadow-2xl text-center max-w-md space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-white">403 • Access Restricted</h1>
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          You do not possess the required role permissions to access this administrative portal. Privilege escalation is prevented by database Row Level Security.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Return to Platform Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

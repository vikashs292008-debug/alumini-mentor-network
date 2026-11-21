import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center p-4">
      <div className="bg-[#0C0C0C] p-8 rounded-2xl border border-[#262626] shadow-2xl text-center max-w-md space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#141414] border border-[#262626] text-[#C7FF4A] flex items-center justify-center mx-auto">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-white">404 • Page Not Found</h1>
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          The requested page does not exist or may have been relocated within the Atria network.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

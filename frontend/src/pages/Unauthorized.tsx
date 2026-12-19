import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export const Unauthorized: React.FC = () => (
  <div className="min-h-screen bg-background flex items-center justify-center p-4">
    <div className="text-center">
      <Shield className="w-16 h-16 text-amber-500 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-primaryText mb-2">Unauthorized</h1>
      <p className="text-secondaryText mb-6">You don't have permission to access this page.</p>
      <Link to="/dashboard" className="btn-primary">
        Go to Dashboard
      </Link>
    </div>
  </div>
);

export default Unauthorized;

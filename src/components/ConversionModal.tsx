import { useState } from 'react';
import { X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface ConversionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConvert: (points: number) => Promise<boolean>;
  availablePoints: number;
}

export function ConversionModal({ isOpen, onClose, onConvert, availablePoints }: ConversionModalProps) {
  const [points, setPoints] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleConvert = async () => {
    const amount = parseInt(points);
    if (isNaN(amount) || amount <= 0 || amount > availablePoints) {
      setStatus('error');
      return;
    }

    setLoading(true);
    setStatus('idle');

    const success = await onConvert(amount);

    setLoading(false);
    if (success) {
      setStatus('success');
      setTimeout(() => {
        onClose();
        setPoints('');
        setStatus('idle');
      }, 2000);
    } else {
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-gray-800 mb-4">Convert to Onchain</h2>

        {status === 'success' ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-800">Conversion Successful!</p>
            <p className="text-sm text-gray-600 mt-2">Your points are now onchain</p>
          </div>
        ) : (
          <>
            <p className="text-gray-600 mb-4">
              Convert your offchain points to permanent onchain records on Base network.
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Points: <span className="font-bold">{availablePoints.toLocaleString()}</span>
              </label>
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="Enter points to convert"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
            </div>

            {status === 'error' && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-sm text-red-700">
                  Invalid amount or insufficient points
                </p>
              </div>
            )}

            <button
              onClick={handleConvert}
              disabled={loading || !points}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-lg
                hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Converting...
                </>
              ) : (
                'Convert to Onchain'
              )}
            </button>

            <p className="text-xs text-gray-500 mt-4 text-center">
              This will record your points on the Base blockchain
            </p>
          </>
        )}
      </div>
    </div>
  );
}

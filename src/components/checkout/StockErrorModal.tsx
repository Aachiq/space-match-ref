import React from 'react';
import { X, AlertCircle, Package } from 'lucide-react';

interface StockInfo {
  productId: string;
  productName: string;
  requestedQuantity: number;
  availableStock: number;
  sufficient?: any;
}

interface StockErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  insufficientStock: StockInfo[];
  allStockInfo?: StockInfo[];
}

const StockErrorModal: React.FC<StockErrorModalProps> = ({
  isOpen,
  onClose,
  insufficientStock,
  allStockInfo = []
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Insufficient Stock</h2>
              <p className="text-sm text-gray-600">Some items in your cart are not available</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Insufficient Stock Items */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Items with Insufficient Stock
            </h3>
            <div className="space-y-3">
              {insufficientStock.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <div className="flex-shrink-0 mt-1">
                    <Package className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.productName}</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Requested quantity:</span>
                        <span className="font-medium text-red-600">{item.requestedQuantity}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Available in stock:</span>
                        <span className="font-medium text-green-600">
                          {item.availableStock} {item.availableStock === 1 ? 'piece' : 'pieces'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-red-200">
                        <span className="text-gray-600">Short by:</span>
                        <span className="font-bold text-red-600">
                          {item.requestedQuantity - item.availableStock} {(item.requestedQuantity - item.availableStock) === 1 ? 'piece' : 'pieces'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Available Stock Items (if any) */}
          {allStockInfo && allStockInfo.filter(item => item.sufficient).length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Items with Sufficient Stock
              </h3>
              <div className="space-y-3">
                {allStockInfo
                  .filter(item => item.sufficient)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 p-4 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <div className="flex-shrink-0 mt-1">
                        <Package className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.productName}</p>
                        <div className="mt-2 flex items-center justify-between text-sm">
                          <span className="text-gray-600">Requested: {item.requestedQuantity}</span>
                          <span className="font-medium text-green-600">
                            ✓ Available: {item.availableStock}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Please update the quantities in your cart and try again. You can proceed with the available stock or remove unavailable items.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-black text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-900 transition-colors"
            >
              Update Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockErrorModal;
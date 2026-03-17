import React from 'react';
import Icons from '../icons/IconLibrary';

const ChartFallback = ({ title, message = "No data available" }) => {
  return (
    <div className="w-full h-64 min-h-[256px] flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-3 bg-gray-200 rounded-full flex items-center justify-center">
          <Icons.ChartBar className="w-6 h-6 text-gray-400" />
        </div>
        <h4 className="text-sm font-medium text-gray-600 mb-1">{title}</h4>
        <p className="text-xs text-gray-500">{message}</p>
      </div>
    </div>
  );
};

export default ChartFallback;

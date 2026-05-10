import { useState } from 'react';

export default function Tooltip({ children, content, position = 'top' }) {
  const [show, setShow] = useState(false);
  const pos = { top: 'bottom-full mb-2', bottom: 'top-full mt-2', left: 'right-full mr-2', right: 'left-full ml-2' };
  return (
    <div className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className={`absolute z-50 ${pos[position]} left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-surface-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg animate-fade-in`}>
          {content}
        </div>
      )}
    </div>
  );
}

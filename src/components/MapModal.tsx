"use client";

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: string;
}

export default function MapModal({ isOpen, onClose, location }: MapModalProps) {
  if (!isOpen) return null;

  const mapQuery = encodeURIComponent(location);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92.3 132.3" className="h-6 w-6 flex-shrink-0">
                <path fill="#ffffff" d="M60.2 2.2C55.8.8 51 0 46.1 0 32 0 19.3 6.4 10.8 16.5l21.8 18.3L60.2 2.2z" />
                <path fill="#ea4335" d="M10.8 16.5C4.1 24.5 0 34.9 0 46.1c0 8.7 1.7 15.7 4.6 22l28-33.3-21.8-18.3z" />
                <path fill="#e8eaed" d="M46.2 28.5c9.8 0 17.7 7.9 17.7 17.7 0 4.3-1.6 8.3-4.2 11.4 0 0 13.9-16.6 27.5-32.7-5.6-10.8-15.3-19-27-22.7L32.6 34.8c3.3-3.8 8.1-6.3 13.6-6.3" />
                <path fill="#fbbc04" d="M46.2 63.8c-9.8 0-17.7-7.9-17.7-17.7 0-4.3 1.6-8.3 4.2-11.4L4.6 68.1c5.5 11.9 14.9 22.2 23.8 34.1l31.2-37c-3.3 3.9-8.1 6.4-13.6 6.4-.1.1.1.1.2.2z" />
                <path fill="#34a853" d="M59.6 57.6s0 .2.2.2C63.5 52 90 19 90 19c-3.5-5.2-8.1-9.6-13.4-13L45.4 39.2c5.1.3 9.4 3.1 12 7.2 0 0-4.2 5-6.4 7.6 2.8 1.3 5.4 3.1 7.5 5.3-.5-.7.5.6 1.1 1.3-.1-1-.1-2-.1-3" />
                <path fill="#ffffff" d="M46.2 132.3c0 0 38.3-60.1 38.3-86.2 0-8.7-2.5-16.8-6.8-23.7L28.4 102.2c4.8 7.2 10 15 17.8 30.1z" />
              </svg>
              <div>
                <h2 className="text-lg font-semibold text-white">Location</h2>
                <p className="text-sm text-blue-200">{location}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Map Embed */}
        <div className="w-full h-[450px] bg-gray-100">
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 flex items-center justify-between">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1.5 hover:underline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            Open in Google Maps
          </a>
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

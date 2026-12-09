import { Database, FlaskConical } from 'lucide-react';
import { isFirebaseConfigured } from '../config/firebase';

export default function DemoBanner() {
  if (isFirebaseConfigured) {
    return (
      <div className="mode-banner live">
        <div className="container mode-banner-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="mode-pill">
              <Database size={13} />
              LIVE FIREBASE CONNECTED
            </span>
            <span>Real-time Authentication, Firestore database &amp; Storage active.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mode-banner">
      <div className="container mode-banner-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span className="mode-pill">
            <FlaskConical size={13} />
            DEMONSTRATION MODE
          </span>
          <span>
            Running with local browser storage &amp; sample Bengaluru data. Add your Firebase keys
            in <code>.env</code> to connect live cloud database &amp; photo storage.
          </span>
        </div>
      </div>
    </div>
  );
}

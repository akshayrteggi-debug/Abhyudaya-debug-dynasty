import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo light showTagline />
            <p style={{ marginTop: '14px', fontSize: '0.92rem', lineHeight: 1.7, maxWidth: '330px' }}>
              Empowering Bengaluru neighbourhoods to report civic problems quickly, monitor
              resolution transparently, and partner with civic authorities for cleaner, safer streets.
            </p>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About NammaFix</Link></li>
              <li><Link to="/explore">Explore Issues Map</Link></li>
              <li><Link to="/report">Report an Issue</Link></li>
              <li><Link to="/track">Track Complaint</Link></li>
            </ul>
          </div>

          <div>
            <h4>Portals</h4>
            <ul className="footer-links">
              <li><Link to="/citizen/login">Citizen Login</Link></li>
              <li><Link to="/citizen/register">Citizen Registration</Link></li>
              <li><Link to="/citizen/dashboard">Citizen Dashboard</Link></li>
              <li><Link to="/admin/login">Administrator Login</Link></li>
            </ul>
          </div>

          <div>
            <h4>Bengaluru Civic Desk</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={15} color="#34D399" />
                <span>Bengaluru, Karnataka 560001</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={15} color="#34D399" />
                <span>support@nammafix.in</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} color="#34D399" />
                <span>Civic Helpline: 1533 (BBMP)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} NammaFix Bengaluru Civic Tech. All rights reserved.</span>
          <span>Your City. Your Voice. Your Solution.</span>
        </div>
      </div>
    </footer>
  );
}

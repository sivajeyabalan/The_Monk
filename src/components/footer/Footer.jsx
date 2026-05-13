import logoUrl from '../../assets/prototype/assets/logo.png';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <div className="brand-line">
              <img src={logoUrl} alt="" />
            </div>
            <p className="tag">A thirty-eight seat dining room where the embered soul of an Indian kitchen meets the precise hand of American fine dining.</p>
            <div className="socials" style={{ marginTop: 26 }}>
              <a aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg></a>
              <a aria-label="Facebook"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
              <a aria-label="Twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 4 14 14m0 0L6 4h4l5 6 5-6h2zM6 20l6-7"/></svg></a>
              <a aria-label="Pinterest"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 7v10m-2-4 2 4 2-8"/></svg></a>
            </div>
          </div>
          <div>
            <h4>Visit</h4>
            <ul>
              <li><a>118 Mercer Street</a></li>
              <li><a>SoHo, New York 10012</a></li>
              <li><a>+1 (212) 555 - 0140</a></li>
              <li><a>tables@themonks.nyc</a></li>
            </ul>
          </div>
          <div>
            <h4>Hours</h4>
            <ul>
              <li><a>Tuesday - Thursday · 5:00 PM - 11:00 PM</a></li>
              <li><a>Friday - Saturday · 5:00 PM - 12:00 AM</a></li>
              <li><a>Sunday · 5:00 PM - 10:30 PM</a></li>
              <li><a>Monday · Closed</a></li>
            </ul>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="/about">About</a></li>
              <li><a href="/menu">Menu</a></li>
              <li><a href="/gallery">Gallery</a></li>
              <li><a href="/catering">Private Catering</a></li>
              <li><a href="/contact">Reservations</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <div>© 2026 MONKS · INDIAN FUSION · NEW YORK</div>
          <div>CRAFTED WITH RESPECT FOR FIRE, SALT & SPICE</div>
        </div>
      </div>
    </footer>
  );
}

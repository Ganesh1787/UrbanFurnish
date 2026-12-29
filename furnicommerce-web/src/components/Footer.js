const socialLinks = [
    { label: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/' },
    { label: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/' },
    { label: 'YouTube', icon: 'youtube-play', url: 'https://www.youtube.com/' },
];

const appStores = [
    {
        label: 'Google Play',
        badge: 'https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png',
        style: 'google',
        url: 'https://play.google.com/store/apps',
    },
    {
        label: 'App Store',
        badge: 'https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg',
        style: 'apple',
        url: 'https://www.apple.com/app-store/',
    },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer__content">
                <div className="footer__main">
                    <div className="footer__identity">
                        <a className="footer__brand" href="/home">UrbanFurnish</a>
                        <ul className="footer__social" aria-label="Social media">
                            {socialLinks.map(({ label, icon, url }) => (
                                <li key={label}>
                                    <a href={url} aria-label={label} target="_blank" rel="noopener noreferrer">
                                        <i className={`fa fa-${icon}`} aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <nav className="footer__navigation" aria-label="Footer">
                        <div>
                            <h2>Customer support</h2>
                            <ul>
                                <li><a href="/contactus">Contact us</a></li>
                                <li><a href="/faqs">FAQs</a></li>
                            </ul>
                        </div>
                        <div>
                            <h2>Company</h2>
                            <ul>
                                <li><a href="/aboutus">About us</a></li>
                                <li><a href="/termsnconditions">Terms &amp; conditions</a></li>
                                <li><a href="/privacypolicy">Privacy policy</a></li>
                            </ul>
                        </div>
                    </nav>

                    <div className="footer__downloads">
                        <h2>App downloads</h2>
                        <ul className="footer__stores">
                            {appStores.map(({ label, badge, style, url }) => (
                                <li key={label}>
                                    <a className={`footer__badge footer__badge--${style}`} href={url} target="_blank" rel="noopener noreferrer">
                                        <img src={badge} alt={label} />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <p className="footer__copyright">© {new Date().getFullYear()} UrbanFurnish</p>
            </div>
        </footer>
    );
}

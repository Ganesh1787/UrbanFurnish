export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer__content">
                <div className="footer__main">
                    <a className="footer__brand" href="/home">UrbanFurnish</a>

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
                </div>

                <p className="footer__copyright">© {new Date().getFullYear()} UrbanFurnish</p>
            </div>
        </footer>
    );
}

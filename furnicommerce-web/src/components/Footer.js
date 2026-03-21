import { Component } from 'react';
import {Link} from 'react-router-dom';

/**
 * Footer component
 *
 * Renders site footer links and contact info.
 * - Uses `window.localStorage` when category selection is used elsewhere.
 * - No props required for basic display (history is available if used).
 */
export default class Footer extends Component {
    constructor(props) {
        super(props)
        // bind selector to use `this` inside method calls
        this.selectcategory = this.selectcategory.bind(this);
    }

    /**
     * Save selected category to localStorage and navigate to product category page.
     * @param {number|string} id - Category id
     * @param {string} name - Category name
     */
    selectcategory(id, name) {
        window.localStorage.setItem("category_id", id);
        window.localStorage.setItem("category_name", name);
        this.props.history.push('/product-category');
    }

    render(){
        return (
        <div className="footer">
            <div>
                <table width="90%" style={{marginLeft: "16px"}}>
                    <tbody>
                        <tr>
                            <td>
                                <a href="/aboutus" className="nav-link">
                                    <h6 className="nameColor">About Us</h6>
                                </a>
                                <a href="/contactus" className="nav-link">
                                    <h6 className="nameColor">Contact Us</h6>
                                </a>
                                <a href="/termsnconditions" className="nav-link">
                                    <h6 className="nameColor">Terms & Conditions</h6>
                                </a>
                                <a href="/privacypolicy" className="nav-link">
                                    <h6 className="nameColor">Privacy Policy</h6>
                                </a>
                                <a href="/faqs" className="nav-link">
                                    <h6 className="nameColor">FAQs</h6>
                                </a>
                            </td>
                            <td className="float-end">
                                <div className="nameColor">
                                    <h2>Contact Us</h2> WhatsApp us :{' '}
                                    <span style={{ display: 'inline-block', marginBottom: '1rem' }}>
                                        <a>9890777062</a>
                                    </span>
                                    <br />
                                    <h3>Download App</h3>
                                    <a style={{ marginRight: "16px" }}>
                                        <img
                                            src="https://www.jiomart.com/images/cms/wysiwyg/app-icons/play_store.png"
                                            alt="Download GreenMart App for Android from Play Store"
                                        />
                                    </a>
                                    <a>
                                        <img src="https://www.jiomart.com/images/cms/wysiwyg/app-icons/ios_store.png"
                                            alt="Download GreenMart App for iOs from App Store" />
                                    </a>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div className="copyright">
                    <div>Reserved copyright</div>
                </div>
            </div>
        </div>
        )
    }
}
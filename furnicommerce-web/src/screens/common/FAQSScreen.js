import { Link } from 'react-router-dom';
import WorkspacePage from '../../components/WorkspacePage';

export default function FAQSScreen() {
    return (
        <WorkspacePage title="FAQs" layout="article">
            <details open>
                <summary>How do I register?</summary>
                <p>Open <Link to="/create-account">Create an account</Link> and enter your name, email and password. After you submit the form, sign in with the email and password you just registered.</p>
            </details>
            <h2>Still need help?</h2>
            <p>
                Email <a href="mailto:customerservice@customfurniture.in">customerservice@customfurniture.in</a> or
                call <a href="tel:+918268001714">8268001714</a> daily from 10 am to 5 pm.
            </p>
        </WorkspacePage>
    );
}

import WorkspacePage from '../../components/WorkspacePage';

export default function ContactUsScreen() {
    return (
        <WorkspacePage title="Contact us" layout="article">
            <dl className="workspace-contact">
                <div>
                    <dt>Phone</dt>
                    <dd><a href="tel:+918788100187">+91 8788100187</a></dd>
                </div>
                <div>
                    <dt>Email</dt>
                    <dd><a href="mailto:customfurniture@gmail.com">customfurniture@gmail.com</a></dd>
                </div>
                <div>
                    <dt>Address</dt>
                    <dd>Sagar Park, Custom Furniture, Pune</dd>
                </div>
            </dl>
        </WorkspacePage>
    );
}

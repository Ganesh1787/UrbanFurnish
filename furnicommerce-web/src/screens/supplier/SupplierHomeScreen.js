import { useLocation } from 'react-router-dom';
import WorkspacePage, { WorkspaceLinks } from '../../components/WorkspacePage';

export default function SupplierHomeScreen() {
    const { state } = useLocation();
    return (
        <WorkspacePage title="Supplier dashboard" layout="dashboard">
            {state?.notice && <p className="workspace-page__notice" role="status">{state.notice}</p>}
            <WorkspaceLinks label="Products and orders" links={[
                ['Add product', '/addproduct'],
                ['Product list', '/supplier/showproducts'],
                ['Order status', '/deliveredorderforadmin'],
            ]} />
            <WorkspaceLinks label="Account actions" links={[
                ['Profile', '/myaccount/profile'],
                ['Edit profile', '/myaccount/editprofile'],
                ['Change password', '/myaccount/change-password'],
                ['Change address', '/myaccount/changeaddress'],
                ['Log out', '/logout'],
            ]} />
        </WorkspacePage>
    );
}

import WorkspacePage, { WorkspaceLinks } from '../../components/WorkspacePage';

export default function DeliveryBoyHomeScreen() {
    return (
        <WorkspacePage title="Delivery dashboard" layout="dashboard">
            <WorkspaceLinks label="Deliveries" links={[
                ['Pending orders', '/pendingorderfordb'],
                ['Delivered & installed orders', '/deliveredorderfordb'],
            ]} />
            <WorkspaceLinks label="Account actions" links={[
                ['Profile', '/myaccount/profile'],
                ['Edit profile', '/myaccount/editprofile'],
                ['Change password', '/myaccount/change-password'],
                ['Log out', '/logout'],
            ]} />
        </WorkspacePage>
    );
}
